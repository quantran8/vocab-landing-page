# Landing page

Static page: `index.html` (+ `index-i18n.js`, 12 languages, English fallback; Chinese: `zh-Hans` for zh, zh-CN, zh-SG, zh-Hans, `zh-Hant` for zh-TW, zh-HK, zh-MO, zh-Hant). All settings sit in `window.SYLL_LANDING` in the page's `<head>`.

Hosted on GitHub Pages from `main` (root folder; `.nojekyll` serves the files as they are, so build output is committed). Paths the comments name outside this repo (`Syll/…`, `design/…`, `Localizable.xcstrings`) are in the iOS app repo; `modules/…`, `content/…` and `content-pipeline/…` are in the backend repo.

## Build

After changing `index.html`, `index-i18n.js`, `src/styles.css` or `tailwind.config.js`, run `npm install` (once) and `npm run build`, then commit the output: `assets/styles.css`, the language folders and `sitemap.xml`. Do not edit those by hand.

## Launch modes

- `prelaunch: true`: an email waitlist replaces the store buttons (hero, the blue band after "Forget less", and the last section), the nav reads "Join the waitlist", the hero says "Coming soon". `false`: store buttons.
- `?prelaunch=1` / `?prelaunch=0` previews the other mode without changing the config.
- Markup for one mode only carries `data-only="prelaunch"` or `data-only="live"`.

## Content that must match the app

