import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { site } from '../config/site'
import { useI18n } from '../i18n/I18nProvider'
import { LOCALES } from '../i18n/locales'
import type { UiKey } from '../i18n/locales/en'
import LanguagePicker, { LanguageButton } from './LanguagePicker'
import Logo from './Logo'

export default function Layout() {
  const { pathname } = useLocation()

  // Language picker overlay
  const [pickerOpen, setPickerOpen] = useState(false)

  // Header visibility
  const [showHeader, setShowHeader] = useState(true)

  const { t, chosen } = useI18n()

  const isAdmin = pathname.startsWith('/admin')
  const inSurvey = /^\/surveys\/[^/]+$/.test(pathname)
  const onLanguagePage = pathname === '/language'

  // First visit: ask for a language before anything else (admin excluded).
  const needsLanguage = !chosen && !isAdmin

  // Show header when scrolling up and hide when scrolling down.
  useEffect(() => {
    let lastScrollY = window.scrollY

    const handleScroll = () => {
      const currentScrollY = window.scrollY
      const difference = currentScrollY - lastScrollY

      // Always show header near the top.
      if (currentScrollY < 80) {
        setShowHeader(true)
      } else if (difference > 5) {
        // Scrolling down
        setShowHeader(false)
      } else if (difference < -5) {
        // Scrolling up
        setShowHeader(true)
      }

      lastScrollY = currentScrollY
    }

    window.addEventListener('scroll', handleScroll, { passive: true })

    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <div className="flex min-h-dvh flex-col">

      {/* Sticky navigation header */}
      <div
        className={`fixed inset-x-0 top-0 z-20 bg-paper transition-transform duration-300 ease-in-out ${
          showHeader ? 'translate-y-0' : '-translate-y-full'
        }`}
      >
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-5 sm:px-8">

          <Link
            to="/"
            aria-label={`${site.brandName} home`}
            className="min-w-0 transition hover:opacity-80"
          >
            <Logo />
          </Link>

          {!needsLanguage && !isAdmin && (
            <nav className="flex shrink-0 items-center gap-1.5 text-sm">

              {!inSurvey && !onLanguagePage && (
                <NavLink
                  to="/surveys"
                  className={({ isActive }) =>
                    `rounded-full px-3 py-2 font-medium transition sm:px-4 ${
                      isActive
                        ? 'bg-blush-100 text-wine-700'
                        : 'text-muted hover:text-ink'
                    }`
                  }
                >
                  {t('nav.surveys')}
                </NavLink>
              )}

              {!onLanguagePage && (
                <LanguageButton
                  onClick={() => setPickerOpen(true)}
                />
              )}

            </nav>
          )}

        </header>
      </div>

      {/* Space reserved for the fixed header */}
      <div className="h-[76px] shrink-0" />

      {/* Main content */}
      <main className="flex-1">
        {needsLanguage ? <LanguagePicker /> : <Outlet />}
      </main>

      {/* Footer */}
      {!needsLanguage && <Footer english={isAdmin} />}

      {/* Language picker dialog */}
      {pickerOpen && (
        <LanguageDialog onClose={() => setPickerOpen(false)} />
      )}

    </div>
  )
}

/**
 * Language selection dialog
 */
function LanguageDialog({ onClose }: { onClose: () => void }) {
  const { t } = useI18n()

  useEffect(() => {
    const onKey = (e: KeyboardEvent) =>
      e.key === 'Escape' && onClose()

    document.addEventListener('keydown', onKey)

    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = prev
    }
  }, [onClose])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t('lang.title')}
      className="fixed inset-0 z-50 overflow-y-auto bg-ink/40 px-3 py-6 backdrop-blur-sm sm:py-12"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="relative mx-auto max-w-2xl rounded-3xl bg-paper pb-4 shadow-2xl">

        <button
          type="button"
          onClick={onClose}
          aria-label={t('common.close')}
          className="absolute end-3 top-3 grid size-9 place-items-center rounded-full text-muted transition hover:bg-blush-50 hover:text-wine-700"
        >
          ✕
        </button>

        <LanguagePicker onDone={onClose} />

      </div>
    </div>
  )
}

/**
 * Footer
 */
function Footer({ english }: { english: boolean }) {
  const { t: tr } = useI18n()

  // The admin area stays in English.
  const t = (key: UiKey) =>
    english ? LOCALES.en.ui[key] : tr(key)

  const { email, phone, location } = site.contact

  const socials = Object.entries(site.social).filter(
    ([, url]) => url
  )

  const year = new Date().getFullYear()

  return (
    <footer className="mt-20 border-t border-line">

      <div className="mx-auto flex max-w-5xl flex-col gap-6 px-5 py-10 text-sm text-muted sm:flex-row sm:items-start sm:justify-between sm:px-8">

        <div className="space-y-2">
          <Logo small />
          <p className="max-w-xs">
            {t('footer.tagline')}
          </p>
        </div>

        <div className="flex flex-col gap-1.5 sm:items-end">

          {email && (
            <a
              className="hover:text-wine-700"
              href={`mailto:${email}`}
            >
              {email}
            </a>
          )}

          {phone && (
            <a
              className="hover:text-wine-700"
              dir="ltr"
              href={`tel:${phone.replace(/\s/g, '')}`}
            >
              {phone}
            </a>
          )}

          {location && <span>{location}</span>}

          {socials.length > 0 && (
            <div className="flex gap-4 pt-1">
              {socials.map(([name, url]) => (
                <a
                  key={name}
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="capitalize hover:text-wine-700"
                >
                  {name}
                </a>
              ))}
            </div>
          )}

          <Link
            to="/privacy"
            className="hover:text-wine-700"
          >
            {t('footer.privacy')}
          </Link>

        </div>
      </div>

      <p className="px-5 pb-8 text-center text-xs text-muted/80">
        © {year} {site.brandName}. {t('footer.independent')}
      </p>

    </footer>
  )
}