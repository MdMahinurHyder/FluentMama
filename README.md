# FluentMama

![CI](https://github.com/MdMahinurHyder/FluentMama/actions/workflows/ci.yml/badge.svg)

**AI-powered, gamified spoken English learning for Bengali speakers.**

FluentMama helps native Bengali speakers learn spoken English through interactive gameplay, a bilingual AI coach, real-life conversation practice and lessons that adapt to each learner's level, goals and interests. The whole interface works in English and Bangla.

> Course project for **CSE 327 (Software Engineering)**, Section 07, Fall 2026, North South University.

## Team

| Name | Student ID |
|---|---|
| Md. Mahinur Hyder Antor | 2412755642 |
| Md. Abdullah Al Sayed | 2411439042 |

## For evaluators: where to find the software testing evidence

| What | Where |
|---|---|
| Automated test results (green check on every push) | [Actions tab](https://github.com/MdMahinurHyder/FluentMama/actions) → **CI** workflow |
| CI pipeline definition | [`.github/workflows/ci.yml`](.github/workflows/ci.yml) |
| Test code (101 tests in 6 files) | [`tests/`](tests) |
| Test plan, test cases and bug log | [`docs/TEST-PLAN.md`](docs/TEST-PLAN.md) |
| Code coverage report | [`docs/COVERAGE.md`](docs/COVERAGE.md) |
| Bug reports found by testing | [`docs/issues/`](docs/issues) |

To re-run the tests on your own computer you only need Node.js 22 and Git. The tests need no database and no API keys:

```bash
git clone https://github.com/MdMahinurHyder/FluentMama.git
cd FluentMama
npm install
npm test
```

You should see `6 passed` test files and `101 passed` tests.

## Screenshots

<!-- Add your screenshots to a /docs folder, then uncomment these lines -->
<!-- ![Login](docs/login.png) -->
<!-- ![Onboarding](docs/onboarding.png) -->
<!-- ![Home](docs/home.png) -->
<!-- ![AI Coach](docs/coach.png) -->
<!-- ![Learning Arena](docs/arena.png) -->

## Core platform pillars

- **Gamified mechanics:** streaks, experience points, levels and a competitive learning arena.
- **Autonomous AI agents:** a bilingual AI coach with a strict proofreader and a role-play conversation simulator.
- **Data-driven insights:** mistake tracking that records why each mistake happened and how often, for prioritized revision over time.

## Current status (frontend prototype)

| Feature | Status |
|---|---|
| Login and sign-up (email and Google) | Working |
| Support chatbot on login pages | Working (keyword-based, not AI yet) |
| 3-step onboarding form (level, goals, hobbies) saved to the database | Working |
| App shell: collapsible sidebar, profile menu, page transitions | Working |
| English / Bangla interface with a language toggle | Working |
| Home dashboard | Working (level, XP, daily target, streak and recent game come from your saved Arena progress) |
| **AI Coach**: Ask, Role-play and Speak modes with a proofreader and voice | Working (AI key optional, see below) |
| **Learning Arena**: six games, five levels, XP, daily target and level-up | Working |
| **Learning Words**: search words, meanings and usage | Working |
| **Mistakes**: why each mistake happened, saved once with a repeat counter | Working |
| Old pages: AI Tutor, Conversations, Voice Coach, Learning Worlds | Merged: they redirect to the AI Coach or Learning Words |
| Automated tests and CI (GitHub Actions) | Working: 101 tests, typecheck and build on every push |
| FastAPI backend and ML engine | Planned |

## Features

### AI Coach (`/coach`)

| Mode | What it does |
|---|---|
| **Ask** | Ask questions about English and get simple explanations. Write in Bangla and the coach replies in Bangla. |
| **Role-play** | Practice real situations: job interview, shopping, class presentation. |
| **Speak** | Talk out loud using speech recognition and spoken replies. |

- Every message is checked by a separate strict proofreader in all modes. Corrections appear under your message with the full corrected sentence and the reason in English and Bangla.
- With an AI key, the AI proofreads and the free LanguageTool API gives a second opinion if the AI finds nothing. Without a key, LanguageTool and built-in rules check grammar, spelling and capital letters, and the coach uses offline replies.
- Voice settings let you choose a voice and speed. Studio-quality spoken replies are optional (see environment variables).
- Conversations are saved per mode and stay when you change pages or refresh. "New chat" clears the current one.
- Corrections go to **Mistakes**, once each. Repeating a mistake only raises its counter.

### Learning Arena (`/arena`)

- Six games: Word Match, Sentence Builder, Fill the Gap, Listen and Pick, Speed Quiz and Story Challenge (unlocks at Intermediate).
- Five levels from Beginner to Advanced. Higher levels have shorter timers, fewer hints and bigger rewards.
- Earn XP toward a daily target of 100 XP. Reach 80% accuracy to level up.

### Learning Words (`/words`)

Search words with meanings, Bangla translations and example usage, listen to pronunciation, and shuffle a random mix of easy, medium and hard words. Words that are not in the built-in list are looked up online.

### Mistakes (`/mistakes`)

Every mistake from the Arena and the AI Coach is saved with the reason why it happened and how many times you made it.

## Planned features

1. Adaptive learning recommendations driven by the mistake data
2. Unlockable learning worlds and missions
3. AI accent correction
4. Python / ML mistake analysis for prioritized revision
5. FastAPI backend

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Next.js 14, TypeScript |
| AI coach | Any OpenAI-compatible chat API (optional), LanguageTool API (free grammar check) |
| Backend (planned) | Python, FastAPI, REST APIs |
| Database | PostgreSQL (Supabase) |
| Authentication | Supabase Authentication (email and Google) |
| Speech | Browser Web Speech API, optional text-to-speech service |
| ML (planned) | scikit-learn, LangGraph |
| Testing | Vitest (unit and API tests, done), V8 coverage (done); Playwright and React Testing Library (planned); Pytest and Postman (planned, for the backend) |
| CI | GitHub Actions: typecheck, tests and production build (done) |
| Deployment (planned) | Vercel (frontend), Render (backend) |
| UI libraries | Tailwind CSS, Framer Motion, Zustand, Lucide icons |

## Getting started

### Prerequisites

- Node.js 22 or newer (the Supabase client no longer supports Node 20 and below)
- A free [Supabase](https://supabase.com) project
- Optional: an API key from an OpenAI-compatible provider for the AI coach

### 1. Install dependencies

```bash
npm install
```

### 2. Add your environment variables

Copy the template, then fill in your own values:

```bash
# Windows
copy .env.example .env.local
# Mac / Linux
cp .env.example .env.local
```

`.env.local` looks like this:

```
# Required
NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT-REF.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-PUBLISHABLE-OR-ANON-KEY

# Optional: AI coach (works without it using LanguageTool and offline replies)
AI_API_KEY=YOUR-AI-KEY
AI_BASE_URL=https://api.openai.com/v1
AI_MODEL=gpt-4o-mini

# Optional: studio-quality spoken replies (paid service)
AI_TTS_ENABLED=true
AI_TTS_KEY=YOUR-TTS-KEY        # defaults to AI_API_KEY
AI_TTS_BASE_URL=               # defaults to AI_BASE_URL
AI_TTS_MODEL=tts-1
AI_TTS_VOICE=nova
```

Find the Supabase values in your dashboard under **Connect** and **Project Settings → API Keys**. Never commit `.env.local`. When you deploy, add the same variables in your hosting platform's settings.

### 3. Set up the database

In Supabase, open **SQL Editor**, paste the contents of `supabase/schema.sql` and click **Run**. This creates:

- `profiles`: learner profile, with a trigger that creates one for every new user
- `arena_progress`: level, XP, daily progress and streak
- `game_rounds`: history of games played
- `mistakes`: mistakes from the Arena and AI Coach, with the reason and a repeat counter

All tables use row-level security. The script is safe to run again, so run it again whenever `schema.sql` changes.

### 4. Configure authentication

In the Supabase dashboard:

- **Authentication → Sign In / Providers → Email:** for local testing, turn off "Confirm email".
- **Authentication → URL Configuration:** set Site URL to `http://localhost:3000` and add `http://localhost:3000/auth/callback` as a redirect URL.
- **Google (optional):** create an OAuth client in Google Cloud Console, then paste the client ID and secret into the Google provider.

### 5. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create a production build |
| `npm start` | Run the production build |
| `npm run lint` | Lint the code |
| `npm run typecheck` | Check TypeScript types without building |
| `npm test` | Run all automated tests once |
| `npm run test:watch` | Re-run tests automatically while you edit |
| `npm run test:coverage` | Run the tests and print a code coverage table |

## Software testing

Testing is automated with **Vitest** and runs on **GitHub Actions** on every push and pull request to `main` ([`.github/workflows/ci.yml`](.github/workflows/ci.yml)).

**CI pipeline:** install dependencies → type check (`tsc --noEmit`) → run all tests → production build.

**Result:** 6 test files, **101 tests, all passing**. Statement coverage is **50.8%** overall, and the core logic is covered far more: game rules, question generation and the offline grammar checker are at 100% line coverage. See [`docs/COVERAGE.md`](docs/COVERAGE.md) for the full table and what is not covered yet.

| Test file | What it tests | Tests |
|---|---|---|
| `tests/arena.test.ts` | XP rewards, timers, level data, progress helpers | 9 |
| `tests/rounds.test.ts` | Question generation for all 6 games × 5 levels × 2 languages, and question bank integrity | 64 |
| `tests/arenaStore.test.ts` | XP, level-up, accuracy rule and streak logic | 6 |
| `tests/coach.test.ts` | Offline grammar checker and coach replies | 10 |
| `tests/mistakes.test.ts` | Mistake saving, duplicate merging, topic labels | 5 |
| `tests/api.test.ts` | `/api/coach` and `/api/tts` routes | 7 |

External services (Supabase, the AI provider, LanguageTool) are mocked, so the tests are fast, repeatable and need no keys.

**Bugs found by testing**

| ID | Summary | Status |
|---|---|---|
| [BUG-001](docs/issues/ISSUE-001-ruleCheck-typeerror.md) | `ruleCheck` threw a `TypeError` on every call, which broke the offline grammar fallback | Fixed |
| [BUG-002](docs/issues/ISSUE-002-yesterday-lowercase.md) | The "yesterday" rule lowercases a capital "Yesterday" | Open (low severity) |

The full test plan, 47 automated test cases and 22 manual test cases are in [`docs/TEST-PLAN.md`](docs/TEST-PLAN.md).

## Project structure

```
.github/
└── workflows/
    └── ci.yml           # GitHub Actions: typecheck, tests, build
docs/
├── TEST-PLAN.md         # test plan, test cases, bug log
├── COVERAGE.md          # code coverage report
└── issues/              # bug reports found by testing
src/
├── app/
│   ├── (auth)/          # login and signup pages
│   ├── (onboarding)/    # 3-step onboarding form
│   ├── (app)/           # dashboard, coach, arena, words, mistakes (sidebar layout)
│   ├── api/
│   │   ├── coach/       # AI reply and proofreading endpoint
│   │   └── tts/         # optional text-to-speech endpoint
│   └── auth/callback/   # Google sign-in return page
├── components/
│   ├── auth/            # form fields, Google button
│   ├── brand/           # logo
│   ├── chatbot/         # support assistant
│   ├── i18n/            # English / Bangla language provider
│   ├── layout/          # sidebar, top bar, profile provider
│   ├── onboarding/      # step shell and option cards
│   └── ui/              # shared widgets (progress ring, level path)
├── lib/                 # Supabase client, coach, arena, words, mistakes, speech, navigation
│   └── dict/            # translations, each entry is [English, Bangla]
└── store/               # Zustand state (onboarding, arena, coach)
supabase/
└── schema.sql           # database schema and policies
tests/                   # Vitest unit and API tests
vitest.config.ts         # test runner and coverage settings
.env.example             # template for environment variables (no real keys)
```

## Roadmap

| Phase | Deliverable | Status |
|---|---|---|
| 1 | SRS document, database schema and authentication | Done |
| 2 | Gamified frontend: learning arena, words and mistakes | Done |
| 3 | AI coach and conversation simulator | Done (adaptive engine in progress) |
| 4 | CI and automated testing | Done (GitHub Actions, 101 tests) |
| 4 | Automated deployment (Vercel) and final testing | Planned |

## Deployment note

FluentMama has server-side API routes (`/api/coach`, `/api/tts`), so it cannot be hosted as a static site on GitHub Pages. The planned host is Vercel, which runs Next.js as it is. GitHub is used for source control, CI and test evidence.

## Security notes

- Row-level security is enabled, so each user can read and write only their own data.
- Only the public (publishable / anon) Supabase key is used in the frontend.
- AI keys are used only in server-side API routes and are never sent to the browser.
- `.env.local` is git-ignored. `.env.example` contains no real keys.
- The public LanguageTool API allows about 20 requests per minute.

## License

Built for educational purposes as a university course project.
