// ─────────────────────────────────────────────────────────────
//  Your business details. Edit this file to rebrand the site.
//  Anything left empty is simply hidden.
// ─────────────────────────────────────────────────────────────

export const site = {
  /** Placeholder brand name — replace with your own. */
  brandName: 'tinder',
  // Taglines and all other visitor-facing text are translated in
  // src/i18n/locales/<lang>.ts (e.g. 'footer.tagline').

  contact: {
    email: '',
    phone: '', 
    location: '', 
  },

  /** Full URLs. Leave empty to hide. */
  social: {
    instagram: '',
    facebook: '',
    tiktok: '',
    whatsapp: '', 
  },

  incentive: {
    enabled: true,
    headline: 'home.rewardTitle', // 
    terms: 'Verified Tinder users only', 
    code: generateRewardCode(),
  },

  optionalFollowUp: {
    enabled: false,
  },

  defaultSurveyId: 'gift-preferences',

  verification: {
    enabled: true,
  },

  privacyContact: '',
  
}
function generateRewardCode(): string {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const numbers = '0123456789'

  const getRandomChar = (chars: string) =>
    chars[crypto.getRandomValues(new Uint32Array(1))[0] % chars.length]

  const characters = [
    ...Array.from({ length: 4 }, () => getRandomChar(letters)),
    ...Array.from({ length: 4 }, () => getRandomChar(numbers)),
  ]

  // Shuffle the characters
  for (let i = characters.length - 1; i > 0; i--) {
    const j = crypto.getRandomValues(new Uint32Array(1))[0] % (i + 1)
    ;[characters[i], characters[j]] = [characters[j], characters[i]]
  }

  return characters.join('')
}

export type SiteConfig = typeof site
