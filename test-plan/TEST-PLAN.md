# FluentMama Test Plan

| | |
|---|---|
| **Project** | FluentMama: AI-powered gamified spoken English app for Bengali speakers |
| **Course** | CSE 327 (Software Engineering), Section 07, Fall 2026 |
| **Repository** | https://github.com/MdMahinurHyder/FluentMama |
| **Version tested** | `main` branch, December 2026 |
| **Test results** | See the **CI** workflow in the repository's Actions tab |

## 1. Purpose

This plan describes how FluentMama is tested, what is covered, which tools are used, and the results. Automated tests run on every push through GitHub Actions, so the evidence is visible on GitHub without running anything locally.

## 2. Scope

**In scope**

- Game rules: XP rewards, timers, levels, level-up, daily progress and streaks
- Question generation for the six Arena games across five levels and two languages
- The offline grammar checker and coach replies
- Mistake saving and duplicate merging
- The server API routes `/api/coach` and `/api/tts`
- TypeScript type correctness and a production build
- Manual checks of login, onboarding, the Arena, the AI Coach, Mistakes and Words

**Out of scope**

- Third-party services themselves: Supabase, the AI provider and the LanguageTool API (these are replaced by mocks in automated tests)
- Browser speech recognition and speech synthesis (depend on the device)
- The planned FastAPI backend and ML engine (not built yet)
- Load and penetration testing

## 3. Test levels and approach

| Level | What | How | Status |
|---|---|---|---|
| Static checks | TypeScript types | `tsc --noEmit` in CI | Done |
| Unit tests | Pure logic: arena rules, question builders, grammar rules | Vitest | Done |
| Store / integration tests | Zustand arena store with a mocked database | Vitest + mocks | Done |
| API tests | `/api/coach` and `/api/tts` handlers called directly | Vitest + mocked `fetch` | Done |
| Build test | `next build` succeeds | CI | Done |
| Manual system tests | Real flows in the browser | Test cases MT-01 to MT-22 below | To be run and recorded |
| Component tests | React components | React Testing Library | Planned |
| End-to-end tests | Login, an Arena round and the Coach in a real browser | Playwright | Planned |

## 4. Tools and environment

| Item | Value |
|---|---|
| Test runner | Vitest 2.1.9 |
| Coverage | V8 coverage via `@vitest/coverage-v8` |
| Language | TypeScript (strict mode) |
| Framework | Next.js 14.2.15, React 18 |
| CI | GitHub Actions, `ubuntu-latest`, Node.js 22 |
| Mocking | `vi.mock` for the Supabase client; `vi.stubGlobal` for `fetch` |

Run everything locally with `npm install`, then `npm run typecheck`, `npm test` and `npm run test:coverage`. The tests need no environment variables.

## 5. Entry and exit criteria

- **Entry:** code compiles and dependencies install with `npm ci`.
- **Exit:** type check passes, all automated tests pass, the production build succeeds, all high-severity bugs are fixed, and the manual test cases have been run and recorded.

## 6. Automated test cases

101 tests in 6 files. They are listed here in 47 rows because Sentence Builder, Word Match and the other game rounds are repeated for every level and language. All rows passed in the latest CI run.

### Game rules (`tests/arena.test.ts`, 9 tests)

| ID | Feature | Input / scenario | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| TC-A01 | Level index | Profile names Beginner, Elementary, Intermediate, Advanced | Maps to index 0, 1, 2 and 4 | As expected | Pass |
| TC-A02 | Level index | null and an unknown name ("Wizard") | Falls back to Elementary (index 1) | As expected | Pass |
| TC-A03 | XP reward | Word Match at levels 0 and 2, Speed Quiz at level 4 | Reward is base XP times the level multiplier (20, 30, 60) | As expected | Pass |
| TC-A04 | Timer minimum | Every game at every level | Timer is never below 6 seconds | As expected | Pass |
| TC-A05 | Timer by level | Word Match at level 0 and level 4 | Higher level gives a shorter timer | As expected | Pass |
| TC-A06 | Game data | List of all games | All game ids are unique | As expected | Pass |
| TC-A07 | Level-up rule | Accuracy threshold constant | Threshold is above 0 and at most 100 | As expected | Pass |
| TC-A08 | Progress bar | XP 300, 9999 and the last level | 50%, capped at 100%, and 100% for the level with no goal | As expected | Pass |
| TC-A09 | Accuracy | 0 of 0 and 3 of 4 answers | 0% (no divide-by-zero) and 75% | As expected | Pass |

