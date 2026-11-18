import type { UiKey } from '../i18n/locales/en'
import type { AnswerValue, Question } from './types'

export const isRequired = (q: Question) => q.required !== false

export function isAnswered(value: AnswerValue | undefined): boolean {
  if (value === undefined || value === null) return false
  if (Array.isArray(value)) return value.length > 0
  if (typeof value === 'string') return value.trim().length > 0
  return true
}

export interface ValidationError {
  key: UiKey
  vars?: Record<string, number>
}

/** Returns a translatable error, or null when the answer is acceptable. */
export function validateAnswer(q: Question, value: AnswerValue | undefined): ValidationError | null {
  if (!isAnswered(value)) {
    if (!isRequired(q)) return null
    if (q.type === 'multiple') return { key: 'err.chooseMany' }
    if (q.type === 'single') return { key: 'err.chooseOne' }
    if (q.type === 'rating') return { key: 'err.rating' }
    return { key: 'err.text' }
  }
  if (q.type === 'multiple' && q.maxSelections && Array.isArray(value) && value.length > q.maxSelections) {
    return { key: 'err.max', vars: { n: q.maxSelections } }
  }
  if (typeof value === 'string' && q.maxLength && value.length > q.maxLength) {
    return { key: 'err.length', vars: { n: q.maxLength } }
  }
  return null
}
