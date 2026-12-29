# LinguaPro

An English course for Georgian speakers: lessons by CEFR level, listening with real recordings, an AI conversation tutor, writing feedback, spaced repetition and an admin panel. The interface and every explanation are in Georgian. "LinguaPro" is a working name; change it in `src/components/logo.tsx`, `src/app/layout.tsx` and the few places `grep -rn LinguaPro src` finds.

## What is inside

| Area | State |
| --- | --- |
| A1 to C2 | 60 units, 300 lessons, 60 unit exams and 6 level exams, ready to use. B2 and above need the premium plan |
| Library | 22 grammar topics, 35 recordings (conversations in both accents), 52 reading texts and 10 writing tasks across all levels, 1090 dictionary words and phrases |
| Placement test | Up to 15 questions after sign-up or from the profile; it gets harder while the answers are right and suggests a starting level |
| Goals | Exam, work, travel or personal; the practice page suggests matching word topics and texts |
| Learning loop | Winding path, full-screen lessons, missed questions come back, 5 hearts (a word met for the first time never costs one; one returns every 30 minutes or after practice), streaks (one missed day a week is forgiven), weekly table |
| Films | 21 short scenes with English and Georgian subtitles, cut from four openly licensed films and two public domain classics. More can be added in the admin panel with a video link and subtitles |
| Reading rules | 21 topics: which letters are read which way and when, from the alphabet to dates, with examples in both accents and a listening game. Edited in `content/reading-rules.ts`, not in the admin panel |
| Tap to translate | Every word of the texts, transcripts and scenes shows its Georgian meaning and the translated sentence |
| Audio | 3897 recordings in American and British voices, made with an open speech model (synthetic voices, not actors) |
| National exam | One practice paper for the unified national exam in English: seven tasks, 70 points, checked with explanations, one by one or as a mock exam of 2 hours 30 minutes. The essay is not scored; 6 topics come with a plan, a sample and a self-check list (`content/essays.ts`). A calendar plans the weeks until the date the learner enters (`src/lib/exam-plan.ts`). The structure follows the 2022-23 official collection, the texts are original. Edited in `content/exam.ts` |
| Installable | The site installs on a phone or computer as an app (`src/app/manifest.ts`). Without internet it shows a short page; lessons still need a connection |
| Reminder | The learner picks a time and days and adds the reminder to their own calendar (Google link or `.ics` file). No push service and no reminder emails |
| Weekly review | `/progress/week`: lessons, new words and practice of any week, next to the open mistakes, due words and weakest skill to repeat |
| Friends | A learner shares a private link; whoever opens it and agrees becomes a friend. Two friends see each other's name, level and weekly XP and share one weekly goal. No search, no messages |
| Certificates | Passing a level exam gives a page to print or save as PDF, reached from the result and the progress page. It says that it is the site's own exam, not an official certificate |
| Open pages | Grammar topics can be read without an account (`src/app/(open)`), with titles for search results, `/sitemap.xml` and `/robots.txt`. Exercises need an account, premium topics show only a summary |
| Hard sounds | 5 pairs of sounds Georgian does not have (ship/sheep, word/ward and others): what the mouth does, a listening game and recording yourself. Edited in `content/hard-sounds.ts` |
| Conversation scenes | A café, an airport, a doctor and a job interview: the learner picks what to say, the talk branches, typical mistakes are explained. Edited in `content/scenes.ts` |
| Listen and repeat | Sentences of the learner's level: hear one, record yourself, compare the two by ear and by shape. Recordings never leave the device; only the pace is commented on |
| AI tutor, writing feedback, personal practice | Built and tested against a stand-in server. Needs your `ANTHROPIC_API_KEY` |
| Live tutor | A hands-free talk at `/speaking/…/live`: the tutor speaks, listens, corrects mispronounced words and lets the learner say them again. The learner can ask in Georgian and reads the answer in Georgian. A real video face needs `ANAM_API_KEY`; without it, or when its minutes run out, the tutor's photo and an ordinary voice take over. Tested against stand-ins, not yet with a real Anam or Azure account |
| Forgotten password | A six-digit code by email or text message, then a new password; every other device is signed out. The link on the sign-in page appears once Brevo or sender.ge is set. Tested against stand-ins, not yet with the real services |
| Sign-up | By email or by Georgian mobile number, with a six-digit code sent there. Email codes need Brevo, text messages need sender.ge; without them learners register by email and nothing is confirmed. Older accounts confirm their email, or add a number, in the settings. Tested against stand-ins, not yet with the real services |
| Premium | Limits and access work; an administrator switches the plan. There is no payment provider yet |
| Not built | Online payments |

## Run it locally

You need Node.js 22 and PostgreSQL 16.

```bash
npm install
cp .env.example .env            # set DATABASE_URL; the rest can wait
npm run db:deploy               # create the tables
npm run db:seed                 # add courses, words and recordings
npm run admin:create -- you@example.com
npm run dev                     # http://localhost:3000
```

`admin:create` asks for a password. For an existing account it only adds the administrator role. The panel is at `/admin`.