### Question generation (`tests/rounds.test.ts`, 64 tests)

| ID | Feature | Input / scenario | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| TC-A10 | Question bank | All grammar levels | 5 levels; every question has a blank, a valid answer index and no duplicate options | As expected | Pass |
| TC-A11 | Word list | Every difficulty 1 to 5 | At least 5 words per level, enough to build a vocabulary round | As expected | Pass |
| TC-A12 | Word Match round | 5 levels × English and Bangla (10 tests) | Valid multiple-choice questions; correct answer present; no duplicate options | As expected | Pass |
| TC-A13 | Sentence Builder round | 5 levels × English and Bangla (10 tests) | Word chips match the answer sentence exactly | As expected | Pass |
| TC-A14 | Fill the Gap round | 5 levels × English and Bangla (10 tests) | Valid multiple-choice questions; correct answer present; no duplicate options | As expected | Pass |
| TC-A15 | Listen and Pick round | 5 levels × English and Bangla (10 tests) | Valid multiple-choice questions; correct answer present; no duplicate options | As expected | Pass |
| TC-A16 | Speed Quiz round | 5 levels × English and Bangla (10 tests) | Mixed grammar and vocabulary questions are all valid | As expected | Pass |
| TC-A17 | Story Challenge round | 5 levels × English and Bangla (10 tests) | Reading questions are valid at every level | As expected | Pass |
| TC-A18 | Fill the Gap answer | Build a round, check option at the answer index | It equals the correct word | As expected | Pass |
| TC-A19 | Listen and Pick answer | Build a round, check option at the answer index | It equals the sentence that is spoken | As expected | Pass |

### Offline grammar coach (`tests/coach.test.ts`, 10 tests)

| ID | Feature | Input / scenario | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| TC-A20 | Grammar rules | "I like pizza." (correct sentence) | No corrections; text unchanged | As expected | Pass |
| TC-A21 | Grammar rules | "i likes pizza" | "I like pizza"; topics Capitalization and Present simple | As expected | Pass |
| TC-A22 | Grammar rules | "She go to school", "He don't like tea" | "She goes to school", "He doesn't like tea" | As expected | Pass |
| TC-A23 | Grammar rules | Common learner errors ("I am agree", "informations", "I have 20 years old", "yesterday I go") | Each is corrected to the right form | As expected | Pass |
| TC-A24 | Grammar rules | A long sentence with many mistakes | At most 5 corrections returned | As expected | Pass |
| TC-A25 | Grammar rules | Sentences with mistakes | Every correction has an English and a Bangla explanation | As expected | Pass |
| TC-A26 | Offline reply | Check with 2 corrections | Reply says it found 2 things to fix | As expected | Pass |
| TC-A27 | Offline reply | Correct sentence in Speak mode | Reply starts with "Nice sentence!" | As expected | Pass |
| TC-A28 | Offline reply | Role-play interview, turn 0 and turn 1 | Different follow-up question each turn | As expected | Pass |
| TC-A29 | Offline coach | Bangla text | No grammar corrections; source is offline | As expected | Pass |

### Arena progress store (`tests/arenaStore.test.ts`, 6 tests)