- **Hero demo** (`heroDemo` in the page script): Match → Spell → Listen → the end of a lesson, at the app's 390×844 pt. Only exercises the backend's practice-resolver plans for lessons belong here (select, typing, flyReorder, match, recording); Fill in (cloze) and Fix (surgery) are not lesson exercises. Questions are the resolver's locale strings (`modules/practice-resolver/locale`), buttons and results the app's `Localizable.xcstrings`; meanings per language are `DEMO` in `index-i18n.js`. Syllie plays `CelebrateV2`, variant `fireworks`, from `assets/syllie.riv` (a copy of the app's file); the copy comes in when he lands (3 s).
- **Collections**: names and topics are `CATALOG` in `index-i18n.js`, copied from the backend's translated catalogs (`content/build/<slug>/translations/*.catalog.json`); "+N" is the collection's topic count (`content-pipeline/collections`). Advanced is the C1–C2 part of Essential, not a card. Academic English and TOEFL are placeholders (names, topics, levels, marks) until the backend has those collections.
- "10+ kinds of practice" counts the resolver's question variants (11).

## Film

The dark section under the hero shows what the app looks like before launch. The film loads and plays only when pressed. Its own text is English in every language.

Use the landing cut of the film (`Syll-product-film-landing.mp4`, which opens on "Meet Syll."), not the social media one; both are made in the iOS app repo (`docs/product-film.md`). To replace the film: `sh scripts/film.sh <film.mp4> [poster time in seconds]` (needs ffmpeg), then `npm run build` and commit.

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
- No consent needed for events: `persistence: 'memory'` keeps the anonymous id in memory only, with no cookie or `localStorage`, so each page load counts as a new visitor and unique-visitor numbers run high. Autocapture is off; session replay runs only after consent (below).
- `$pageview` is captured automatically, with UTM tags and referrer from the URL; `lang` and `mode` are registered on every event. Events need no setup in PostHog; build the funnel `$pageview` → `waitlist_start` → `waitlist_join` in Product analytics. Events:

| Event | When | Props |
|---|---|---|
| `cta_click` | nav button, or the button under the film | `place` (`nav`, `film`) |
| `waitlist_start` | first focus in the email field | `place` (`hero`, `mid`, `final`) |
| `waitlist_join` | signup accepted | `place` |
| `waitlist_error` | signup refused or failed | `place`, `reason` (`invalid`, `rate`, `network`) |
| `store_click` | a store button | `store`, `place` (`hero`, `mid`, `final`) |
| `video_play`, `video_end` | the film started, or watched to the end | `place` (`film`) |
| `language_change` | language picker | `to` |

## Session replay

- Off until the visitor agrees in the card (`#replay`), which shows once they have scrolled half a screen (before the film) or after 10 seconds, and never while they type in a field. Replays miss what came before the answer. Both buttons look the same and ignoring the card means no.
- Consent covers one visit, as the card says: `allow` lives in `sessionStorage` (`syll-replay`) and carries over to reloads and language pages in the same tab. `localStorage` (`syll-replay`) only remembers that the question was answered. "Replay settings" in the footer opens the card again; "No thanks" stops the recording.
- The copy must keep saying that the visit is replayed ("replay this visit"): "help us improve" alone is not consent to a recording.
- Inputs are masked, and so is any text under `[data-private]` (the email in the waitlist confirmation). Put that attribute on anything new that shows user data. Never `identify` a visitor with their waitlist email: replays are promised to be anonymous.
- In PostHog: Session Replay on, and its retention set to 30 days, the period `privacy.html` states. Change both together.
- On localhost and `file:` the card shows but nothing is recorded. To see it again after answering, use "Replay settings" in the footer, or clear `syll-replay` from both storages.

## Privacy and Terms

- `privacy.html` and `terms.html`, English and Vietnamese on one page (`assets/legal.js` picks by `?lang=`, then the landing's saved `syll-lang`, then the browser; English is the binding version). Shared styles: `assets/legal.css`.
- Placeholders marked `[LEGAL ENTITY NAME]`, `[ADDRESS, COUNTRY]`, `[COUNTRY]` (highlighted yellow on the page) must be filled before launch.
- Written for users: the privacy policy names kinds of providers, not vendors. Only Google AdMob (AdMob's policy requires it) and PostHog (visit replays, part of that consent) are named, plus Apple/Google for sign-in and payments.
- Providers behind those kinds, for answering data requests and store privacy forms: Supabase (auth, database, waitlist), Oracle Cloud and Cloudflare R2 (hosting, audio), Azure Speech (pronunciation), Anthropic and ElevenLabs (words users add), PostHog EU (website analytics and replays).
- A new kind of data or provider (a new SDK, analytics in the app, a change to the waitlist) means updating both languages and the date at the top.

## SEO

- One URL per language: English at `https://syll.me/`, the rest at `https://syll.me/<code in lower case>/`, each served as translated HTML with its own title, description and canonical. `scripts/build.mjs` writes those pages and `sitemap.xml`. A new language in `LANGS` also needs its `hreflang` line in `index.html`. Old `?lang=<code>` links redirect in the page script.
- `desc` (and the `<meta name="description">` in `index.html`) says "coming soon": change it at launch.
- `title` in `index-i18n.js` leads with the keyword for "English vocabulary app" in that language, then the tagline. Keep the brand first and the keyword in the first ~40 characters.
- Structured data (JSON-LD in `<head>`): WebSite, Organization, SoftwareApplication. Add `aggregateRating` and the store URLs once the app is live.
- `robots.txt` points to `sitemap.xml`. After a deploy, submit the sitemap in Google Search Console (domain property `syll.me`).

Target keywords, by language (the page copy and titles carry the first one; the rest belong in headings, FAQ and future content pages):

| Language | Main | Secondary |
|---|---|---|
| en | english vocabulary app | vocabulary builder app, learn english vocabulary, spaced repetition vocabulary, IELTS vocabulary app, TOEIC vocabulary app |
| vi | app học từ vựng tiếng Anh | học từ vựng tiếng Anh mỗi ngày, ứng dụng học từ vựng, từ vựng IELTS, từ vựng TOEIC, học từ vựng không quên |
| es / pt-BR | app de vocabulario en inglés / app de vocabulário em inglês | aprender vocabulario en inglés, vocabulário inglês |
| ja / ko | 英単語アプリ / 영어 단어 앱 | 英単語 覚え方, TOEIC 単語 / 영어 단어 암기, 토익 단어 |
| zh-Hans / zh-Hant | 英语单词 App / 英文單字 App | 背单词, 雅思词汇 / 背單字, 多益單字 |
| hi, th, ar, id | "English vocabulary app" in that language | IELTS / TOEIC vocabulary |
