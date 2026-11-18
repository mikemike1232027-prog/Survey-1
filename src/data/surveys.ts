import type { Survey } from '../lib/types'
import { LOCALES } from '../i18n/locales'

// ─────────────────────────────────────────────────────────────
//  Sample surveys (demonstration content).
//
//  To add or change a survey, edit this list — questions, options and order
//  are all just data. Set `isDemo: false` on surveys you want to run for real.
//  Once Supabase is connected you can manage surveys from /admin instead;
//  this file is then only used until the database has surveys of its own.
//
//  Translations of these sample surveys live in src/i18n/locales/<lang>.ts
//  (the `surveys` export) and are attached below.
// ─────────────────────────────────────────────────────────────

export const SAMPLE_SURVEYS: Survey[] = [
  {
    id: 'gift-preferences',
    title: 'Your Tinder dating app experience',
    description: 'Tell us about your experience using Tinder, including profiles, matches and conversations.',
    category: 'Dating Apps',
    estimatedMinutes: 2,
    active: true,
    isDemo: false,
    questions: [
      {
        id: 'products',
        type: 'multiple',
        prompt: 'Which Tinder features do you use most often?',
        help: 'Pick all that apply.',
        options: [
          'Swiping and discovering profiles',
          'Liking profiles',
          'Matching with other users',
          'Messaging and conversations',
          'Editing my profile',
          'Using search and discovery preferences',
          'Using profile verification features',
        ],
      },
      {
        id: 'recipient',
        type: 'single',
        prompt: 'What is your main reason for using Tinder?',
        options: ['Finding a long-term relationship', 'Meeting people for dating', 'Casual dating', 'Making new connections', 'Exploring the app', 'I don’t use Tinder regularly'],
      },
      {
        id: 'budget',
        type: 'single',
        prompt: 'Which Tinder subscription option best describes your experience?',
        options: ['I use the free version', 'I use Tinder Plus', 'I use Tinder Gold', 'I use Tinder Platinum', 'I have used a paid subscription before', 'I have never used a paid subscription'],
      },
      {
        id: 'priority',
        type: 'single',
        prompt: 'Which factor matters most to you when using Tinder?',
        options: ['Relevant matches', 'Genuine profiles', 'Ease of use', 'Privacy and safety', 'Affordable subscription options'],
      },
      {
        id: 'wishlist',
        type: 'text',
        prompt: 'Which features or improvements would you like Tinder to offer?',
        required: false,
        placeholder: 'e.g. better matching, improved profile verification…',
        maxLength: 200,
      },
      {
        id: 'improve',
        type: 'longtext',
        prompt: 'What would improve your overall Tinder experience?',
        required: false,
        placeholder: 'Share any feedback or suggestions about using Tinder.',
        maxLength: 1000,
      },
    ],
  },
]

// Attach the translations from each locale file.
for (const survey of SAMPLE_SURVEYS) {
  survey.translations = Object.fromEntries(
    Object.entries(LOCALES)
      .filter(([, locale]) => locale.surveys[survey.id])
      .map(([code, locale]) => [code, locale.surveys[survey.id]]),
  )
}