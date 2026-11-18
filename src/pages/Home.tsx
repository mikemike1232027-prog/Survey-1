import { Link } from 'react-router-dom'
import { site } from '../config/site'
import { useI18n } from '../i18n/I18nProvider'
import type { UiKey } from '../i18n/locales/en'
import TakeSurvey from './TakeSurvey'

const reasons: [UiKey, UiKey][] = [
  ['home.why1Title', 'home.why1Body'],
  ['home.why2Title', 'home.why2Body'],
  ['home.why3Title', 'home.why3Body'],
]

const topics: { key: UiKey; icon: string }[] = [
  { key: 'home.topic.flowers', icon: '✿' },
  { key: 'home.topic.chocolates', icon: '◆' },
  { key: 'home.topic.hampers', icon: '❒' },
  { key: 'home.topic.personalised', icon: '✎' },
  { key: 'home.topic.dates', icon: '☾' },
  { key: 'home.topic.decor', icon: '✦' },
]

export default function Home() {
  const { t } = useI18n()
  const [before, after = ''] = t('home.title').split('{love}')

  return (
    <div className="mx-auto max-w-5xl px-5 sm:px-8">
      {/* Hero */}
      <section className="animate-rise mx-auto max-w-2xl pt-10 pb-5 text-center sm:pt-8 sm:pb-12">
        <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-blush-100 px-4 py-1.5 text-xs font-semibold tracking-wide text-red-700 uppercase">
  <span className="relative flex size-2">
    <span className="absolute inline-flex size-full animate-ping rounded-full bg-red-500 opacity-60" />
    <span className="relative inline-flex size-2 rounded-full bg-red-600 shadow-[0_0_8px_2px_rgba(220,38,38,0.5)]" />
  </span>
  {t('home.badge')}
</p>
        <h1 className="font-display text-4xl leading-[1.12] font-semibold tracking-tight text-balance sm:text-6xl">
          {before}
          <span className="text-red-600 italic">{t('home.titleLove')}</span>
          {after}
        </h1>
        <p className="mx-auto mt-5 max-w-lg text-lg text-muted text-pretty">{t('home.body', { brand: site.brandName })}</p>
        {/* Reward Banner */}
<section className="mx-auto mb-7 mt-5 max-w-2xl">
  <a
  href="#take-survey"
  onClick={(e) => {
    e.preventDefault()
    document.getElementById('take-survey')?.scrollIntoView({
      behavior: 'smooth',
      block: 'start',
    })
  }}
    className="group relative flex items-center justify-between gap-4 overflow-hidden rounded-2xl border border-amber-400/50 bg-gradient-to-r from-[#fff9e8] via-[#fff3cf] to-[#ffedb5] px-5 py-4 shadow-[0_0_25px_rgba(212,160,40,0.20)] transition duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_32px_rgba(212,160,40,0.35)]"
  >
    <div className="flex min-w-0 items-center gap-3">
      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-amber-400/20 text-2xl text-amber-700">
        🎁
      </span>

      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-wider text-amber-800 uppercase">
          {t('home.rewardLabel')}
        </p>
        <p className="mt-0.5 text-base font-bold text-amber-950 sm:text-lg">
          {t('home.rewardTitle')}
        </p>
        <p className="text-xs text-amber-800/80">
          {t('home.rewardDescription')}
        </p>
      </div>
    </div>

    <span className="shrink-0 rounded-full bg-amber-500 px-4 py-2 text-xs font-bold text-white shadow-sm transition group-hover:bg-amber-600 sm:text-sm">
      {t('home.getStarted')} →
    </span>
  </a>
</section>
        <div className="mt-8 flex flex-col items-center gap-4">
          {/**<Link to="/surveys" className="btn-primary px-8 py-4 text-base">
            {t('home.cta')}
            <span aria-hidden="true" className="rtl:-scale-x-100">
              →
            </span>
          </Link>**/}
          <ul className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-sm text-muted">
            <li>✓ {t('home.trustAnon')}</li>
            <li>✓ {t('home.trustTime')}</li>
            {/**<li>✓ {t('home.trustNoSignup')}</li>**/}
          </ul>
        </div>
      </section>
      <section id="take-survey">
        <TakeSurvey/>
      </section>

      {/* Why it matters */}
      <section aria-labelledby="why" className="py-6">
        <h2 id="why" className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
          {t('home.whyTitle')}
        </h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-3">
          {reasons.map(([title, body], i) => (
            <div key={title} className="card p-6">
              <span className="font-display text-sm font-semibold text-red-600">0{i + 1}</span>
              <h3 className="mt-2 font-semibold">{t(title)}</h3>
              <p className="mt-1.5 text-[15px] text-muted">{t(body)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Topics */}
      <section aria-labelledby="topics" className="py-12">
        <div className="card overflow-hidden bg-blush-50 p-6 sm:p-10">
          <h2 id="topics" className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            {t('home.topicsTitle')}
          </h2>
          <p className="mt-2 max-w-lg text-muted">{t('home.topicsBody')}</p>
          <ul className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {topics.map((tp) => (
              <li key={tp.key} className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3.5 text-[15px] font-medium">
                <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-full bg-blush-100 text-red-600">
                  {tp.icon}
                </span>
                {t(tp.key)}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            <Link to="/surveys" className="btn-primary">
              {t('home.seeSurveys')}
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}
