import { useMemo } from 'react'
import { useI18n } from '../i18n/I18nProvider'
import { detectLanguage, LANGUAGES, type LangCode } from '../i18n/languages'

/**
 * Full-page language chooser. Shown on a visitor's first visit and from the
 * header's language button. Choosing a language calls `onDone`.
 */
export default function LanguagePicker({ onDone }: { onDone?: (lang: LangCode) => void }) {
  const { t, lang, chosen, setLang } = useI18n()
  const suggested = useMemo(() => detectLanguage(), [])

  const choose = (code: LangCode) => {
    setLang(code)
    if (onDone) onDone(code)
    else window.scrollTo(0, 0) // first visit: start the home page at the top

  }

  return (
    <div className="animate-rise mx-auto max-w-xl px-5 pt-6 pb-4 text-center sm:px-8 sm:pt-10">
      <div className="mx-auto grid size-20 rotate-[-4deg] place-items-center rounded-[1.6rem] bg-red-700 shadow-[0_14px_32px_-12px_rgba(163,18,47,0.65)]">
        <svg viewBox="0 0 24 24" className="size-10 text-white" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" />
        </svg>
      </div>

      <h1 className="mt-7 font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t('lang.title')}</h1>
      <p className="mt-2 text-muted">{t('lang.body')}</p>

      <ul className="mt-8 grid grid-cols-1 gap-3 min-[420px]:grid-cols-2">
        {LANGUAGES.map((l) => {
          const current = chosen && l.code === lang
          const isSuggested = !chosen && l.code === suggested
          return (
            <li key={l.code}>
              <button
                type="button"
                onClick={() => choose(l.code)}
                aria-pressed={current}
                className={`group flex w-full items-center gap-3.5 rounded-2xl border bg-white px-4 py-4 text-start transition duration-150 hover:-translate-y-0.5 hover:border-blush-300 hover:shadow-[0_10px_24px_-16px_rgba(106,13,32,0.4)] active:translate-y-0 ${
                  current ? 'border-red-600 ring-4 ring-blush-100' : isSuggested ? 'border-blush-300' : 'border-line'
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`grid h-7 w-10 shrink-0 place-items-center rounded-md text-xs font-bold tracking-wide transition ${
                    current ? 'bg-red-600 text-white' : 'bg-blush-100 text-red-700 group-hover:bg-blush-200'
                  }`}
                >
                  {l.badge}
                </span>
                <span lang={l.code} className="flex-1 text-[16px] font-semibold text-ink">
                  <bdi>{l.name}</bdi>
                </span>
                {isSuggested && (
                  <span className="rounded-full bg-blush-50 px-2 py-0.5 text-[11px] font-medium text-red-700">{t('lang.suggested')}</span>
                )}
                {current && (
                  <svg viewBox="0 0 16 16" className="size-4 text-red-600" aria-hidden="true">
                    <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </li>
          )
        })}
      </ul>

      <p className="mt-7 text-sm text-muted">{t('lang.hint')}</p>
    </div>
  )
}

/** Compact header button showing the current language. */
export function LanguageButton({ onClick }: { onClick: () => void }) {
  const { t, lang } = useI18n()
  const info = LANGUAGES.find((l) => l.code === lang)!
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={t('lang.change')}
      title={t('lang.change')}
      className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3 py-1.5 text-sm font-medium text-ink transition hover:border-blush-300 hover:bg-blush-50"
    >
      <svg viewBox="0 0 24 24" className="size-4 text-red-600" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.6 2.6 3.8 5.6 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.6-3.8-9S9.4 5.6 12 3z" />
      </svg>
      <span lang={info.code} dir={info.dir} className="hidden max-w-32 truncate sm:inline">
        {info.name}
      </span>
      <span className="sm:hidden">{info.code.toUpperCase()}</span>
    </button>
  )
}
