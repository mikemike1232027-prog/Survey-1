import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import QuestionField from './QuestionField'
import VerifyModal from './VerifyModal'
import { ErrorNote, Loading } from './Status'
import { site } from '../config/site'
import { useI18n } from '../i18n/I18nProvider'
import { localizeSurvey } from '../i18n/localize'
import { getSurvey, submitResponse } from '../lib/api'
import type { AnswerValue, Answers, Survey } from '../lib/types'
import { isRequired, validateAnswer, type ValidationError } from '../lib/validation'

interface Props {
  surveyId: string
  /** True when shown inside another page (the home page): hides the "All surveys" link. */
  embedded?: boolean
}

/**
 * The step-by-step questionnaire. Used on its own page (/surveys/:id, /survey)
 * and embedded on the home page.
 */
export default function SurveyRunner({ surveyId, embedded = false }: Props) {
  const navigate = useNavigate()
  const { t, lang } = useI18n()
  const [survey, setSurvey] = useState<Survey | null | undefined>(undefined)
  const [step, setStep] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [error, setError] = useState<ValidationError | null>(null)
  const [submitError, setSubmitError] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [honeypot, setHoneypot] = useState('')
  // Holds the cleaned answers while the verification modal is open.
  const [verifyAnswers, setVerifyAnswers] = useState<Answers | null>(null)
  const headingRef = useRef<HTMLHeadingElement>(null)
  const firstRender = useRef(true)

  useEffect(() => {
    getSurvey(surveyId).then(setSurvey, () => setSurvey(null))
  }, [surveyId])

  // Switching language mid-survey keeps every answer: values are language-neutral.
  const shown = useMemo(() => (survey ? localizeSurvey(survey, lang) : null), [survey, lang])

  // Move focus to the new question for keyboard and screen-reader users.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    headingRef.current?.focus({ preventScroll: true })
    headingRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [step])

  if (survey === undefined) return <Loading label={t('common.loading')} />
  if (!survey || !shown || survey.questions.length === 0) {
    return (
      <div className="card p-8 text-center">
        <p className="font-semibold">{t('survey.notFoundTitle')}</p>
        <p className="mt-2 text-sm text-muted">{t('survey.notFoundBody')}</p>
        <Link to="/surveys" className="btn-primary mt-6">
          {t('survey.viewSurveys')}
        </Link>
      </div>
    )
  }

  const total = shown.questions.length
  const q = shown.questions[step]
  const isLast = step === total - 1
  const progress = Math.round(((step + 1) / total) * 100)

  const setAnswer = (v: AnswerValue | undefined) => {
    setError(null)
    setAnswers((prev) => {
      const next = { ...prev }
      if (v === undefined) delete next[q.id]
      else next[q.id] = v
      return next
    })
  }

  const next = async () => {
    const problem = validateAnswer(q, answers[q.id])
    if (problem) return setError(problem)
    if (!isLast) return setStep((s) => s + 1)

    // Bots fill hidden fields; people don't. Pretend success and store nothing.
    if (honeypot) return navigate('/thank-you', { state: { title: shown.title } })

    const clean = Object.fromEntries(
      Object.entries(answers).map(([k, v]) => [k, typeof v === 'string' ? v.trim() : v]),
    ) as Answers

    // When verification is on, the answers are submitted by the server only
    // after the visitor verifies their email and phone in the modal.
    if (site.verification.enabled) {
      setSubmitError(false)
      setVerifyAnswers(clean)
      return
    }

    setSubmitting(true)
    setSubmitError(false)
    try {
      await submitResponse(survey, clean, lang)
      navigate('/thank-you', { state: { title: shown.title } })
    } catch {
      setSubmitError(true)
      setSubmitting(false)
    }
  }

  const back = () => {
    setError(null)
    setStep((s) => Math.max(0, s - 1))
  }

  const errorId = `err-${q.id}`
  const helpId = `help-${q.id}`
  const Heading = embedded ? 'h2' : 'h1'

  return (
    <div className="text-start">
      {/* Header + progress */}
      <div className="mb-5">
        {/**<div className="flex items-center justify-between gap-4 text-sm">
          {embedded ? (
            <span className="truncate font-medium text-ink">{shown.title}</span>
          ) : (
            <Link to="/surveys" className="text-muted transition hover:text-wine-700">
              <span aria-hidden="true" className="inline-block rtl:-scale-x-100">
                ←
              </span>{' '}
              {t('survey.all')}
            </Link>
          )}
          <span className="shrink-0 font-medium text-muted" aria-live="polite">
            {t('survey.stepOf', { current: step + 1, total })}
          </span>
        </div>**/}
        <div
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-blush-100"
          role="progressbar"
          aria-label={t('survey.progress')}
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div className="h-full rounded-full bg-wine-600 transition-[width] duration-500 ease-out" style={{ width: `${progress}%` }} />
        </div>
        {!embedded && <p className="mt-3 truncate text-sm text-muted">{shown.title}</p>}
      </div>

      <form
        className="card relative p-6 shadow-[0_18px_40px_-28px_rgba(106,13,32,0.45)] sm:p-8"
        onSubmit={(e) => {
          e.preventDefault()
          void next()
        }}
        noValidate
      >
        <div key={q.id} className="animate-rise">
          <Heading
            ref={headingRef}
            tabIndex={-1}
            className="scroll-mt-24 text-xl leading-snug font-semibold text-balance outline-none sm:text-2xl"
          >
            {q.prompt}
            {!isRequired(q) && <span className="ms-2 align-middle text-sm font-normal text-muted">{t('survey.optional')}</span>}
          </Heading>
          {q.help && (
            <p id={helpId} className="mt-1.5 text-sm text-muted">
              {q.help}
            </p>
          )}
          <div className="mt-6">
            <QuestionField
              question={q}
              value={answers[q.id]}
              onChange={setAnswer}
              onEnter={() => void next()}
              invalid={!!error}
              describedBy={[q.help ? helpId : '', error ? errorId : ''].filter(Boolean).join(' ') || undefined}
            />
          </div>
          {error && (
            <p id={errorId} role="alert" className="mt-4 text-sm font-medium text-wine-600">
              {t(error.key, error.vars)}
            </p>
          )}
        </div>

        {/* Honeypot: hidden from people and assistive tech. */}
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="pointer-events-none absolute size-px overflow-hidden opacity-0 [clip:rect(0,0,0,0)]"
          name="website"
        />

        {submitError && (
          <div className="mt-6">
            <ErrorNote message={t('survey.submitError')} />
          </div>
        )}

        <div className="mt-8 flex items-center justify-between gap-3 border-t border-line pt-6">
          <button type="button" onClick={back} disabled={step === 0 || submitting} className="btn-ghost px-5 disabled:invisible">
            {t('survey.back')}
          </button>
          <button type="submit" className="btn-primary min-w-32" disabled={submitting}>
            {submitting
              ? t('survey.sending')
              : isLast
                ? t('survey.submit')
                : !isRequired(q) && answers[q.id] === undefined
                  ? t('survey.skip')
                  : t('survey.next')}
          </button>
        </div>
      </form>

      <p className="mt-4 text-center text-xs text-muted">
        {t(site.verification.enabled ? 'verify.surveyNote' : 'survey.anon')}{' '}
        <Link to="/privacy" className="underline decoration-blush-300 underline-offset-2 hover:text-wine-700">
          {t('survey.privacy')}
        </Link>
      </p>

      {verifyAnswers && (
        <VerifyModal
          survey={survey}
          answers={verifyAnswers}
          language={lang}
          onVerified={() => {
            setVerifyAnswers(null)
            navigate('/thank-you', { state: { title: shown.title } })
          }}
          onClose={() => setVerifyAnswers(null)}
        />
      )}
    </div>
  )
}
