import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { site } from '../config/site'
import { useI18n } from '../i18n/I18nProvider'
import { submitFollowUp } from '../lib/api'

export default function ThankYou() {
  const { t } = useI18n()
  const { state } = useLocation() as { state: { title?: string } | null }
  const [copied, setCopied] = useState(false)
  return (
    <div className="mx-auto max-w-xl px-5 pt-8 text-center sm:px-8">
      <div className="card animate-rise p-8 sm:p-12">
        <div className="mx-auto grid size-16 place-items-center rounded-full bg-blush-100">
          <svg viewBox="0 0 24 24" className="size-8 text-wine-600" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <h1 className="mt-6 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t('thanks.title')}</h1>
        <p className="mt-3 text-muted">{state?.title ? t('thanks.bodyTitled', { title: state.title }) : t('thanks.body')}</p>
        {/* {isDemoMode && <p className="mt-4 rounded-2xl bg-blush-50 px-4 py-2.5 text-xs text-muted">{t('thanks.demo')}</p>} */}

        {site.incentive.enabled && site.incentive.headline && (
  <div className="mt-8 rounded-2xl border border-dashed border-blush-300 bg-blush-50 p-5 text-start">
    <p className="font-semibold text-wine-800">
      {t('home.rewardCodeTitle')}
    </p>

    {site.incentive.code && (
      <div dir="ltr" className="mt-2 flex items-center justify-between gap-3">
        <p className="font-mono text-lg font-semibold tracking-wider text-wine-700">
          {site.incentive.code}
        </p>

        <button
          type="button"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(site.incentive.code)
              setCopied(true)
            } catch {
              setCopied(false)
            }
          }}
          className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-blush-300 bg-white text-wine-700 transition hover:bg-blush-100"
          title={copied ? 'Copied' : 'Copy reward code'}
          aria-label={copied ? 'Reward code copied' : 'Copy reward code'}
        >
          {copied ? (
            <svg
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="size-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="8" y="8" width="12" height="12" rx="2" />
              <path d="M16 8V5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h3" />
            </svg>
          )}
        </button>
      </div>
    )}

    {site.incentive.terms && (
      <p className="mt-2 text-xs text-muted">
        {t('thanks.terms')}: {t('home.rewardTerms')}
      </p>
    )}
  </div>
)}

        {site.optionalFollowUp.enabled && <FollowUp />}

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {/* <Link to="/surveys" className="btn-primary">
            {t('thanks.another')}
          </Link>*/}
          <Link to="/" className="btn-ghost">
            {t('thanks.home')}
          </Link> 
        </div>
      </div>
    </div>
  )
}
function FollowUp() {
  const { t } = useI18n()
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && consent

  if (status === 'done') return <p className="mt-8 text-sm text-muted">{t('follow.done')}</p>

  return (
    <form
      className="mt-8 border-t border-line pt-6 text-start"
      onSubmit={async (e) => {
        e.preventDefault()
        if (!valid) return
        setStatus('sending')
        try {
          await submitFollowUp(email.trim())
          setStatus('done')
        } catch {
          setStatus('error')
        }
      }}
    >
      <p className="text-sm font-medium">{t('follow.prompt')}</p>
      <p className="mt-1 text-xs text-muted">{t('follow.note')}</p>
      <input
        type="email"
        dir="ltr"
        className="input mt-3"
        placeholder="you@example.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-label={t('follow.emailLabel')}
      />
      <label className="mt-3 flex items-start gap-2.5 text-xs text-muted">
        <input type="checkbox" className="mt-0.5 accent-wine-600" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
        {t('follow.consent', { brand: site.brandName })}
      </label>
      {status === 'error' && <p className="mt-2 text-xs text-wine-600">{t('follow.error')}</p>}
      <button type="submit" className="btn-ghost mt-4 w-full" disabled={!valid || status === 'sending'}>
        {status === 'sending' ? t('follow.saving') : t('follow.submit')}
      </button>
    </form>
  )
}
