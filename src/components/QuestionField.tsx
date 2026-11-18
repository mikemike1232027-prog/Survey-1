import type { AnswerValue } from '../lib/types'
import { useI18n } from '../i18n/I18nProvider'
import type { LocalizedQuestion } from '../i18n/localize'
import type { UiKey } from '../i18n/locales/en'

interface Props {
  question: LocalizedQuestion
  value: AnswerValue | undefined
  onChange: (value: AnswerValue | undefined) => void
  onEnter?: () => void
  invalid?: boolean
  describedBy?: string
}

/** Renders any question type. Add new types here and in lib/types.ts. */
export default function QuestionField(props: Props) {
  switch (props.question.type) {
    case 'single':
      return <ChoiceList {...props} multiple={false} />
    case 'multiple':
      return <ChoiceList {...props} multiple />
    case 'rating':
      return props.question.ratingStyle === 'number' ? <NumberScale {...props} /> : <Stars {...props} />
    case 'text':
    case 'longtext':
      return <TextAnswer {...props} />
  }
}

function ChoiceList({ question, value, onChange, multiple, describedBy }: Props & { multiple: boolean }) {
  const { t } = useI18n()
  const selected = multiple ? (Array.isArray(value) ? value : []) : typeof value === 'string' ? [value] : []
  const max = multiple ? question.maxSelections : 1
  const atMax = multiple && !!max && selected.length >= max

  const toggle = (opt: string) => {
    if (!multiple) return onChange(opt)
    const next = selected.includes(opt) ? selected.filter((o) => o !== opt) : [...selected, opt]
    onChange(next.length ? next : undefined)
  }

  return (
    <div role={multiple ? 'group' : 'radiogroup'} aria-describedby={describedBy} className="grid gap-2.5">
      {(question.options ?? []).map((opt, i) => {
        const label = question.optionLabels?.[i] ?? opt
        const on = selected.includes(opt)
        const disabled = !on && atMax
        return (
          <label
            key={opt}
            className={`flex cursor-pointer items-center gap-3.5 rounded-2xl border px-4 py-3.5 text-[15px] transition duration-150 select-none ${
              on
                ? 'border-wine-500 bg-blush-50 font-medium text-wine-800'
                : 'border-line bg-white hover:border-blush-300 hover:bg-blush-50/50'
            } ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}
          >
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={question.id}
              value={opt}
              checked={on}
              disabled={disabled}
              onChange={() => toggle(opt)}
              className="peer sr-only"
            />
            <span
              aria-hidden="true"
              className={`grid size-5 shrink-0 place-items-center border-2 transition peer-focus-visible:ring-4 peer-focus-visible:ring-blush-200 ${
                multiple ? 'rounded-md' : 'rounded-full'
              } ${on ? 'border-wine-600 bg-wine-600' : 'border-blush-200 bg-white'}`}
            >
              {on &&
                (multiple ? (
                  <svg viewBox="0 0 12 12" className="size-3 text-white">
                    <path d="M2.5 6.2l2.3 2.3 4.7-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                ) : (
                  <span className="size-2 rounded-full bg-white" />
                ))}
            </span>
            {label}
          </label>
        )
      })}
      {multiple && max && (
        <p className="pt-1 text-xs text-muted">{t('q.selected', { count: selected.length, max })}</p>
      )}
    </div>
  )
}

function Stars({ question, value, onChange, describedBy }: Props) {
  const scale = question.scale ?? 5
  const current = typeof value === 'number' ? value : 0
  const { t } = useI18n()
  const words: UiKey[] = ['q.rating1', 'q.rating2', 'q.rating3', 'q.rating4', 'q.rating5']

  return (
    <div>
      <div role="radiogroup" aria-describedby={describedBy} className="flex gap-1.5 sm:gap-2">
        {Array.from({ length: scale }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={current === n}
            aria-label={t('q.outOf', { n, max: scale })}
            onClick={() => onChange(n)}
            className="group rounded-xl p-1.5 transition hover:scale-110 active:scale-95"
          >
            <svg viewBox="0 0 24 24" className={`size-10 transition sm:size-11 ${n <= current ? 'text-wine-600' : 'text-blush-200 group-hover:text-blush-300'}`}>
              <path
                fill="currentColor"
                d="M12 2.8l2.8 5.7 6.3.9-4.55 4.43 1.07 6.27L12 17.13 6.38 20.1l1.07-6.27L2.9 9.4l6.3-.9z"
              />
            </svg>
          </button>
        ))}
      </div>
      <p className="mt-3 h-5 text-sm text-muted">
        {current > 0 && (scale === 5 ? t(words[current - 1]) : t('q.outOf', { n: current, max: scale }))}
      </p>
    </div>
  )
}

function NumberScale({ question, value, onChange, describedBy }: Props) {
  const scale = question.scale ?? 10
  const current = typeof value === 'number' ? value : 0
  return (
    <div>
      <div role="radiogroup" aria-describedby={describedBy} className="grid grid-cols-5 gap-2 sm:flex">
        {Array.from({ length: scale }, (_, i) => i + 1).map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={current === n}
            onClick={() => onChange(n)}
            className={`h-12 rounded-xl border text-[15px] font-semibold transition sm:flex-1 ${
              current === n ? 'border-wine-600 bg-wine-600 text-white' : 'border-line bg-white hover:border-blush-300 hover:bg-blush-50'
            }`}
          >
            {n}
          </button>
        ))}
      </div>
      {(question.lowLabel || question.highLabel) && (
        <div className="mt-2.5 flex justify-between text-xs text-muted">
          <span>{question.lowLabel}</span>
          <span>{question.highLabel}</span>
        </div>
      )}
    </div>
  )
}

function TextAnswer({ question, value, onChange, onEnter, invalid, describedBy }: Props) {
  const text = typeof value === 'string' ? value : ''
  const common = {
    id: `q-${question.id}`,
    value: text,
    placeholder: question.placeholder,
    maxLength: question.maxLength,
    'aria-describedby': describedBy,
    'aria-invalid': invalid || undefined,
    autoComplete: 'off',
    className: 'input',
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange(e.target.value || undefined),
  }
  return (
    <div>
      {question.type === 'longtext' ? (
        <textarea {...common} rows={5} className="input resize-y" />
      ) : (
        <input
          {...common}
          type="text"
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              onEnter?.()
            }
          }}
        />
      )}
      {question.maxLength && (
        <p className="mt-1.5 text-end text-xs text-muted">
          {text.length}/{question.maxLength}
        </p>
      )}
    </div>
  )
}
