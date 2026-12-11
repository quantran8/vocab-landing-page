# Landing page

Static page: `index.html` (+ `index-i18n.js`, 12 languages, English fallback; Chinese: `zh-Hans` for zh, zh-CN, zh-SG, zh-Hans, `zh-Hant` for zh-TW, zh-HK, zh-MO, zh-Hant). All settings sit in `window.SYLL_LANDING` in the page's `<head>`.

Hosted on GitHub Pages from `main` (root folder, no build; `.nojekyll` serves the files as they are). Paths the comments name outside this repo (`Syll/…`, `design/…`, `Localizable.xcstrings`) are in the iOS app repo; `modules/…`, `content/…` and `content-pipeline/…` are in the backend repo.

## Launch modes

- `prelaunch: true`: an email waitlist replaces the store buttons (hero, the blue band after "Forget less", and the last section), the nav reads "Join the waitlist", the hero says "Coming soon". `false`: store buttons.
- `?prelaunch=1` / `?prelaunch=0` previews the other mode without changing the config.
- Markup for one mode only carries `data-only="prelaunch"` or `data-only="live"`.

## Content that must match the app

- **Hero demo** (`heroDemo` in the page script): Match → Spell → Listen → the end of a lesson, at the app's 390×844 pt. Only exercises the backend's practice-resolver plans for lessons belong here (select, typing, flyReorder, match, recording); Fill in (cloze) and Fix (surgery) are not lesson exercises. Questions are the resolver's locale strings (`modules/practice-resolver/locale`), buttons and results the app's `Localizable.xcstrings`; meanings per language are `DEMO` in `index-i18n.js`. Syllie plays `CelebrateV2`, variant `fireworks`, from `assets/syllie.riv` (a copy of the app's file); the copy comes in when he lands (3 s).
- **Collections**: names and topics are `CATALOG` in `index-i18n.js`, copied from the backend's translated catalogs (`content/build/<slug>/translations/*.catalog.json`); "+N" is the collection's topic count (`content-pipeline/collections`). IELTS and TOEIC are not in the pipeline yet: their topics are the seed's until they are.
- "10+ kinds of practice" counts the resolver's question variants (11).

## Waitlist

- The page calls the waitlist's own Supabase project directly, no backend: `POST <supabaseUrl>/rest/v1/rpc/join_waitlist` with the anon key (`waitlist` in `SYLL_LANDING`). The anon key is public by design; RLS keeps the table closed to it, so it can only call the function.
- Setup, once per project: run `supabase/waitlist.sql` in the SQL editor, then copy the Project URL and the anon (publishable) key from Project Settings → API into the config.
- Sends the email, the page language, first-touch UTM tags and the referring host. A hidden honeypot field (`website`) catches bots: the function returns success and saves nothing.
- `join_waitlist` checks the email (400 → `wl.invalid`), allows 5 new signups per IP per 10 minutes (429 → `wl.rate`; only a SHA-256 of the IP is stored) and answers the same for a new and a known email. The page remembers a signup in `localStorage` (`syll-waitlist`) and shows the confirmation, with "Use another email".
- Signups are in the `waitlist_signups` table; read or export them in the Supabase dashboard (Table Editor → Export to CSV). There is no confirmation email.

## UTM and attribution

- First touch: the first visit's `utm_source/medium/campaign/term/content` and external referrer host are kept 30 days (`localStorage` `syll-attr`); a later visit with other tags does not replace them.
- Live mode passes them to the stores: Google Play as the install `referrer`, the App Store as `ct` (campaign) when `stores.appleProviderToken` is set.
- Tag links as `?utm_source=facebook&utm_medium=paid_social&utm_campaign=prelaunch_vn`; keep values lowercase with `_`.

## Analytics (PostHog)

- PostHog is shared with the app, so landing and product data live in one place. `analytics.key` is the project API key (Project settings → Project API key; public by design, empty = nothing sent); `analytics.host` is the project's region, `https://us.i.posthog.com` or `https://eu.i.posthog.com`. Localhost and `file:` are not counted.
- No consent banner: `persistence: 'memory'` keeps the anonymous id in memory only, with no cookie or `localStorage`, so each page load counts as a new visitor and unique-visitor numbers run high. Autocapture and session recording are off; turning recording on needs a consent banner first.
- `$pageview` is captured automatically, with UTM tags and referrer from the URL; `lang` and `mode` are registered on every event. Events need no setup in PostHog; build the funnel `$pageview` → `waitlist_start` → `waitlist_join` in Product analytics. Events:

| Event | When | Props |
|---|---|---|
| `cta_click` | nav button | `place` |
| `waitlist_start` | first focus in the email field | `place` (`hero`, `mid`, `final`) |
| `waitlist_join` | signup accepted | `place` |
| `waitlist_error` | signup refused or failed | `place`, `reason` (`invalid`, `rate`, `network`) |
| `store_click` | a store button | `store`, `place` (`hero`, `mid`, `final`) |
| `language_change` | language picker | `to` |
