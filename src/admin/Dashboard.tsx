import { useCallback, useEffect, useState } from 'react'
import {
  adminCountResponses,
  adminDeleteSurvey,
  adminImportSamples,
  adminListResponses,
  adminSaveSurvey,
  adminUsingSampleFile,
  demoReset,
  listSurveys,
} from '../lib/api'
import { downloadText, responsesToCsv } from '../lib/csv'
import { isDemoMode } from '../lib/supabase'
import type { Survey, SurveyResponse } from '../lib/types'
import { ErrorNote, Loading } from '../components/Status'
import SurveyEditor, { blankSurvey } from './SurveyEditor'
import { langInfo } from '../i18n/languages'

type View = { kind: 'list' } | { kind: 'edit'; survey: Survey; isNew: boolean } | { kind: 'responses'; survey: Survey }

export default function Dashboard() {
  const [surveys, setSurveys] = useState<Survey[] | null>(null)
  const [counts, setCounts] = useState<Record<string, number>>({})
  const [fromFile, setFromFile] = useState(false)
  const [view, setView] = useState<View>({ kind: 'list' })
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    try {
      const [s, c, f] = await Promise.all([listSurveys({ includeInactive: true }), adminCountResponses(), adminUsingSampleFile()])
      setSurveys(s)
      setCounts(c)
      setFromFile(f)
    } catch (e) {
      setError((e as Error).message)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  const run = async (fn: () => Promise<void>) => {
    setError(null)
    try {
      await fn()
      await load()
    } catch (e) {
      setError((e as Error).message)
    }
  }

  if (view.kind === 'edit') {
    return (
      <SurveyEditor
        initial={view.survey}
        isNew={view.isNew}
        existingIds={(surveys ?? []).map((s) => s.id)}
        onCancel={() => setView({ kind: 'list' })}
        onSave={async (s) => {
          await adminSaveSurvey(s)
          await load()
          setView({ kind: 'list' })
        }}
      />
    )
  }
  if (view.kind === 'responses') return <Responses survey={view.survey} onBack={() => setView({ kind: 'list' })} />

  return (
    <div className="space-y-4">
      {error && <ErrorNote message={error} />}

      {fromFile && surveys && (
        <div className="rounded-2xl bg-blush-50 px-4 py-3 text-sm text-muted">
          These surveys come from <code className="text-ink">src/data/surveys.ts</code>.{' '}
          {isDemoMode
            ? 'Edits here are saved in this browser only.'
            : 'Your first edit copies them into the database, which then becomes the source.'}
          {!isDemoMode && (
            <button className="ml-2 font-medium text-wine-700 underline underline-offset-2" onClick={() => run(adminImportSamples)}>
              Import them now
            </button>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-lg font-semibold">Surveys</h2>
        <div className="flex gap-2">
          {isDemoMode && (
            <button
              className="btn-ghost px-4 py-2 text-sm"
              onClick={() => {
                if (confirm('Reset demo surveys and delete demo responses stored in this browser?')) {
                  demoReset()
                  void load()
                }
              }}
            >
              Reset demo
            </button>
          )}
          <button className="btn-primary px-4 py-2 text-sm" onClick={() => setView({ kind: 'edit', survey: blankSurvey(), isNew: true })}>
            + New survey
          </button>
        </div>
      </div>

      {!surveys && !error && <Loading />}
      {surveys?.map((s) => (
        <div key={s.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className={`rounded-full px-2.5 py-1 font-medium ${s.active ? 'bg-emerald-50 text-emerald-700' : 'bg-gray-100 text-gray-600'}`}>
                {s.active ? 'Active' : 'Inactive'}
              </span>
              {s.isDemo && <span className="rounded-full border border-dashed border-muted/40 px-2.5 py-0.5 text-muted">Sample</span>}
              <span className="text-muted">
                {s.questions.length} questions · {counts[s.id] ?? 0} responses ·{' '}
                {Object.keys(s.translations ?? {}).length + 1} languages
              </span>
            </div>
            <p className="mt-1.5 truncate font-semibold">{s.title}</p>
            <p className="truncate text-xs text-muted">/surveys/{s.id}</p>
          </div>
          <div className="flex flex-wrap gap-2 text-sm">
            <button className="btn-ghost px-4 py-2 text-sm" onClick={() => setView({ kind: 'responses', survey: s })}>
              Responses
            </button>
            <button className="btn-ghost px-4 py-2 text-sm" onClick={() => setView({ kind: 'edit', survey: s, isNew: false })}>
              Edit
            </button>
            <button className="btn-ghost px-4 py-2 text-sm" onClick={() => run(() => adminSaveSurvey({ ...s, active: !s.active }))}>
              {s.active ? 'Deactivate' : 'Activate'}
            </button>
            <button
              className="btn-ghost px-4 py-2 text-sm text-wine-700"
              onClick={() => {
                if (confirm(`Delete “${s.title}”? Existing responses are kept.`)) void run(() => adminDeleteSurvey(s.id))
              }}
            >
              Delete
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}

function Responses({ survey, onBack }: { survey: Survey; onBack: () => void }) {
  const [all, setAll] = useState<SurveyResponse[] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [langFilter, setLangFilter] = useState('')

  useEffect(() => {
    adminListResponses(survey.id).then(setAll, (e: Error) => setError(e.message))
  }, [survey.id])

  const byLang = (all ?? []).reduce<Record<string, number>>((acc, r) => {
    const k = r.language ?? 'unknown'
    acc[k] = (acc[k] ?? 0) + 1
    return acc
  }, {})
  const rows = all && langFilter ? all.filter((r) => (r.language ?? 'unknown') === langFilter) : all
  const langName = (code: string) => (code === 'unknown' ? 'Not recorded' : `${langInfo(code).english} (${code})`)

  const summary = (q: Survey['questions'][number]) => {
    if (!rows?.length) return null
    if (q.type === 'single' || q.type === 'multiple') {
      const tally: Record<string, number> = {}
      for (const r of rows) {
        const v = r.answers[q.id]
        for (const opt of Array.isArray(v) ? v : v !== undefined ? [String(v)] : []) tally[opt] = (tally[opt] ?? 0) + 1
      }
      const max = Math.max(1, ...Object.values(tally))
      return (q.options ?? Object.keys(tally)).map((opt) => (
        <div key={opt} className="flex items-center gap-3 text-sm">
          <span className="w-44 shrink-0 truncate text-muted sm:w-56">{opt}</span>
          <span className="h-2 flex-1 overflow-hidden rounded-full bg-blush-50">
            <span className="block h-full rounded-full bg-wine-600" style={{ width: `${((tally[opt] ?? 0) / max) * 100}%` }} />
          </span>
          <span className="w-8 text-right tabular-nums">{tally[opt] ?? 0}</span>
        </div>
      ))
    }
    if (q.type === 'rating') {
      const nums = rows.map((r) => r.answers[q.id]).filter((v): v is number => typeof v === 'number')
      if (!nums.length) return <p className="text-sm text-muted">No ratings yet.</p>
      const avg = nums.reduce((a, b) => a + b, 0) / nums.length
      return (
        <p className="text-sm">
          Average <strong>{avg.toFixed(1)}</strong> / {q.scale ?? (q.ratingStyle === 'number' ? 10 : 5)} from {nums.length} answers
        </p>
      )
    }
    const texts = rows.map((r) => r.answers[q.id]).filter((v): v is string => typeof v === 'string' && !!v)
    if (!texts.length) return <p className="text-sm text-muted">No written answers yet.</p>
    return (
      <ul className="max-h-60 space-y-2 overflow-auto text-sm">
        {texts.map((t, i) => (
          <li key={i} className="rounded-xl bg-paper px-3 py-2">
            {t}
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="space-y-4">
      <button onClick={onBack} className="text-sm text-muted hover:text-wine-700">
        ← Back to surveys
      </button>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold">{survey.title}</h2>
          <p className="text-sm text-muted">
            {rows ? `${rows.length} response${rows.length === 1 ? '' : 's'}` : 'Loading…'}
            {langFilter && ` in ${langName(langFilter)}`}
            {isDemoMode && ' · demo data from this browser'}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {Object.keys(byLang).length > 0 && (
            <select
              aria-label="Filter by language"
              className="input w-auto py-2 text-sm"
              value={langFilter}
              onChange={(e) => setLangFilter(e.target.value)}
            >
              <option value="">All languages ({all?.length ?? 0})</option>
              {Object.entries(byLang)
                .sort((a, b) => b[1] - a[1])
                .map(([code, n]) => (
                  <option key={code} value={code}>
                    {langName(code)} — {n}
                  </option>
                ))}
            </select>
          )}
          <button
          className="btn-primary px-4 py-2 text-sm"
          disabled={!rows?.length}
          onClick={() =>
            downloadText(
              `${survey.id}${langFilter ? `-${langFilter}` : ''}-responses-${new Date().toISOString().slice(0, 10)}.csv`,
              responsesToCsv(survey, rows ?? []),
            )
          }
        >
          Export CSV
        </button>
        </div>
      </div>
      {Object.keys(byLang).length > 1 && !langFilter && (
        <p className="text-xs text-muted">
          Answers from every language are stored with the same English option text, so the totals below combine all
          countries. Written answers appear in the language they were typed in.
        </p>
      )}
      {error && <ErrorNote message={error} />}
      {rows?.length === 0 && <div className="card p-8 text-center text-sm text-muted">No responses yet.</div>}
      {!!rows?.length &&
        survey.questions.map((q) => (
          <div key={q.id} className="card p-5">
            <p className="mb-3 font-medium">{q.prompt}</p>
            <div className="space-y-2">{summary(q)}</div>
          </div>
        ))}
    </div>
  )
}
