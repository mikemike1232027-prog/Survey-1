import { useState } from 'react'
import type { Question, QuestionType, Survey } from '../lib/types'
import { ErrorNote } from '../components/Status'
import TranslationsEditor from './TranslationsEditor'

const TYPE_LABELS: Record<QuestionType, string> = {
  single: 'Single choice',
  multiple: 'Multiple choice (checkboxes)',
  rating: 'Rating',
  text: 'Short text',
  longtext: 'Open-ended feedback',
}

export const blankSurvey = (): Survey => ({
  id: '',
  title: '',
  description: '',
  category: '',
  estimatedMinutes: 2,
  active: false,
  isDemo: false,
  questions: [],
})

const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/[\s_]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 60)

const newQuestion = (existing: Question[]): Question => {
  let n = existing.length + 1
  while (existing.some((q) => q.id === `q${n}`)) n++
  return { id: `q${n}`, type: 'single', prompt: '', options: ['Option 1', 'Option 2'] }
}

interface Props {
  initial: Survey
  isNew: boolean
  existingIds: string[]
  onCancel: () => void
  onSave: (s: Survey) => Promise<void>
}

export default function SurveyEditor({ initial, isNew, existingIds, onCancel, onSave }: Props) {
  const [s, setS] = useState<Survey>(structuredClone(initial))
  const [idTouched, setIdTouched] = useState(!isNew)
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  const patch = (p: Partial<Survey>) => {
    setError(null)
    setS((prev) => ({ ...prev, ...p }))
  }
  const patchQ = (i: number, p: Partial<Question>) => {
    setError(null)
    setS((prev) => ({ ...prev, questions: prev.questions.map((q, j) => (j === i ? { ...q, ...p } : q)) }))
  }
  const move = (i: number, d: -1 | 1) =>
    setS((prev) => {
      const qs = [...prev.questions]
      const j = i + d
      if (j < 0 || j >= qs.length) return prev
      ;[qs[i], qs[j]] = [qs[j], qs[i]]
      return { ...prev, questions: qs }
    })

  const validate = (): string | null => {
    if (!s.title.trim()) return 'Add a survey title.'
    if (!/^[a-z0-9-]+$/.test(s.id)) return 'The URL id may only use lowercase letters, numbers and dashes.'
    if (isNew && existingIds.includes(s.id)) return 'Another survey already uses that URL id.'
    if (!s.questions.length) return 'Add at least one question.'
    const ids = new Set<string>()
    for (const [i, q] of s.questions.entries()) {
      if (!q.prompt.trim()) return `Question ${i + 1} needs a prompt.`
      if (!/^[a-zA-Z0-9_-]+$/.test(q.id)) return `Question ${i + 1} has an invalid key.`
      if (ids.has(q.id)) return `Two questions share the key “${q.id}”.`
      ids.add(q.id)
      if ((q.type === 'single' || q.type === 'multiple') && (q.options?.filter(Boolean).length ?? 0) < 2)
        return `Question ${i + 1} needs at least two options.`
    }
    return null
  }

  const save = async () => {
    const problem = validate()
    if (problem) return setError(problem)
    setSaving(true)
    setError(null)
    try {
      const cleaned: Survey = {
        ...s,
        title: s.title.trim(),
        description: s.description.trim(),
        questions: s.questions.map((q) => ({
          ...q,
          options: q.type === 'single' || q.type === 'multiple' ? q.options?.map((o) => o.trim()).filter(Boolean) : undefined,
        })),
      }
      await onSave(cleaned)
    } catch (e) {
      setError((e as Error).message)
      setSaving(false)
    }
  }

  return (
    <div className="space-y-5">
      <button onClick={onCancel} className="text-sm text-muted hover:text-wine-700">
        ← Back to surveys
      </button>
      <h2 className="text-lg font-semibold">{isNew ? 'New survey' : 'Edit survey'}</h2>

      <div className="card grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">
          <label className="label" htmlFor="title">
            Title
          </label>
          <input
            id="title"
            className="input"
            value={s.title}
            onChange={(e) => patch({ title: e.target.value, ...(idTouched ? {} : { id: slugify(e.target.value) }) })}
          />
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor="desc">
            Short description
          </label>
          <textarea id="desc" rows={2} className="input" value={s.description} onChange={(e) => patch({ description: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="sid">
            URL id
          </label>
          <input
            id="sid"
            className="input disabled:bg-paper disabled:text-muted"
            value={s.id}
            disabled={!isNew}
            onChange={(e) => {
              setIdTouched(true)
              patch({ id: slugify(e.target.value) })
            }}
          />
          <p className="mt-1 text-xs text-muted">{isNew ? 'Can’t be changed later.' : 'Fixed so existing links keep working.'}</p>
        </div>
        <div>
          <label className="label" htmlFor="cat">
            Category (optional)
          </label>
          <input id="cat" className="input" value={s.category ?? ''} placeholder="Gifts, Flowers…" onChange={(e) => patch({ category: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor="mins">
            Estimated minutes
          </label>
          <input
            id="mins"
            type="number"
            min={1}
            max={30}
            className="input"
            value={s.estimatedMinutes}
            onChange={(e) => patch({ estimatedMinutes: Math.max(1, Number(e.target.value) || 1) })}
          />
        </div>
        <div className="flex flex-col justify-end gap-2 pb-1 text-sm">
          <label className="flex items-center gap-2">
            <input type="checkbox" className="accent-wine-600" checked={s.active} onChange={(e) => patch({ active: e.target.checked })} />
            Active (visible to visitors)
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" className="accent-wine-600" checked={!!s.isDemo} onChange={(e) => patch({ isDemo: e.target.checked })} />
            Mark as sample content
          </label>
        </div>
      </div>

      <h3 className="pt-2 font-semibold">Questions</h3>
      {s.questions.map((q, i) => (
        <QuestionEditor
          key={i}
          index={i}
          q={q}
          count={s.questions.length}
          onChange={(p) => patchQ(i, p)}
          onMove={(d) => move(i, d)}
          onRemove={() => setS((prev) => ({ ...prev, questions: prev.questions.filter((_, j) => j !== i) }))}
        />
      ))}
      <button className="btn-ghost w-full border-dashed" onClick={() => patch({ questions: [...s.questions, newQuestion(s.questions)] })}>
        + Add question
      </button>

      {s.questions.length > 0 && (
        <>
          <TranslationsEditor survey={s} onChange={(translations) => patch({ translations })} />
          <p className="-mt-2 text-xs text-muted">
            Translated options are matched to the English options by position — if you reorder or remove options, check
            the translations too.
          </p>
        </>
      )}

      {error && <ErrorNote message={error} />}
      <div className="sticky bottom-0 -mx-5 flex justify-end gap-2 border-t border-line bg-paper/95 px-5 py-4 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border">
        <button className="btn-ghost" onClick={onCancel}>
          Cancel
        </button>
        <button className="btn-primary" onClick={save} disabled={saving}>
          {saving ? 'Saving…' : 'Save survey'}
        </button>
      </div>
    </div>
  )
}

function QuestionEditor({
  q,
  index,
  count,
  onChange,
  onMove,
  onRemove,
}: {
  q: Question
  index: number
  count: number
  onChange: (p: Partial<Question>) => void
  onMove: (d: -1 | 1) => void
  onRemove: () => void
}) {
  const hasOptions = q.type === 'single' || q.type === 'multiple'
  return (
    <div className="card space-y-4 p-5">
      <div className="flex items-center justify-between gap-2">
        <span className="text-sm font-semibold text-wine-600">Question {index + 1}</span>
        <div className="flex gap-1 text-sm">
          <IconBtn label="Move up" disabled={index === 0} onClick={() => onMove(-1)}>
            ↑
          </IconBtn>
          <IconBtn label="Move down" disabled={index === count - 1} onClick={() => onMove(1)}>
            ↓
          </IconBtn>
          <IconBtn label="Remove question" onClick={onRemove}>
            ✕
          </IconBtn>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <label className="label" htmlFor={`qe-${index}-prompt`}>
            Prompt
          </label>
          <input id={`qe-${index}-prompt`} className="input" value={q.prompt} onChange={(e) => onChange({ prompt: e.target.value })} />
        </div>
        <div>
          <label className="label" htmlFor={`qe-${index}-type`}>
            Type
          </label>
          <select
            id={`qe-${index}-type`}
            className="input"
            value={q.type}
            onChange={(e) => {
              const type = e.target.value as QuestionType
              onChange({
                type,
                options: type === 'single' || type === 'multiple' ? (q.options?.length ? q.options : ['Option 1', 'Option 2']) : q.options,
                required: type === 'longtext' ? false : q.required,
              })
            }}
          >
            {Object.entries(TYPE_LABELS).map(([v, l]) => (
              <option key={v} value={v}>
                {l}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label" htmlFor={`qe-${index}-help`}>
            Helper text (optional)
          </label>
          <input id={`qe-${index}-help`} className="input" value={q.help ?? ''} onChange={(e) => onChange({ help: e.target.value || undefined })} />
        </div>
        <div>
          <label className="label" htmlFor={`qe-${index}-key`}>
            Answer key
          </label>
          <input id={`qe-${index}-key`} className="input font-mono text-sm" value={q.id} onChange={(e) => onChange({ id: e.target.value.replace(/[^\w-]/g, '') })} />
        </div>
      </div>

      {hasOptions && (
        <div>
          <label className="label" htmlFor={`qe-${index}-opts`}>
            Options (one per line)
          </label>
          <textarea
            id={`qe-${index}-opts`}
            rows={Math.max(3, (q.options?.length ?? 0) + 1)}
            className="input"
            value={(q.options ?? []).join('\n')}
            onChange={(e) => onChange({ options: e.target.value.split('\n') })}
          />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 text-sm">
        <label className="flex items-center gap-2">
          <input type="checkbox" className="accent-wine-600" checked={q.required !== false} onChange={(e) => onChange({ required: e.target.checked })} />
          Required
        </label>
        {q.type === 'multiple' && (
          <label className="flex items-center gap-2">
            Max selections
            <input
              type="number"
              min={0}
              className="input w-20 py-1.5"
              value={q.maxSelections ?? ''}
              placeholder="Any"
              onChange={(e) => onChange({ maxSelections: Number(e.target.value) || undefined })}
            />
          </label>
        )}
        {q.type === 'rating' && (
          <>
            <label className="flex items-center gap-2">
              Style
              <select
                className="input w-28 py-1.5"
                value={q.ratingStyle ?? 'stars'}
                onChange={(e) => onChange({ ratingStyle: e.target.value as 'stars' | 'number' })}
              >
                <option value="stars">Stars</option>
                <option value="number">Numbers</option>
              </select>
            </label>
            <label className="flex items-center gap-2">
              Scale
              <select className="input w-20 py-1.5" value={q.scale ?? 5} onChange={(e) => onChange({ scale: Number(e.target.value) })}>
                {[3, 4, 5, 7, 10].map((n) => (
                  <option key={n}>{n}</option>
                ))}
              </select>
            </label>
          </>
        )}
        {(q.type === 'text' || q.type === 'longtext') && (
          <label className="flex grow items-center gap-2">
            Placeholder
            <input className="input py-1.5" value={q.placeholder ?? ''} onChange={(e) => onChange({ placeholder: e.target.value || undefined })} />
          </label>
        )}
      </div>
    </div>
  )
}

function IconBtn({ children, label, disabled, onClick }: { children: React.ReactNode; label: string; disabled?: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-8 place-items-center rounded-full text-muted transition hover:bg-blush-50 hover:text-wine-700 disabled:opacity-30"
    >
      {children}
    </button>
  )
}
