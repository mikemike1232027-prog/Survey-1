# Petal & Promise — Valentine's Customer Surveys

A small, anonymous customer-research site for a Valentine's gifts business.
Visitors pick a short survey, answer one question per screen, and submit — no
sign-up, no email, no phone number.

Built with React + TypeScript, Vite, Tailwind CSS v4, React Router and (optionally) Supabase.

---

## Quick start

```bash
npm install
npm run dev        # http://localhost:5173
```

With no Supabase keys the site runs in **demo mode** (a dark banner says so):
answers are saved in *that visitor's browser only*. That is fine for trying the
site, but it is **not** a database — you can't see other people's answers.
Connect Supabase before sharing the link with customers.

| Command               | What it does                                         |
| --------------------- | ---------------------------------------------------- |
| `npm run dev`         | Local dev server                                     |
| `npm run build`       | Type-check and build to `dist/`                      |
| `npm run preview`     | Serve the production build locally                   |
| `npm run build:single`| One self-contained `dist-single/index.html` (demo preview) |

---

## Make it yours

| What                         | Where                       |
| ---------------------------- | --------------------------- |
| Brand name, contact, social links          | `src/config/site.ts` |
| Genuine incentive (off by default)         | `site.incentive` in `src/config/site.ts` |
| Optional follow-up email sign-up (off)     | `site.optionalFollowUp` in `src/config/site.ts` |
| Sample surveys & questions                 | `src/data/surveys.ts` |
| Colours & fonts                            | `@theme` block in `src/index.css` |
| Homepage copy                              | `src/pages/Home.tsx` |
| Privacy notice                             | `src/pages/Privacy.tsx` |

### Languages

Visitors choose a language on their first visit (their browser language is
highlighted as "Suggested") and can switch any time with the globe button in
the header — even mid-survey, without losing answers. The choice is remembered
in their browser. Arabic switches the whole layout to right-to-left.

Included: Bahasa Indonesia, Bahasa Malaysia, English, Français, Español,
Português (Brazil), العربية, Kiswahili, Hausa, Yorùbá.

**How results stay comparable:** every answer is saved using the *English*
option text, plus a `language` field (e.g. `fr`). So "Famille", "Familia" and
"Family" all count as **Family** in admin and in the CSV. Free-text answers are
kept in whatever language the visitor typed. In admin you can filter responses
by language (useful per branch/country) and the CSV has a `language` column.

| What                              | Where |
| --------------------------------- | ----- |
| Button labels, page text, privacy | `src/i18n/locales/<code>.ts` (`ui`) |
| Sample-survey translations        | `src/i18n/locales/<code>.ts` (`surveys`) |
| Language list & order             | `src/i18n/languages.ts` |
| Translations for surveys you create | `/admin` → Edit survey → **Translations** |

Blank translations fall back to English. To **add a language**: add it to
`src/i18n/languages.ts`, copy `src/i18n/locales/en.ts` to `<code>.ts` and
translate it (TypeScript flags any missing text), then register it in
`src/i18n/locales/index.ts`.

> ⚠️ The translations are first drafts. Have a native speaker at each branch
> review them before launch — especially Hausa and Yorùbá. Prices in the sample
> questions are in KES; for other countries, create a survey per region with
> local price ranges.

If you ran `supabase/schema.sql` before languages were added, run it again —
it adds the `translations` and `language` columns without touching your data.

### Editing surveys

