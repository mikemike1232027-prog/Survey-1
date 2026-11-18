import type { SurveyTranslation } from '../../lib/types'
import type { LangCode } from '../languages'

import * as en from './en'
import * as id from './id'
import * as ms from './ms'
import * as fr from './fr'
import * as es from './es'
import * as pt from './pt'
import * as ar from './ar'
import * as sw from './sw'
import * as ha from './ha'
import * as yo from './yo'

import type { UiStrings, VerifyStrings } from './en'

interface Locale {
  ui: UiStrings
  verify?: VerifyStrings
  surveys: Record<string, SurveyTranslation>
}

export const LOCALES: Record<LangCode, Locale> = {
  en,
  id,
  ms,
  fr,
  es,
  pt,
  ar,
  sw,
  ha,
  yo,
}