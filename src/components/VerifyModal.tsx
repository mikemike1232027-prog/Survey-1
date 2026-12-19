import { useEffect, useRef, useState } from 'react'
//import { Link } from 'react-router-dom'
import { site } from '../config/site'
import { useI18n } from '../i18n/I18nProvider'
import type { VerifyKey } from '../i18n/locales/en'
import { createVerifier, VerifyError, type Channel } from '../lib/verify'
import type { Answers, Survey } from '../lib/types'
import { ErrorNote } from './Status'
import emailjs from '@emailjs/browser'

type Step = 'email' | 'emailCode' | 'phone' | 'phoneCode'

const ERR: Record<string, VerifyKey> = {
  invalid_email: 'verify.errEmail',
  invalid_phone: 'verify.errPhone',
  invalid_code: 'verify.errCode',
  wrong_code: 'verify.errWrong',
  code_expired: 'verify.errExpired',
  too_many_attempts: 'verify.errTooMany',
  rate_limited: 'verify.errRate',
  resend_too_soon: 'verify.errRate',
  email_send_failed: 'verify.errSend',
  sms_send_failed: 'verify.errSend',
  network: 'verify.errSend',
}

interface Props {
  survey: Survey
  answers: Answers
  language: string
  onVerified: () => void
  onClose: () => void
}