`db:seed` can be repeated: it fills lessons that have no exercises yet, adds missing library items by title, and never overwrites edits made in the admin panel. An item deleted there comes back at the next seed; unpublish it instead.

### Or with Docker

```bash
echo "POSTGRES_PASSWORD=choose-a-password" > .env
docker compose up --build
docker compose exec app npm run admin:create -- you@example.com
```

## Settings

All settings are environment variables, listed with comments in `.env.example`. They are read only on the server (`src/server/env.ts`); none reaches the browser.

| Variable | Needed for |
| --- | --- |
| `DATABASE_URL`, `APP_URL` | Always. `APP_URL` must be the public address; with `https://` the login cookie becomes HTTPS-only |
| `CONTACT_EMAIL` | Optional. Shown on the privacy and account deletion pages for learners who cannot sign in. Google Play expects one |
| `TRUSTED_PROXIES` | How many proxies stand in front of the app, so that rate limits see the real address. Default 1 |
| `BREVO_API_KEY`, `MAIL_FROM` | Optional. Codes by email through [brevo.com](https://www.brevo.com). `MAIL_FROM` is a sender confirmed there (Settings, Senders). A Gmail sender works, but Brevo then writes from an address of its own and more letters land in spam, so use your own domain when you have one. Render's addresses change: turn off "Blocking unauthorized IP addresses" for API keys in Brevo's security settings, or it starts refusing them |
| `SENDER_GE_API_KEY` | Optional. Codes by text message through [sender.ge](https://sender.ge), Georgian mobile numbers only. Paid per message; when the balance runs out, registration by number stops |
| `ANTHROPIC_API_KEY` | The AI tutor, writing feedback, open answers, personal practice, test reports. Create one at console.anthropic.com |
| `ANTHROPIC_MODEL` | Optional. The default, `claude-opus-5-6`, requires 30-day data retention on your Anthropic account |
| `ANAM_API_KEY` | Optional. The tutor's video face from [anam.ai](https://anam.ai/pricing). The learner picks one of three invented tutors (`src/lib/tutors.ts`); the site uploads their photos to your Anam account at first use. Video calls are billed by the minute: a call ends after 10 minutes at most, and `aiFacesPerDay` in `src/lib/plans.ts` limits calls per learner |
| `AZURE_SPEECH_KEY`, `AZURE_SPEECH_REGION` | Optional. Scores how each word sounded in the live talk. Without it, mispronounced words are found only when the browser mishears them |
| `SPEECH_*` | Optional. A speech provider with OpenAI-compatible endpoints. Without it the browser's own speech engine is used; speech recognition then works in Chrome, Edge and Safari |
| `STORAGE_DRIVER`, `S3_*` | `s3` keeps recordings in any S3-compatible bucket; `local` keeps them on disk |

## Deploy

### On Render, from the browser

[Deploy to Render](https://render.com/deploy?repo=https://github.com/nikoloznatenadze2000/nikakoa1) reads `render.yaml` and creates the site and its database. The first start also adds the course, which takes a few minutes. Then register on the site, set `ADMIN_EMAIL` to that address under Environment, and the account becomes an administrator at the next start.

The free plan has limits: the site sleeps after 15 minutes without visitors, the database expires after 30 days unless upgraded, and recordings uploaded in the admin panel are lost at the next restart unless S3 storage is set. To turn on the AI tutor, add `ANTHROPIC_API_KEY` under Environment.

### On any other host

Any host that runs Node.js with a PostgreSQL database works.

1. Set the variables above on the host.
2. Build: `npm ci && npm run build`
3. Before each release: `npm run db:deploy`. The first time also `npm run db:seed` and `npm run admin:create -- you@example.com`.
4. Start: `npm start`. Health check: `GET /api/health`.

Put HTTPS in front: browsers allow the microphone only on HTTPS or localhost.

On hosts without a permanent disk (Vercel, most containers) use `STORAGE_DRIVER=s3`. Run `npm run audio:upload` once **before** the first `npm run db:seed`, because the seed records where each file is stored.

## The Android app

`android/` is a small app for Google Play that opens the site full screen in the phone's browser engine (a [Trusted Web Activity](https://developer.chrome.com/docs/android/trusted-web-activity)). Accounts, lessons and updates come from the site, so a new version is needed only when the app itself changes: its name, icon or address.

- **Build:** `cd android && ./gradlew bundleRelease -PkeystoreProperties=/path/to/keystore.properties` with the Android SDK 36 installed. The file for Google Play is `app/build/outputs/bundle/release/app-release.aab`. Raise `versionCode` before every upload.
- **Upload key:** `keystore.properties` holds `storeFile`, `storePassword` and `keyAlias`. Neither it nor the key belongs in this repository.
- **Address bar:** the app hides it only when `public/.well-known/assetlinks.json` on the live site lists the fingerprint of the key that signed the app. Google Play signs with its own key, so after the first upload add the SHA-256 fingerprint from Play Console, App signing, beside the one that is there.
- **Another address:** change `siteHost` in `android/app/build.gradle.kts`.
- **Selling Premium:** the app may not link to a payment page, because Google Play requires its own billing for that, and it does not pay out to Georgia. Learners buy on the website, and the app shows what they have.

`/privacy` and `/delete-account` are the pages Google Play asks for. Set `CONTACT_EMAIL` so that they show an address to write to.

## How it is organised

```
android/          App for Google Play
content/          Course material as TypeScript: lessons, words, texts, recordings
prisma/           Schema, migrations, seed
scripts/          Administrator creation, audio generation and upload
src/app/(app)/    Learner pages          src/app/admin/   Admin panel
src/app/api/      Endpoints; each one goes through route() in src/server/http.ts
src/components/   Interface parts        src/lib/         Rules shared by browser and server
src/server/       Database, sessions, services, Claude calls, storage
public/films/     Film scenes and posters
storage/audio/    Seed recordings; uploads land beside them
tests/            unit, integration, e2e
```

- **One exercise engine.** All 15 exercise types share one player and one grader. Answers are checked on the server, and the browser never receives the key before the learner answers.
- **Shared rules.** `src/lib/admin/exercise-rules.ts` says what a valid exercise is. The admin editor, the API and the content tests all use it.
- **Admin panel from one list.** `src/lib/admin/resources.ts` describes each kind of content; forms, lists and validation follow from it.
- **Other languages.** A `Course` has a target and a native language, and levels, units and lessons belong to a course. A second language needs its own course content and tutor prompts.

### Security

Passwords are hashed with Argon2id. Sessions are random tokens stored hashed in the database, in an HTTP-only cookie. `route()` checks origin, session, role, rate limit and input for every endpoint. Admin changes are logged in `AuditLog`. Every page sends a content security policy.

## Tests

```bash
npm run typecheck && npm run lint
npm test                        # grading, scheduling and content rules
npm run test:integration        # services against a real database
npm run build && npm run test:e2e
```

Integration and browser tests use a separate database whose name must end in `_test`; set `TEST_DATABASE_URL` or create `linguapro_test`. Integration tests also prepare it, so run them once before the browser tests. Install a browser with `npx playwright install chromium`, or point `CHROME_PATH` at an existing Chrome.

## Making new recordings

Recordings can be uploaded in the admin panel. To create them in bulk for text added under `content/`, see the notes at the top of `scripts/generate-audio.py`. When two branches both add recordings, `storage/audio/seed/index.json` conflicts: keep either side and run the script once more without `--shard` to rebuild it.

## Film scenes

The scenes in `public/films/` were shortened, resized and levelled in volume. The page of each scene shows the credit. Add only films you have the right to use.

| Film | Rights |
| --- | --- |
| *Sintel* (2010), *Tears of Steel* (2012) | © Blender Foundation, [durian.blender.org](https://durian.blender.org), [mango.blender.org](https://mango.blender.org), [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/) |
| *Elephants Dream* (2006) | © Blender Foundation, Netherlands Media Art Institute, elephantsdream.org, [CC BY 2.5](https://creativecommons.org/licenses/by/2.5/) |
| *Sprite Fright* (2021) | (CC) Blender Foundation, [studio.blender.org](https://studio.blender.org/films/sprite-fright/), CC BY |
| *Charade* (1963), *His Girl Friday* (1940) | Public domain in the United States: no valid copyright notice, and copyright not renewed. Other countries may count differently, so check before relying on them in a paid product |

## External software

| Name | Used for | Licence |
| --- | --- | --- |
| @anam-ai/js-sdk | Video face of the live tutor | MIT |
| @anthropic-ai/sdk | Claude API client | Apache-2.0 |
| @aws-sdk/client-s3 | Recordings in S3 storage | Apache-2.0 |
| @node-rs/argon2 | Password hashing | MIT |
| @prisma/client | Database access | Apache-2.0 |
| @prisma/adapter-pg | PostgreSQL driver for Prisma | Apache-2.0 |
| dotenv | Reading .env in scripts | BSD-2-Clause |
| lucide-react | Icons | ISC |
| next | Web framework | MIT |
| pg | PostgreSQL connection | MIT |
| prisma | Migrations | Apache-2.0 |
| react | Interface | MIT |
| react-dom | Interface | MIT |
| react-markdown | Grammar explanations | MIT |
| server-only | Keeps server code out of the browser | MIT |
| tsx | Running scripts | MIT |
| zod | Input validation | MIT |
| tailwindcss | Styles (build) | MIT |
| typescript | Types (build) | Apache-2.0 |
| vitest | Tests | MIT |
| @playwright/test | Browser tests | Apache-2.0 |
| [Kokoro-82M](https://huggingface.co/hexgrad/Kokoro-82M) | Creating the recordings (not part of the running site) | Apache-2.0 |
| [FiraGO](https://github.com/bBoxType/FiraGO) | Font with Georgian letters, bundled | OFL-1.1 |

External services, all optional and used only when configured: Brevo (receives email addresses), sender.ge (receives phone numbers), Anthropic API, Anam (receives the tutor's replies, never the learner's voice), Azure Speech (receives the learner's phrases), an S3-compatible bucket, a speech provider. When none is configured, the browser's speech engine may send audio to the browser's maker (Google, Microsoft or Apple).
