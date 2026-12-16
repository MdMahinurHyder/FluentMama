# The "yesterday" grammar rule lowercases a capital "Yesterday"

| | |
|---|---|
| **ID** | BUG-002 |
| **Labels** | `bug`, `low priority`, `good first issue` |
| **Severity** | Low |
| **Status** | Open |
| **Component** | `src/lib/coach.ts` (offline grammar checker) |
| **Found by** | Manual probing of `ruleCheck` while writing tests |

## Description

When the offline checker fixes a sentence that starts with "Yesterday", it also changes the capital Y to a lowercase y.

## Steps to reproduce

1. Call `ruleCheck("Yesterday I go to the market")`.

## Expected result

`"Yesterday I went to the market"`

## Actual result

`"yesterday I went to the market"`: the verb is fixed, but the capital letter is lost, so the corrected sentence has a new mistake.

## Root cause

The rule's `fix` function rebuilds the text with a hard-coded lowercase word:

```ts
fix: (m) => `yesterday I ${PAST[m[1].toLowerCase()]}`
```

## Suggested fix

Replace only the verb at the end of the matched text and keep the rest as the learner typed it (this also keeps the optional comma):

```ts
fix: (m) => m[0].replace(/(go|eat|see|buy|come)$/i, (v) => PAST[v.toLowerCase()])
```

Then add a regression test in `tests/coach.test.ts` that checks `"Yesterday I go to the market"` becomes `"Yesterday I went to the market"`.

## Impact

Low. It affects only the offline fallback, and only for sentences that start with "Yesterday".
