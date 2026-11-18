import type { Question, Survey } from '../lib/types'
import { BASE_LANG } from './languages'

export interface LocalizedQuestion extends Question {
  /** Labels to show, in the same order as `options`. Stored answers always use `options`. */
  optionLabels?: string[]
}

export interface LocalizedSurvey extends Omit<Survey, 'questions'> {
  questions: LocalizedQuestion[]
}

/**
 * Returns the survey with text in the visitor's language, falling back to the
 * base language for anything not translated. Option *values* never change, so
 * answers from every language land in the same columns.
 */
export function localizeSurvey(survey: Survey, lang: string): LocalizedSurvey {
  const tr = lang === BASE_LANG ? undefined : survey.translations?.[lang]
  const pick = (v: string | undefined, fallback: string | undefined) => (v && v.trim() ? v : fallback)

  return {
    ...survey,
    title: pick(tr?.title, survey.title)!,
    description: pick(tr?.description, survey.description)!,
    category: pick(tr?.category, survey.category),
    questions: survey.questions.map((q) => {
      const qt = tr?.questions?.[q.id]
      return {
        ...q,
        prompt: pick(qt?.prompt, q.prompt)!,
        help: pick(qt?.help, q.help),
        placeholder: pick(qt?.placeholder, q.placeholder),
        lowLabel: pick(qt?.lowLabel, q.lowLabel),
        highLabel: pick(qt?.highLabel, q.highLabel),
        optionLabels: q.options?.map((o, i) => pick(qt?.options?.[i], o)!),
      }
    }),
  }
}
