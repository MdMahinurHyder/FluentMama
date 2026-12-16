# ruleCheck throws TypeError: matchAll called with a non-global RegExp

| | |
|---|---|
| **ID** | BUG-001 |
| **Labels** | `bug`, `high priority`, `found-by-testing` |
| **Severity** | High |
| **Status** | Fixed |
| **Component** | `src/lib/coach.ts` (offline grammar checker) |
| **Found by** | Automated tests (Vitest) |
| **Fixed in** | Commit `9bbf236` ("Fixes for github software testing") |

## Description

The offline grammar checker `ruleCheck(text)` crashes on every call with:

```
TypeError: String.prototype.matchAll called with a non-global RegExp argument
```

`ruleCheck` is the last-resort checker that `/api/coach` uses when there is no AI key and the LanguageTool API is unavailable or rate-limited. Because it always threw, the API returned an error instead of corrections, and the page-level offline fallback (`offlineCoach`) failed the same way. The built-in grammar rules could never run.

## Steps to reproduce

1. Call `ruleCheck("i likes pizza")`, or send that text to `POST /api/coach` with no `AI_API_KEY` set while LanguageTool is unreachable.
2. The call throws the `TypeError` above.

## Expected result

`ruleCheck("i likes pizza")` returns the corrected text `"I like pizza"` with two corrections (Capitalization and Present simple).

## Actual result

An uncaught `TypeError` is thrown.

## Root cause

```ts
const m = [...corrected.matchAll(new RegExp(r.re.source, r.re.flags.replace("g", "")))][0];
```

The code removes the `g` flag from each rule's regular expression, but `matchAll` only accepts global expressions. Removing `g` is correct for finding the first match, so the wrong method was used.

## Fix

```diff
- const m = [...corrected.matchAll(new RegExp(r.re.source, r.re.flags.replace("g", "")))][0];
+ const m = corrected.match(new RegExp(r.re.source, r.re.flags.replace("g", "")));
```

`String.match` with a non-global expression returns the first match and its capture groups, which is what the rules need (`m[0]` and `m[1]`).

## How it was found and verified

- The new test suite failed on its first run with 10 failures across `tests/coach.test.ts` and `tests/api.test.ts`.
- After the fix, all 101 tests pass (6 of 6 files), and the CI workflow is green.
- Regression tests: the six `ruleCheck` tests and four offline-reply tests in `tests/coach.test.ts`, and the offline-fallback test in `tests/api.test.ts`.
