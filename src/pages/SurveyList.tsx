import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listSurveys } from '../lib/api'
import type { Survey } from '../lib/types'
import { Loading, ErrorNote } from '../components/Status'
import { useI18n } from '../i18n/I18nProvider'
import { localizeSurvey, type LocalizedSurvey } from '../i18n/localize'

export default function SurveyList() {
  const { t, lang } = useI18n()
  const [surveys, setSurveys] = useState<Survey[] | null>(null)
  const [error, setError] = useState(false)

  useEffect(() => {
    listSurveys().then(setSurveys, () => setError(true))
  }, [])

  return (
    <div className="mx-auto max-w-3xl px-5 pt-6 sm:px-8">
      <div className="animate-rise">
        <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t('list.title')}</h1>
        <p className="mt-2 text-muted">{t('list.body')}</p>
      </div>

      <div className="mt-8 space-y-4">
        {error && <ErrorNote message={t('list.error')} />}
        {!surveys && !error && <Loading label={t('common.loading')} />}
        {surveys?.length === 0 && <div className="card p-8 text-center text-muted">{t('list.empty')}</div>}
        {surveys?.map((s, i) => (
          <SurveyCard key={s.id} survey={localizeSurvey(s, lang)} delay={i * 60} />
        ))}
      </div>
    </div>
  )
}

function SurveyCard({ survey, delay }: { survey: LocalizedSurvey; delay: number }) {
  const { t } = useI18n()
  const n = survey.questions.length
  return (
    <article
      className="card animate-rise group flex flex-col gap-5 p-6 transition duration-200 hover:-translate-y-0.5 hover:border-blush-200 hover:shadow-[0_12px_32px_-18px_rgba(106,13,32,0.35)] sm:flex-row sm:items-center sm:p-7"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="flex-1">
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-medium">
          {survey.category && <span className="rounded-full bg-blush-100 px-2.5 py-1 text-wine-700">{survey.category}</span>}
          <span className="text-muted">
            {t('list.minutes', { n: survey.estimatedMinutes })} · {t(n === 1 ? 'list.questionsOne' : 'list.questionsOther', { n })}
          </span>
          {/**{survey.isDemo && (
            <span className="rounded-full border border-dashed border-muted/40 px-2.5 py-0.5 text-muted">{t('list.sample')}</span>
          )}**/}
        </div>
        <h2 className="text-lg font-semibold">{survey.title}</h2>
        <p className="mt-1 text-[15px] text-muted">{survey.description}</p>
      </div>
      <Link to={`/surveys/${survey.id}`} className="btn-primary shrink-0 self-start sm:self-center">
        {t('list.start')}
      </Link>
    </article>
  )
}