| ID | Feature | Input / scenario | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| TC-A30 | Finish round | Round with 100 XP | XP, total XP, games today and play count all increase; no save error | As expected | Pass |
| TC-A31 | Level-up | 550 XP + round of 100 XP, accuracy above 80% | Moves up one level; leftover XP is 50 | As expected | Pass |
| TC-A32 | Level-up | XP goal met but accuracy 10% | Does not level up | As expected | Pass |
| TC-A33 | Level-up | Final level with 5000 XP | Never goes past the last level | As expected | Pass |
| TC-A34 | Streak | Last played yesterday, then 5 days ago | Streak goes 3 → 4, then resets to 1 | As expected | Pass |
| TC-A35 | Finish round | No user loaded | Nothing is changed | As expected | Pass |

### Mistake saving (`tests/mistakes.test.ts`, 5 tests)

| ID | Feature | Input / scenario | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| TC-A36 | Save mistakes | Empty list | Returns true without calling the database | As expected | Pass |
| TC-A37 | Save mistakes | User not signed in | Returns false; nothing saved | As expected | Pass |
| TC-A38 | Save mistakes | Same mistake three times (spacing and case differ), one from coach | Duplicates merged; 2 items saved | As expected | Pass |
| TC-A39 | Save mistakes | Wrong text equals correct text | Skipped; nothing saved | As expected | Pass |
| TC-A40 | Topic label | Topic with and without a Bangla translation | Uses the translation, else the English topic | As expected | Pass |

### API routes (`tests/api.test.ts`, 7 tests)

| ID | Feature | Input / scenario | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| TC-A41 | POST /api/coach | Body that is not JSON | HTTP 400 | As expected | Pass |
| TC-A42 | POST /api/coach | Empty message list | HTTP 400 | As expected | Pass |
| TC-A43 | POST /api/coach | "i likes pizza" with no AI key and LanguageTool failing | HTTP 200; offline source; rules checker; corrected to "I like pizza" | As expected | Pass |
| TC-A44 | POST /api/coach | Bangla message | No grammar corrections | As expected | Pass |
| TC-A45 | GET /api/tts | No TTS settings | Reports enabled: false | As expected | Pass |
| TC-A46 | POST /api/tts | TTS disabled | HTTP 404 | As expected | Pass |
| TC-A47 | POST /api/tts | TTS enabled; empty text and 701-character text | HTTP 400 for both | As expected | Pass |

## 7. Manual test cases

Run these in the browser with `npm run dev` (or the deployed site) and fill in the **Actual result** and **Status** columns (Pass or Fail). If a case fails, log it in section 9.

