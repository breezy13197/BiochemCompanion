---
name: check-bank
description: Check the question banks (banks/*.js and banks/*.manifest.js) and their companion pages for mistakes that silently break a page or quiz — files that won't load, answers pointing at missing options, reused IDs, checkpoints missing from the bank or page, quizzes without enough questions, misspelled areas. Use when the user runs /check-bank, asks to check or validate a bank, or after any edit to a bank, manifest, or a companion page's checkpoints.
argument-hint: "[topic, e.g. enzymes — leave blank to check all]"
---

# Check the question banks

The owner is not a programmer. Report results in plain language.

## 1. Run the checker

From the project folder:

```bash
node .claude/skills/check-bank/check-bank.js $ARGUMENTS
```

With no argument it checks every bank. With a topic name (e.g. `enzymes`, `hub`)
it reports only that one (but still loads every bank, so it can spot an ID that
is reused across banks). It only reads files; it never changes anything.

## 2. Explain the results

- **PROBLEM** lines are real breakage: a page that won't load, a question students
  can never get right, a section that can never be completed. These need fixing.
- **warning** lines are worth a look but may be intentional.

For each item, tell the owner in one plain sentence what is wrong, which file and
question/checkpoint it is in, and what students would experience. If everything
passes, say so in one line. Do not paste the whole output unless asked.

## 3. Fixing (only if the owner asks)

Offer to fix the problems, but do not edit until the owner agrees. When fixing:

- **Never renumber, reuse or delete an ID** to make a duplicate go away. Give the
  newer copy the next unused ID instead, and tell the owner which one changed.
- **Answer out of range:** `answer` counts from 0 (first option = 0). Check the
  `why` text to work out which option is actually correct rather than guessing.
- **Area not in `areaSection`:** usually a spelling difference. Match the existing
  spelling in `banks/<topic>.manifest.js` rather than adding a new area.
- Keep bank files pure data with the existing fields only (BankBridge deletes
  anything else). Layout changes go in the manifest.
- After fixing, run the checker again and show it passing.

## What it checks

| Where | Checks |
|---|---|
| Bank file | Loads without a syntax error; defines TOPIC_ID (matching the file name), TOPIC_TITLE, CHECKPOINTS, CARDS, POOL; no extra variables. |
| Quiz questions (POOL) | All fields present; `answer` points at a real option; 2–5 options, none blank or duplicated; level is concept/application/integration; IDs unique within and across banks; ID prefix matches the rest of the bank. |
| Checkpoints | `answer` points at a real option; options not blank or duplicated. |
| Flashcards | IDs unique; front and back not blank. |
| Hub bank | Each question's `m` is a real companion. |
| Manifest | Loads; topic and file are right; no duplicate module or section keys; every required checkpoint exists in the bank **and** appears in that section of the page; `unlockAfter` names real modules; every quiz has enough questions (per the page's MODULE_QUIZ_SIZE / FINAL_EXAM_MIX); every question's area has a review section. |
| Companion page | Every `data-check` on the page exists in the bank (a missing one crashes the page); every manifest section exists on the page. |
