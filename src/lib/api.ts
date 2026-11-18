import { SAMPLE_SURVEYS } from '../data/surveys'
import { supabase } from './supabase'
import type { Answers, Survey, SurveyResponse } from './types'


const LS_RESPONSES = 'pp_demo_responses'
const LS_SURVEYS = 'pp_demo_surveys'

function lsGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}
function lsSet(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
  }
}

function newId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`
}

// ── Row mapping ──────────────────────────────────────────────
interface SurveyRow {
  id: string
  title: string
  description: string
  category: string | null
  estimated_minutes: number
  active: boolean
  is_demo: boolean
  questions: Survey['questions']
  translations?: Survey['translations'] | null
  updated_at?: string
}
const fromRow = (r: SurveyRow): Survey => ({
  id: r.id,
  title: r.title,
  description: r.description,
  category: r.category ?? undefined,
  estimatedMinutes: r.estimated_minutes,
  active: r.active,
  isDemo: r.is_demo,
  questions: r.questions ?? [],
  translations: r.translations ?? {},
  updatedAt: r.updated_at,
})
const toRow = (s: Survey): SurveyRow => ({
  id: s.id,
  title: s.title,
  description: s.description,
  category: s.category || null,
  estimated_minutes: s.estimatedMinutes,
  active: s.active,
  is_demo: !!s.isDemo,
  questions: s.questions,
  translations: s.translations ?? {},
})

export async function listSurveys(opts: { includeInactive?: boolean } = {}): Promise<Survey[]> {
  let surveys: Survey[]
  if (supabase) {
    let q = supabase.from('surveys').select('*').order('created_at', { ascending: true })
    if (!opts.includeInactive) q = q.eq('active', true)
    const { data, error } = await q
    if (error) throw new Error(error.message)
    surveys = data && data.length ? (data as SurveyRow[]).map(fromRow) : SAMPLE_SURVEYS
  } else {
    surveys = lsGet<Survey[] | null>(LS_SURVEYS, null) ?? SAMPLE_SURVEYS
  }
  return opts.includeInactive ? surveys : surveys.filter((s) => s.active)
}

export async function getSurvey(id: string): Promise<Survey | null> {
  const all = await listSurveys()
  return all.find((s) => s.id === id) ?? null
}


export async function submitResponse(survey: Survey, answers: Answers, language: string): Promise<void> {
  if (supabase) {
    // Insert without reading back: visitors have insert-only permission.
    const { error } = await supabase.from('responses').insert({
      survey_id: survey.id,
      survey_title: survey.title,
      answers,
      language,
    })
    if (error) throw new Error(error.message)
    return
  }
  const list = lsGet<SurveyResponse[]>(LS_RESPONSES, [])
  list.push({
    id: newId(),
    surveyId: survey.id,
    surveyTitle: survey.title,
    answers,
    language,
    submittedAt: new Date().toISOString(),
    isDemo: true,
  })
  lsSet(LS_RESPONSES, list)
}

/** Optional, consented follow-up contact. Stored apart from survey answers. */
export async function submitFollowUp(email: string): Promise<void> {
  if (supabase) {
    const { error } = await supabase.from('contact_optins').insert({ email, consent: true })
    if (error) throw new Error(error.message)
    return
  }
  // Demo mode: nothing is stored.
}

// ── Admin (requires sign-in + admin role when Supabase is used) ──

export async function adminListResponses(surveyId?: string): Promise<SurveyResponse[]> {
  if (supabase) {
    let q = supabase.from('responses').select('*').order('submitted_at', { ascending: false }).limit(5000)
    if (surveyId) q = q.eq('survey_id', surveyId)
    const { data, error } = await q
    if (error) throw new Error(error.message)
    return (data ?? []).map((r) => ({
      id: r.id,
      surveyId: r.survey_id,
      surveyTitle: r.survey_title,
      answers: r.answers,
      language: r.language ?? undefined,
      submittedAt: r.submitted_at,
    }))
  }
  const list = lsGet<SurveyResponse[]>(LS_RESPONSES, [])
  return list.filter((r) => !surveyId || r.surveyId === surveyId).reverse()
}

export async function adminCountResponses(): Promise<Record<string, number>> {
  const all = await adminListResponses()
  return all.reduce<Record<string, number>>((acc, r) => {
    acc[r.surveyId] = (acc[r.surveyId] ?? 0) + 1
    return acc
  }, {})
}

/** True when the surveys list is still coming from the sample file. */
export async function adminUsingSampleFile(): Promise<boolean> {
  if (supabase) {
    const { count, error } = await supabase.from('surveys').select('id', { count: 'exact', head: true })
    if (error) throw new Error(error.message)
    return !count
  }
  return lsGet<Survey[] | null>(LS_SURVEYS, null) === null
}

export async function adminSaveSurvey(survey: Survey): Promise<void> {
  if (supabase) {
    // First save from the sample file: copy all sample surveys so none disappear.
    if (await adminUsingSampleFile()) {
      const seed = SAMPLE_SURVEYS.filter((s) => s.id !== survey.id).map(toRow)
      if (seed.length) {
        const { error } = await supabase.from('surveys').upsert(seed)
        if (error) throw new Error(error.message)
      }
    }
    const { error } = await supabase.from('surveys').upsert(toRow(survey))
    if (error) throw new Error(error.message)
    return
  }
  const list = [...(await listSurveys({ includeInactive: true }))]
  const i = list.findIndex((s) => s.id === survey.id)
  if (i >= 0) list[i] = survey
  else list.push(survey)
  lsSet(LS_SURVEYS, list)
}

export async function adminDeleteSurvey(id: string): Promise<void> {
  if (supabase) {
    if (await adminUsingSampleFile()) {
      const seed = SAMPLE_SURVEYS.filter((s) => s.id !== id).map(toRow)
      if (seed.length) {
        const { error } = await supabase.from('surveys').upsert(seed)
        if (error) throw new Error(error.message)
      }
      return
    }
    const { error } = await supabase.from('surveys').delete().eq('id', id)
    if (error) throw new Error(error.message)
    return
  }
  const list = (await listSurveys({ includeInactive: true })).filter((s) => s.id !== id)
  lsSet(LS_SURVEYS, list)
}

export async function adminImportSamples(): Promise<void> {
  if (!supabase) return
  const { error } = await supabase.from('surveys').upsert(SAMPLE_SURVEYS.map(toRow))
  if (error) throw new Error(error.message)
}

/** Demo mode only: forget local edits and responses. */
export function demoReset() {
  try {
    localStorage.removeItem(LS_SURVEYS)
    localStorage.removeItem(LS_RESPONSES)
  } catch {
    /* ignore */
  }
}
