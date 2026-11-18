import { submitResponse } from './api'
import { supabase } from './supabase'
import type { Answers, Survey } from './types'

const FN_URL = import.meta.env.VITE_SUPABASE_URL
  ? `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/survey-verify`
  : ''
const ANON = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined

export type Channel = 'email' | 'phone'
export interface SendResult {
  
  demoCode?: string
}


export class VerifyError extends Error {
  constructor(public code: string) {
    super(code)
  }
}

export interface Verifier {
  readonly demo: boolean
  start(email: string): Promise<SendResult>
  verifyEmail(code: string): Promise<void>
  sendPhone(phone: string): Promise<SendResult>
  verifyPhone(code: string): Promise<void>
  resend(channel: Channel): Promise<SendResult>
}

export function createVerifier(survey: Survey, answers: Answers, language: string): Verifier {
  return supabase ? realVerifier(survey, answers, language) : demoVerifier(survey, answers, language)
}


function realVerifier(survey: Survey, answers: Answers, language: string): Verifier {
  let sessionId = ''

  async function call(action: string, body: Record<string, unknown>): Promise<Record<string, unknown>> {
    let res: Response
    try {
      res = await fetch(FN_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ANON}`, apikey: ANON ?? '' },
        body: JSON.stringify({ action, ...body }),
      })
    } catch {
      throw new VerifyError('network')
    }
    let data: Record<string, unknown> = {}
    try {
      data = await res.json()
    } catch {
      /* empty body */
    }
    if (!res.ok) throw new VerifyError(typeof data.error === 'string' ? data.error : 'server_error')
    return data
  }

  return {
    demo: false,
    async start(email) {
      const d = await call('start', {
        email,
        surveyId: survey.id,
        surveyTitle: survey.title,
        answers,
        language,
      })
      sessionId = String(d.sessionId ?? '')
      if (!sessionId) throw new VerifyError('server_error')
      return {}
    },
    async verifyEmail(code) {
      await call('verify-email', { sessionId, code })
    },
    async sendPhone(phone) {
      await call('send-phone', { sessionId, phone })
      return {}
    },
    async verifyPhone(code) {
      await call('verify-phone', { sessionId, code })
    },
    async resend(channel) {
      await call('resend', { sessionId, channel })
      return {}
    },
  }
}


function demoVerifier(survey: Survey, answers: Answers, language: string): Verifier {
  const emailRe = /^[^@\s]+@[^@\s]+\.[^@\s]+$/
  const phoneRe = /^\+[1-9]\d{6,14}$/
  const codes: Record<Channel, string> = { email: '', phone: '' }
  let emailOk = false
  const gen = () =>
    (crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).toString().padStart(6, '0')

  const check = (channel: Channel, code: string) => {
    if (!/^\d{6}$/.test(code.trim())) throw new VerifyError('invalid_code')
    if (code.trim() !== codes[channel]) throw new VerifyError('wrong_code')
  }

  return {
    demo: true,
    async start(email) {
      if (!emailRe.test(email.trim())) throw new VerifyError('invalid_email')
      codes.email = gen()
      return { demoCode: codes.email }
    },
    async verifyEmail(code) {
      check('email', code)
      emailOk = true
    },
    async sendPhone(phone) {
      if (!emailOk) throw new VerifyError('email_not_verified')
      if (!phoneRe.test(phone.replace(/[\s()-]/g, ''))) throw new VerifyError('invalid_phone')
      codes.phone = gen()
      return { demoCode: codes.phone }
    },
    async verifyPhone(code) {
      check('phone', code)
        await submitResponse(survey, answers, language)
    },
    async resend(channel) {
      if (!codes[channel]) throw new VerifyError(channel === 'email' ? 'invalid_email' : 'invalid_phone')
      codes[channel] = gen()
      return { demoCode: codes[channel] }
    },
  }
}
