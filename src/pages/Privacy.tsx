import { Link } from 'react-router-dom'
import { site } from '../config/site'
import { useI18n, type TKey } from '../i18n/I18nProvider'

export default function Privacy() {
  const { t } = useI18n()
  const contact = site.privacyContact || site.contact.email
  const brand = site.brandName
  const verifying = site.verification.enabled

  const sections: [TKey, TKey][] = [
    ['privacy.collectTitle', 'privacy.collectBody'],
    ['privacy.notCollectTitle', verifying ? 'verify.notCollectVerified' : 'privacy.notCollectBody'],
    ...(verifying ? ([['verify.privacyTitle', 'verify.privacyBody']] as [TKey, TKey][]) : []),
    ['privacy.whyTitle', 'privacy.whyBody'],
    ['privacy.useTitle', 'privacy.useBody'],
    ['privacy.langTitle', 'privacy.langBody'],
    ...(site.optionalFollowUp.enabled ? ([['privacy.optionalTitle', 'privacy.optionalBody']] as [TKey, TKey][]) : []),
  ]
  const [before, after = ''] = t('privacy.contactAt').split('{email}')

  return (
    <div className="mx-auto max-w-2xl px-5 pt-6 sm:px-8">
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">{t('privacy.title')}</h1>
      <p className="mt-2 text-muted">{t('privacy.short')}</p>

      <div className="card mt-8 space-y-6 p-6 text-[15px] leading-relaxed sm:p-8">
        {sections.map(([title, body]) => (
          <section key={title}>
            <h2 className="font-semibold">{t(title)}</h2>
            <p className="mt-1 text-muted">{t(body, { brand })}</p>
          </section>
        ))}
        <section>
          <h2 className="font-semibold">{t('privacy.questionsTitle')}</h2>
          <p className="mt-1 text-muted">
            {contact ? (
              <>
                {before}
                <a className="text-wine-700 underline underline-offset-2" dir="ltr" href={`mailto:${contact}`}>
                  {contact}
                </a>
                {after}
              </>
            ) : (
              t('privacy.contactFooter')
            )}
          </p>
        </section>
      </div>

      <Link to="/surveys" className="btn-primary mt-8">
        {t('home.cta')}
      </Link>
    </div>
  )
}
