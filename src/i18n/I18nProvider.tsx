import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { BASE_LANG, isLangCode, langInfo, type LangCode } from './languages'
import { LOCALES } from './locales'
import { verify as EN_VERIFY, type UiKey, type VerifyKey } from './locales/en'

const STORAGE_KEY = 'pp_lang'

type Vars = Record<string, string | number>
/** Any translatable key: core UI or the verification modal. */
export type TKey = UiKey | VerifyKey

interface I18n {
  lang: LangCode
  /** False until the visitor has picked a language (first visit). */
  chosen: boolean
  setLang: (lang: LangCode) => void
  t: (key: TKey, vars?: Vars) => string
  dir: 'ltr' | 'rtl'
}

const Ctx = createContext<I18n | null>(null)

function readStored(): LangCode | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY)
    return isLangCode(v) ? v : null
  } catch {
    return null
  }
}

export function format(template: string, vars?: Vars) {
  return vars ? template.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : template
}

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [stored, setStored] = useState<LangCode | null>(() => readStored())
  const lang = stored ?? BASE_LANG
  const { pathname } = useLocation()

  const setLang = useCallback((next: LangCode) => {
    setStored(next)
    try {
      localStorage.setItem(STORAGE_KEY, next)
    } catch {
      /* private mode: choice lasts for this visit only */
    }
  }, [])

  const t = useCallback(
    (key: TKey, vars?: Vars) => {
      const L = LOCALES[lang]
      // Look in this language's core UI, then its verification strings, then
      // fall back to English for anything not translated.
      const s =
        (L.ui as Record<string, string>)[key] ??
        L.verify?.[key as VerifyKey] ??
        (LOCALES.en.ui as Record<string, string>)[key] ??
        EN_VERIFY[key as VerifyKey] ??
        key
      return format(s, vars)
    },
    [lang],
  )

  const dir = langInfo(lang).dir

  // The admin area is always English, left-to-right.
  useEffect(() => {
    const admin = pathname.startsWith('/admin')
    document.documentElement.lang = admin ? 'en' : lang
    document.documentElement.dir = admin ? 'ltr' : dir
  }, [lang, dir, pathname])

  const value = useMemo(() => ({ lang, chosen: stored !== null, setLang, t, dir }), [lang, stored, setLang, t, dir])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useI18n() {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useI18n must be used inside I18nProvider')
  return ctx
}