| ID | Feature | Steps | Expected result | Actual result | Status |
|---|---|---|---|---|---|
| MT-01 | Sign up | Open /signup, enter a new email and password, submit | Account is created and the user is taken to onboarding | _fill in_ | Not run |
| MT-02 | Sign up | Sign up with an email that already exists | A clear error message is shown; no duplicate account | _fill in_ | Not run |
| MT-03 | Log in | Log in with a correct email and password | User reaches the dashboard (or onboarding if new) | _fill in_ | Not run |
| MT-04 | Log in | Log in with a wrong password | An error message is shown; user stays on the login page | _fill in_ | Not run |
| MT-05 | Google sign-in | Click the Google button and choose an account | User returns through /auth/callback and is signed in | _fill in_ | Not run |
| MT-06 | Log out | Open the profile menu and log out | User returns to login; app pages need login again | _fill in_ | Not run |
| MT-07 | Onboarding | Complete the 3 steps (level, goals, hobbies) | Choices are saved and the dashboard shows the chosen level | _fill in_ | Not run |
| MT-08 | Onboarding | Refresh the page after finishing onboarding | User is not asked to do onboarding again | _fill in_ | Not run |
| MT-09 | Arena | Play each of the 6 games for one round | XP is added; result screen shows correct answers and XP | _fill in_ | Not run |
| MT-10 | Arena | Let the timer run out on a question | Question counts as wrong; the next question loads | _fill in_ | Not run |
| MT-11 | Arena | Reach the XP goal with accuracy of 80% or more | Level-up screen appears and the level increases | _fill in_ | Not run |
| MT-12 | Arena | Open Story Challenge as a Beginner | The game is locked until Intermediate | _fill in_ | Not run |
| MT-13 | AI Coach | Ask mode: ask an English question in English | A clear, simple answer is shown | _fill in_ | Not run |
| MT-14 | AI Coach | Ask mode: write a question in Bangla | The reply is in Bangla | _fill in_ | Not run |
| MT-15 | AI Coach | Role-play: run the interview, shopping and presentation scenarios | The coach stays in character and asks one question at a time | _fill in_ | Not run |
| MT-16 | AI Coach | Speak mode: allow the microphone and speak a sentence | Speech is recognised and a spoken reply is played | _fill in_ | Not run |
| MT-17 | AI Coach | Send "i likes pizza" | Corrections appear under the message with reasons in English and Bangla | _fill in_ | Not run |
| MT-18 | AI Coach | Remove the AI key and send a message | The coach still replies in offline mode | _fill in_ | Not run |
| MT-19 | Mistakes | Answer a question wrongly, then open /mistakes | The mistake is listed with its reason | _fill in_ | Not run |
| MT-20 | Mistakes | Make the same mistake again | The counter goes up; no duplicate row is added | _fill in_ | Not run |
| MT-21 | Words | Search a built-in word, then a word not in the list | Meaning, Bangla translation and example are shown; unknown words are looked up online | _fill in_ | Not run |
| MT-22 | Language and layout | Switch between English and Bangla; open the app on a phone-sized window | All text switches language; layout stays usable on a small screen | _fill in_ | Not run |

## 8. Results summary

| Measure | Result |
|---|---|
| Type check | Pass |
| Automated test files | 6 of 6 passing |
| Automated tests | 101 of 101 passing |
| Production build | Pass |
| Statement coverage | 50.84% (see [COVERAGE.md](COVERAGE.md)) |
| Branch coverage | 77.47% |
| Function coverage | 73.97% |
| Manual test cases | 22 planned; results to be recorded in section 7 |

## 9. Bug log

| ID | Title | Found by | Severity | Status | Details |
|---|---|---|---|---|---|
| BUG-001 | `ruleCheck` throws a `TypeError` on every call | Automated tests (10 tests failed on first run) | High | **Fixed** | [ISSUE-001](issues/ISSUE-001-ruleCheck-typeerror.md) |
| BUG-002 | The "yesterday" rule lowercases a capital "Yesterday" | Manual probing of `ruleCheck` | Low | **Open** | [ISSUE-002](issues/ISSUE-002-yesterday-lowercase.md) |

### Defect found and fixed during testing

The first run of the new test suite produced 10 failures. All traced to one defect: `ruleCheck` in `src/lib/coach.ts` removed the `g` flag from a regular expression and then passed it to `String.prototype.matchAll`, which requires a global expression. The call threw a `TypeError` every time, so the offline grammar fallback in `/api/coach` could never work. The fix replaced `matchAll` with `String.match`. After the fix all 101 tests passed.

## 10. Risks and limitations

- Line coverage is about 51% overall. User interface pages and components are not yet covered by automated tests (see [COVERAGE.md](COVERAGE.md)).
- Mocked services can hide integration problems, for example a change in the Supabase or LanguageTool response format. Manual tests and planned end-to-end tests cover this gap.
- The public LanguageTool API is limited to about 20 requests per minute. When it is unavailable, the coach falls back to the offline rules, which cover only common mistakes.
- Speech features depend on the browser and the device, so they are tested manually only.

## 11. Planned improvements

1. Component tests with React Testing Library for the login form, option cards and the progress ring.
2. Playwright end-to-end tests for sign-up, an Arena round and the AI Coach.
3. Tests for the remaining stores (`coachStore`, `onboardingStore`) and `lib/auth.ts`.
4. Fix BUG-002 and add a regression test.