Surveys are plain data. Each question has an `id` (the key answers are stored
under — don't rename it once you have responses), a `type` and a `prompt`:

| `type`     | Renders as                    | Extra fields                                   |
| ---------- | ----------------------------- | ---------------------------------------------- |
| `single`   | Radio buttons                 | `options`                                      |
| `multiple` | Checkboxes                    | `options`, `maxSelections`                     |
| `rating`   | Stars or 1–N buttons          | `ratingStyle: 'stars' \| 'number'`, `scale`, `lowLabel`, `highLabel` |
| `text`     | Short text box                | `placeholder`, `maxLength`                     |
| `longtext` | Open-ended feedback box       | `placeholder`, `maxLength`                     |

Questions are required unless `required: false`. Reorder questions by moving
them in the array. The three sample surveys are marked `isDemo: true` and show
a "Sample" tag — set it to `false` (or replace them) when you go live.

Once Supabase is connected you can do all of this from **/admin** instead.

---

## Connect Supabase (recommended for real use)

1. Create a free project at [supabase.com](https://supabase.com).
2. **SQL Editor → New query**, paste `supabase/schema.sql`, run it.
3. **Authentication → Providers → Email**: keep Email enabled and
   **turn off "Allow new users to sign up"** so nobody else can create accounts.
4. **Authentication → Users → Add user**: create your own admin login (email + password).
5. Make that user an admin (SQL Editor):
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@yourshop.co.ke';
   ```
6. **Project Settings → API**: copy the Project URL and the `anon` public key into
   `.env.local` (copy `.env.example`):
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   ```
7. Restart `npm run dev`. The demo banner disappears; `/admin` now asks you to sign in.

### How the data is protected

Security lives in the database (Row Level Security), not in hidden pages:

- Anyone can **read active surveys** and **insert a response**. That's all.
- Only users listed in `admins` can read, export or delete responses, or create/edit surveys.
- Nobody — including admins — can edit a submitted response.
- The server sets each response's random ID and timestamp. No names, emails,
  phones or IP addresses are stored with answers.
- Optional follow-up emails (if you enable them) go in a separate table that
  isn't linked to answers.
- The browser only ever has the public `anon` key. **Never** put the
  `service_role` key in `.env` or any frontend code.

A hidden "honeypot" field quietly drops most bot submissions. If you get spam,
add Supabase's CAPTCHA support (Cloudflare Turnstile) or an Edge Function rate limit.

### The admin area (`/admin`)

- List surveys with response counts; activate/deactivate; delete.
- Create and edit surveys with a form (questions, options, order, types, required).
- View a per-question summary of responses (option counts, average rating, written answers).
- **Export CSV** of all responses for a survey (opens in Excel/Google Sheets).

Until you save your first survey in admin, the site shows the surveys from
`src/data/surveys.ts`. Your first save (or "Import them now") copies them into
the database, which is the source from then on.

---

## Email + phone verification (optional)

You can require visitors to verify **an email and a phone number** (each with a
one-time code) before their survey is submitted. It's **off by default**.

> ⚠️ **This makes responses no longer anonymous.** When it's on, the site
> automatically drops the "Anonymous / No sign-up" wording and the privacy
> notice explains what's collected and why. Only turn it on if you genuinely
> need verified contact details, and make sure you have a lawful basis to
> contact people (e.g. the consent checkbox in the modal, plus your local data
> rules such as Kenya's Data Protection Act).

### How it stays safe

- Codes are **created, hashed and checked only on the server** (the
  `survey-verify` Edge Function). The browser never sees a code it wasn't sent,
  never sees a hash, and never holds a provider secret.
- Codes are **6 digits, single-use, short-lived (10 min), rate-limited**
  (per destination, per IP, and a resend cool-down) and locked after 5 wrong
  tries.
- The **response is written by the server** only after both codes pass — so the
  survey can't be marked submitted without verification.
- Messages clearly say they're from **your business** (`BUSINESS_NAME`) and
  never ask for a password or a code from any other app.

### Turn it on

1. Connect Supabase (section above) and run **`supabase/verification.sql`** in
   the SQL Editor (adds the locked-down `otp_challenges` /
   `verification_sessions` tables and the contact columns on `responses`).
2. Install the Supabase CLI and deploy the function:
   ```bash
   supabase functions deploy survey-verify
   ```
3. Set the backend secrets (these stay on the server — never in the frontend):
   ```bash
   supabase secrets set \
     OTP_PEPPER="$(openssl rand -hex 32)" \
     BUSINESS_NAME="Your Shop" \
     ALLOWED_ORIGIN="https://surveys.yourshop.co.ke" \
     EMAIL_PROVIDER=resend RESEND_API_KEY=re_... OTP_EMAIL_FROM="Your Shop <verify@yourshop.co.ke>" \
     SMS_PROVIDER=twilio TWILIO_ACCOUNT_SID=AC... TWILIO_AUTH_TOKEN=... TWILIO_FROM="+1..."
   ```
4. In `src/config/site.ts` set `verification.enabled = true`, then rebuild/redeploy.
5. **(Recommended)** In `supabase/verification.sql`, uncomment
   `revoke insert on public.responses from anon;` so responses can ONLY be
   written through the verified function — no direct browser inserts.

### Choosing providers

Pick one email and one SMS provider with the `EMAIL_PROVIDER` / `SMS_PROVIDER`
secrets. Built in:

| Kind  | Value             | Needs |
| ----- | ----------------- | ----- |
| Email | `resend`          | `RESEND_API_KEY`, `OTP_EMAIL_FROM` (verify your domain in Resend) |
| Email | `sendgrid`        | `SENDGRID_API_KEY`, `OTP_EMAIL_FROM` (a verified sender) |
| SMS   | `twilio`          | `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` |
| SMS   | `africastalking`  | `AT_API_KEY`, `AT_USERNAME`, `AT_SENDER_ID` (popular in Kenya/East Africa) |
| Both  | `log`             | nothing — prints the code to the function logs, for a first test |

To add another provider, add a branch in
`supabase/functions/_shared/providers.ts`. Tunables (`OTP_TTL_MINUTES`,
`OTP_MAX_ATTEMPTS`, `OTP_RESEND_SECONDS`, `OTP_MAX_PER_HOUR`,
`OTP_MAX_IP_PER_HOUR`) are listed in `.env.example`.

### Previewing without a backend

With no Supabase configured (demo mode), the modal runs a **simulation**: it
shows the code on screen, clearly labelled as a demo, and sends no real
messages. Good for seeing the flow; it stores nothing centrally.

### Modal wording

All modal text is in `src/i18n/locales/<lang>.ts` under the `verify` keys
(translated for every language; English is the fallback). The "why we ask",
consent line, and sender line live there.

---

## Deploy

**Vercel** (simplest): push to GitHub → import the repo at vercel.com →
add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as environment
variables → Deploy. `vercel.json` already handles page refreshes on deep links.

**Netlify**: build command `npm run build`, publish directory `dist`, same two
environment variables. `public/_redirects` handles deep links.

After deploying, add your site URL in Supabase → **Authentication → URL Configuration**.

---

## Project structure

```
src/
  config/site.ts         business details, incentive & follow-up switches
  i18n/                  languages, translations (locales/), language picker logic
  data/surveys.ts        sample surveys (plain data)
  lib/
    types.ts             data model
    api.ts               data layer (Supabase or demo localStorage)
    supabase.ts          client (anon key only)
    validation.ts        answer validation
    csv.ts               CSV export (formula-injection safe)
    verify.ts            client side of the verify-before-submit flow (+ demo sim)
  components/            Layout, Logo, QuestionField, SurveyRunner, VerifyModal, Status
  pages/                 Home, SurveyList, TakeSurvey, ThankYou, Privacy, NotFound
  admin/                 Admin (sign-in gate), Dashboard, SurveyEditor
supabase/
  schema.sql             core tables, RLS policies, admin role
  verification.sql       OTP tables (locked to server), response contact columns
  functions/survey-verify/   Edge Function: send/verify email + phone, server-side submit
  functions/_shared/     CORS helper + pluggable email/SMS providers
```

## Notes

- Prices in the sample questions are in KES — change them in `src/data/surveys.ts`.
- `/admin` isn't linked from the public site; bookmark it.
- The thank-you page never shows rewards or earnings unless you enable a real
  incentive with written terms in `site.incentive`.
"# Survey" 
