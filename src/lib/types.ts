
export type QuestionType =
  | 'single' // pick exactly one (radio buttons)
  | 'multiple' // pick any number (checkboxes); optional maxSelections
  | 'rating' // stars or a 1–N number scale
  | 'text' // short text answer
  | 'longtext' // open-ended feedback

export interface Question {
  /** Stable key used in stored answers. Don't change it once responses exist. */
  id: string
  type: QuestionType
  prompt: string
  /** Optional helper line shown under the prompt. */
  help?: string
  /** Required unless set to false. Open-ended questions are usually optional. */
  required?: boolean
  /** For single / multiple. */
  options?: string[]
  /** For multiple: limit how many can be picked. */
  maxSelections?: number
  /** For rating: 'stars' (default) or 'number'. */
  ratingStyle?: 'stars' | 'number'
  /** For rating: top of the scale (default 5). */
  scale?: number
  /** For rating (number style): labels for the ends of the scale. */
  lowLabel?: string
  highLabel?: string
  /** For text / longtext. */
  placeholder?: string
  maxLength?: number
}

/**
 * Translated text for one question. Options are matched to the base options
 * by position, so answers are always stored in the base language and results
 * from every country can be compared side by side.
 */
export interface QuestionTranslation {
  prompt?: string
  help?: string
  options?: string[]
  placeholder?: string
  lowLabel?: string
  highLabel?: string
}

export interface SurveyTranslation {
  title?: string
  description?: string
  category?: string
  /** Keyed by question id. */
  questions?: Record<string, QuestionTranslation>
}

export interface Survey {
  /** URL-friendly unique id, e.g. "gift-preferences". */
  id: string
  title: string
  description: string
  category?: string
  estimatedMinutes: number
  active: boolean
  /** Marks sample content so it's never mistaken for a real survey. */
  isDemo?: boolean
  questions: Question[]
  /** Optional translations keyed by language code (e.g. "fr", "sw"). Missing text falls back to the base language. */
  translations?: Record<string, SurveyTranslation>
  updatedAt?: string
}

export type AnswerValue = string | string[] | number

export type Answers = Record<string, AnswerValue>

export interface SurveyResponse {
  /** Random anonymous id — not linked to any person or device. */
  id: string
  surveyId: string
  surveyTitle: string
  answers: Answers
  /** Language the visitor answered in, e.g. "fr". */
  language?: string
  submittedAt: string
  /** True for responses stored only in this browser (demo mode). */
  isDemo?: boolean
}