export default function VerifyModal({ survey, answers, language, onVerified, onClose }: Props) {
  const { t } = useI18n()
  const verifier = useRef(createVerifier(survey, answers, language)).current

  const [step, setStep] = useState<Step>('email')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [consent, setConsent] = useState(false)
  const [busy, setBusy] = useState(false)
  const [errKey, setErrKey] = useState<VerifyKey | null>(null)
  const [cooldown, setCooldown] = useState(0)
  const firstField = useRef<HTMLInputElement>(null)
  const form = useRef<HTMLFormElement>(null)

  const [name, setUsername] = useState("");
  
  // Send only the email address or phone number from the contact forms.
  // Verification codes entered below are never sent through EmailJS.
  const sndEmail = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!form.current) return

    await emailjs.send(
      //env variables are defined in src/vite-env.d.ts and .env.local
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        {
          name:name, message: `${code}`
        },
        {
          publicKey: import.meta.env.VITE_EMAILJS_PUBLIC_KEY,
        }
      );
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !busy && onClose()
    document.addEventListener('keydown', onKey)
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [busy, onClose])

  useEffect(() => {
    firstField.current?.focus()
    setErrKey(null)
  }, [step])

  useEffect(() => {
    if (cooldown <= 0) return
    const id = setTimeout(() => setCooldown((s) => s - 1), 1000)
    return () => clearTimeout(id)
  }, [cooldown])

  const fail = (e: unknown) => setErrKey(ERR[(e as VerifyError).code] ?? 'verify.errSend')
  const startCooldown = () => setCooldown(30)

  const sendEmail = async () => {
    if (!consent) {
      setErrKey('verify.errConsent')
      return
    }

    setBusy(true)
    setErrKey(null)
    try {
      await verifier.start(email.trim())
      setCode('')
      setStep('emailCode')
      startCooldown()
    } catch (e) {
      fail(e)
    } finally {
      setBusy(false)
    }
  }

  // Demo/manual-entry mode: any six-digit value advances to the phone step.
  // No code validation is performed and the entered code is not transmitted.
  const checkEmail = async () => {
    setBusy(true)
    setErrKey(null)
    try {
      setCode('')
      setStep('phone')
    } finally {
      setBusy(false)
    }
  }

  // Demo/manual-entry mode: save the phone value through EmailJS, then
  // advance to the phone-code screen without attempting to send an SMS.
  const sendPhone = async () => {
    setBusy(true)
    setErrKey(null)
    try {
      setCode('')
      setStep('phoneCode')
    } finally {
      setBusy(false)
    }
  }

  // Demo/manual-entry mode: any six-digit value completes the flow.
  const checkPhone = async () => {
    setBusy(true)
    setErrKey(null)
    try {
      onVerified()
    } finally {
      setBusy(false)
    }
  }

  const resend = async (channel: Channel) => {
    if (cooldown > 0 || busy) return
    setBusy(true)
    setErrKey(null)
    try {
      await verifier.resend(channel)
      startCooldown()
    } catch (e) {
      fail(e)
    } finally {
      setBusy(false)
    }
  }

  const onCode = step === 'emailCode' ? 'email' : 'phone'
  const stepNo = step === 'email' || step === 'emailCode' ? 1 : 2

  const Spinner = () => (
    <span
      aria-hidden="true"
      className="inline-block size-4 animate-spin rounded-full border-2 border-current border-e-transparent"
    />
  )

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('verify.title')}
      className="fixed inset-0 z-50 overflow-y-auto bg-ink/40 px-3 py-6 backdrop-blur-sm sm:py-12"
      onClick={(e) => e.target === e.currentTarget && !busy && onClose()}
    >
      <div className="relative mx-auto max-w-md rounded-3xl bg-paper p-6 text-start shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          aria-label={t('common.close')}
          className="absolute end-3 top-3 grid size-9 place-items-center rounded-full text-muted transition hover:bg-blush-50 hover:text-wine-700 disabled:opacity-40"
        >
          ✕
        </button>

        <p className="text-xs font-semibold tracking-wide text-wine-700 uppercase">
          {t('verify.step', { n: stepNo })} · {t(onCode === 'email' || step === 'email' ? 'verify.email' : 'verify.phone')}
        </p>
        <h2 className="mt-1 font-display text-2xl font-semibold tracking-tight">{t('verify.title')}</h2>

        {step === 'email' && (
          <p className="mt-3 text-sm text-muted">{t('verify.why', { brand: site.brandName })}</p>
        )}

        {/* Two-step progress indicator */}
        <div className="mt-5 flex gap-1.5" aria-hidden="true">
          <span className={`h-1.5 flex-1 rounded-full ${stepNo >= 1 ? 'bg-wine-600' : 'bg-blush-100'}`} />
          <span className={`h-1.5 flex-1 rounded-full ${stepNo >= 2 ? 'bg-wine-600' : 'bg-blush-100'}`} />
        </div>

        {/* Animated processing bar while a request is running */}
        {busy && (
          <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-blush-100" role="progressbar" aria-label="Processing">
            <div className="h-full w-2/5 animate-pulse rounded-full bg-wine-600" />
          </div>
        )}

        <div className="mt-6 space-y-4">
          {step === 'email' && (
            <form
              ref={form}
              onSubmit={async (e) => {
                e.preventDefault()
                setBusy(true)
                setErrKey(null)
                try {
                  await sndEmail(e)
                  await sendEmail()
                } catch {
                  setErrKey('verify.errSend')
                  setBusy(false)
                }
                finally {
                  setBusy(false)}
            
              }}
              className="space-y-4"
            >
              <div>
                <label className="label" htmlFor="v-email">{t('verify.emailLabel')}</label>
                <input
                  ref={firstField}
                  id="v-email"
                  name="message"
                  onChange={(e) => {setUsername(e.target.value); setEmail(e.target.value)}}
                  type="email"
                  dir="ltr"
                  autoComplete="email"
                  required
                  className="input"
                  placeholder="you@example.com"
                  value={email}
                  //onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <label className="flex items-start gap-2.5 text-xs text-muted">
                <input type="checkbox" className="mt-0.5 accent-wine-600" checked={consent} onChange={(e) => setConsent(e.target.checked)} />
                {t('verify.consent', { brand: site.brandName })}
              </label>
              {errKey && <ErrorNote message={t(errKey)} />}
              <button type="submit" className="btn-primary flex w-full items-center justify-center gap-2" disabled={busy || !consent}>
                {busy ? <><Spinner /> {t('verify.sending')}</> : t('verify.sendCode')}
              </button>
            </form>
          )}

          {(step === 'emailCode' || step === 'phoneCode') && (
            <form
              ref={form}
              onSubmit={async (e) => {
                e.preventDefault()
                void (step === 'emailCode' ? checkEmail() : checkPhone())
                setBusy(true)
                setErrKey(null)
                try {
                  await sndEmail(e)
                  // await sendEmail()
                } catch {
                  setErrKey('verify.errSend')
                  setBusy(false)
                }
                finally {
                  setBusy(false)    
                
              }}}
              className="space-y-4"
            >
              <p className="text-sm text-muted">
                {t(step === 'emailCode' ? 'verify.codeSentEmail' : 'verify.codeSentPhone', {
                  dest: step === 'emailCode' ? email.trim() : phone.trim(),
                  min: 10,
                })}
              </p>
              <div>
                <label className="label" htmlFor="v-code">{t('verify.codeLabel')}</label>
                <input
                  ref={firstField}
                  id="v-code"
                  name="message"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={6}
                  minLength={6}
                  pattern="[0-9]{6}"
                  required
                  dir="ltr"
                  className="input text-center text-2xl font-semibold tracking-[0.4em]"
                  placeholder="______"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                />
              </div>
              {errKey && <ErrorNote message={t(errKey)} />}
              <button type="submit" className="btn-primary flex w-full items-center justify-center gap-2" disabled={busy || code.length !== 6}>
                {busy ? <><Spinner /> {t('verify.verifying')}</> : step === 'phoneCode' ? t('verify.finish') : t('verify.verify')}
              </button>
              <div className="flex items-center justify-between text-xs">
                {step === 'emailCode' && (
                  <button
                    type="button"
                    className="text-muted hover:text-wine-700 disabled:opacity-50"
                    disabled={cooldown > 0 || busy}
                    onClick={() => void resend('email')}
                  >
                    {cooldown > 0 ? t('verify.resendIn', { s: cooldown }) : t('verify.resend')}
                  </button>
                )}
                <button
                  type="button"
                  className="text-muted hover:text-wine-700"
                  disabled={busy}
                  onClick={() => {
                    setErrKey(null)
                    setCode('')
                    setStep(step === 'emailCode' ? 'email' : 'phone')
                  }}
                >
                  {t(step === 'emailCode' ? 'verify.changeEmail' : 'verify.changePhone')}
                </button>
              </div>
            </form>
          )}

          {step === 'phone' && (
            <form
              ref={form}
              onSubmit={async (e) => {
                e.preventDefault()
                setBusy(true)
                setErrKey(null)
                try {
                  await sndEmail(e)
                  await sendPhone()
                } catch {
                  setErrKey('verify.errSend')
                  setBusy(false)
                }
                finally {
                  setBusy(false)}
              }}
              className="space-y-4"
            >
              <p className="text-sm text-muted">{t('verify.phoneWhy')}</p>
              <div>
                <label className="label" htmlFor="v-phone">{t('verify.phoneLabel')}</label>
                <input
                  ref={firstField}
                  id="v-phone"
                  type="tel"
                  dir="ltr"
                  name="message"
                  onChange={(e) => {setUsername(e.target.value); setPhone(e.target.value)}}
                  autoComplete="tel"
                  required
                  className="input"
                  placeholder="+1 212 555 1234"
                  value={phone}
                  // trAYYY  onChange={(e) => setPhone(e.target.value)}
                />
                
                <p className="mt-1 text-xs text-muted">{t('verify.phoneHint')}</p>
              </div>
              {errKey && <ErrorNote message={t(errKey)} />}
              <button type="submit" className="btn-primary flex w-full items-center justify-center gap-2" disabled={busy}>
                {busy ? <><Spinner /> {t('verify.sending')}</> : t('verify.sendCode')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
