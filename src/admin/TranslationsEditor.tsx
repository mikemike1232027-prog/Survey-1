import { useState } from 'react'
import { BASE_LANG, LANGUAGES } from '../i18n/languages'
import type { QuestionTranslation, Survey, SurveyTranslation } from '../lib/types'

/**
 * Per-language text for a survey. Each field shows the English original;
 * anything left blank falls back to English for visitors.
 */
export default function TranslationsEditor({ survey, onChange }: { survey: Survey; onChange: (t: Survey['translations']) => void }) {
  const others = LANGUAGES.filter((l) => l.code !== BASE_LANG)
  const [code, setCode] = useState<string>(others[0].code)
  const lang = others.find((l) => l.code === code)!
  const tr: SurveyTranslation = survey.translations?.[code] ?? {}

  const update = (next: SurveyTranslation) => onChange({ ...(survey.translations ?? {}), [code]: next })
  const setField = (k: 'title' | 'description' | 'category', v: string) => update({ ...tr, [k]: v || undefined })
  const setQ = (qid: string, patch: Partial<QuestionTranslation>) =>
    update({ ...tr, questions: { ...(tr.questions ?? {}), [qid]: { ...(tr.questions?.[qid] ?? {}), ...patch } } })

  const coverage = (c: string) => {
    const t = survey.translations?.[c]
    if (!t) return 0
    const total = 1 + survey.questions.length
    const done = (t.title ? 1 : 0) + survey.questions.filter((q) => t.questions?.[q.id]?.prompt).length
    return Math.round((done / total) * 100)
  }

  return (
    <div className="card space-y-5 p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h3 className="font-semibold">Translations</h3>
          <p className="text-sm text-muted">Blank fields show the English text. Answers are always saved in English.</p>
        </div>
        <label className="text-sm">
          <span className="label">Language</span>
          <select className="input w-60 py-2" value={code} onChange={(e) => setCode(e.target.value)}>
            {others.map((l) => (
              <option key={l.code} value={l.code}>
                {l.english} — {l.name} ({coverage(l.code)}%)
              </option>
            ))}
          </select>
        </label>
      </div>

      <div dir={lang.dir} lang={lang.code} className="space-y-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <TField label="Title" original={survey.title} value={tr.title} onChange={(v) => setField('title', v)} wide />
          <TField label="Description" original={survey.description} value={tr.description} onChange={(v) => setField('description', v)} wide area />
          {survey.category && <TField label="Category" original={survey.category} value={tr.category} onChange={(v) => setField('category', v)} />}
        </div>

        {survey.questions.map((q, i) => {
          const qt = tr.questions?.[q.id] ?? {}
          return (
            <div key={q.id} className="space-y-3 rounded-2xl border border-line p-4">
              <p dir="ltr" className="text-sm font-semibold text-wine-600">
                Question {i + 1}
              </p>
              <TField label="Prompt" original={q.prompt} value={qt.prompt} onChange={(v) => setQ(q.id, { prompt: v || undefined })} wide />
              {q.help && <TField label="Helper text" original={q.help} value={qt.help} onChange={(v) => setQ(q.id, { help: v || undefined })} wide />}
              {q.placeholder && (
                <TField label="Placeholder" original={q.placeholder} value={qt.placeholder} onChange={(v) => setQ(q.id, { placeholder: v || undefined })} wide />
              )}
              {q.lowLabel && <TField label="Low label" original={q.lowLabel} value={qt.lowLabel} onChange={(v) => setQ(q.id, { lowLabel: v || undefined })} />}
              {q.highLabel && <TField label="High label" original={q.highLabel} value={qt.highLabel} onChange={(v) => setQ(q.id, { highLabel: v || undefined })} />}
              {(q.type === 'single' || q.type === 'multiple') && (
                <div className="grid gap-3 sm:grid-cols-2">
                  {(q.options ?? []).filter(Boolean).map((opt, j) => (
                    <TField
                      key={j}
                      label={`Option ${j + 1}`}
                      original={opt}
                      value={qt.options?.[j]}
                      onChange={(v) => {
                        const opts = [...(qt.options ?? [])]
                        opts[j] = v
                        setQ(q.id, { options: opts })
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function TField({
  label,
  original,
  value,
  onChange,
  wide,
  area,
}: {
  label: string
  original: string
  value?: string
  onChange: (v: string) => void
  wide?: boolean
  area?: boolean
}) {
  return (
    <label className={`block ${wide ? 'sm:col-span-2' : ''}`}>
      <span dir="ltr" className="mb-1 block text-xs text-muted">
        <span className="font-medium text-ink">{label}</span> · {original}
      </span>
      {area ? (
        <textarea rows={2} className="input" value={value ?? ''} placeholder={original} onChange={(e) => onChange(e.target.value)} />
      ) : (
        <input className="input" value={value ?? ''} placeholder={original} onChange={(e) => onChange(e.target.value)} />
      )}
    </label>
  )
}
