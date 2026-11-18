// ─────────────────────────────────────────────────────────────
//  Languages offered in the picker, in display order.
//  To add a language: add it here, create src/i18n/locales/<code>.ts
//  (copy en.ts), and register it in src/i18n/locales/index.ts.
// ─────────────────────────────────────────────────────────────

export const LANGUAGES = [
  { code: 'id', name: 'Bahasa Indonesia', english: 'Indonesian', badge: 'ID', dir: 'ltr' },
  { code: 'ms', name: 'Bahasa Malaysia', english: 'Malay', badge: 'MY', dir: 'ltr' },
  { code: 'en', name: 'English', english: 'English', badge: 'GB', dir: 'ltr' },
  { code: 'fr', name: 'Français', english: 'French', badge: 'FR', dir: 'ltr' },
  { code: 'es', name: 'Español', english: 'Spanish', badge: 'ES', dir: 'ltr' },
  { code: 'pt', name: 'Português', english: 'Portuguese', badge: 'BR', dir: 'ltr' },
  { code: 'ar', name: 'العربية', english: 'Arabic', badge: 'SA', dir: 'rtl' },
  { code: 'sw', name: 'Kiswahili', english: 'Swahili', badge: 'KE', dir: 'ltr' },
  { code: 'ha', name: 'Hausa', english: 'Hausa', badge: 'NG', dir: 'ltr' },
  { code: 'yo', name: 'Yorùbá', english: 'Yoruba', badge: 'NG', dir: 'ltr' },
] as const

export type LangCode = (typeof LANGUAGES)[number]['code']

/** Survey questions are written in this language; translations sit on top. */
export const BASE_LANG: LangCode = 'en'

export const isLangCode = (v: unknown): v is LangCode => LANGUAGES.some((l) => l.code === v)

export const langInfo = (code: string) => LANGUAGES.find((l) => l.code === code) ?? LANGUAGES[2]

/** Best match for the visitor's browser languages, used to suggest a choice. */
export function detectLanguage(): LangCode | null {
  const prefs = typeof navigator !== 'undefined' ? (navigator.languages ?? [navigator.language]) : []
  for (const p of prefs) {
    const base = p?.toLowerCase().split('-')[0]
    if (base === 'in') return 'id' // legacy Indonesian code
    if (isLangCode(base)) return base
  }
  return null
}
