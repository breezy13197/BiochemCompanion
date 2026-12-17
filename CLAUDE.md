# Biochem Companion — notes for Claude

## About the owner

The owner teaches biochemistry (course PHA3134) and is not a programmer.
When explaining anything, giving instructions, or writing READMEs:

- Use plain language. Say what each step does and why it is needed.
- Use American English (color, not colour). Older code comments use British
  spelling; leave them alone unless you are already editing that line.
- Put any command the owner should run in its own code block.

## What this project is

A set of study websites for students. Each topic is a "companion" page with
modules, "Can you predict it?" checkpoints, activities, flashcards, module
quizzes and a final exam. `index.html` is the **Study Hub**, which collects
progress and questions from every companion.

There is no build step and no framework. The pages are plain HTML, CSS and
JavaScript, loaded directly by the browser (even opened as local files).
Student progress is saved in the browser (`localStorage`) only.

Companions (each `TOPIC_ID` matches its file name):
`enzymes`, `aminoacids`, `hemoglobin`, `signaling`, `nucleotides`, `glycogen`,
`cac`, `oxphos`, `aametabolism`, `integration`.

## Start with the README

`README.md` is the entry point for anyone editing this project. Its section
"How the code fits together" says where to make each kind of change, the
script load order, which names and storage keys must never change, the
BankBridge rules, and the test commands. Code comments point there. Keep it
accurate when any of those change. This file repeats those rules in more
detail and adds instructions written for Claude.

## Where things live

| Path | What it holds |
|---|---|
| `<topic>.html` | One companion: page layout, figures, and that topic's own activity code (inline `<script>`). |
| `index.html` | The Study Hub. Loads every bank and manifest. |
| `banks/<topic>.js` | Question bank: `TOPIC_ID`, `TOPIC_TITLE`, `CHECKPOINTS`, `CARDS`, `POOL`. Content only. |
| `banks/<topic>.manifest.js` | `MANIFEST`: module/section layout, which checkpoints gate each section, colors, summaries, and where a missed question sends the student (`areaSection`, `questionSection`). |
| `banks/hub.js` | Cross-topic questions owned by the hub (`HUB-001`…). Has no manifest. |
| `shared/engine.js` | Navigation, gating, quizzes, exam. Knows nothing about any one topic. |
| `shared/storage.js` | Defines `state` and saving. Must survive storage being blocked. |
| `shared/helpers.js` | `el()`, `shuffle()`, `order()`. |
| `shared/home.js`, `shared/hero-art.js` | Each companion's Home page and its line drawing. |
| `shared/menu.js` | Mobile "Menu" button. |
| `shared/styles.css` | Shared styles. |
| `img/` | Images. `img/aa/` holds amino acid structures (see its README). |
| `tests/` | Browser tests (Playwright). `tests/README.md` explains them for the owner. |
| `tools/bankbridge.html` | BankBridge, the owner's question bank editor (see below). |
| `lectures/` | The owner's lecture PowerPoints, one subfolder per companion. Local only: ignored by git (except its README) and by `.assetsignore`. |

## Rules that are easy to break

### The manifest is the single source of truth for layout
Companion pages build `MODULES`, `FLOW`, `SECTION_REQ` and so on from
`MANIFEST` when they load. To change modules or sections, edit
`banks/<topic>.manifest.js`. Do not hand-type those lists into the page.

### Bank files are rewritten by BankBridge
The owner edits question banks with a separate tool called **BankBridge**.
It rewrites `banks/<topic>.js` from scratch and keeps only the fields it
knows about. So:
- Keep bank files as pure data: no functions, no DOM code, no extra top-level variables.
- Do not add new fields or new top-level variables to a bank file. They will be
  silently deleted. Put structure in the manifest, and page behavior in the page.
- Keep the existing field names and shape (`id`, `m`, `area`, `level`, `stem`,
  `options`, `answer`, `why`, …). `answer` is the index of the correct option.

### Where a missed question sends the student
A missed question links to the lesson that teaches it. By default that is
its concept area's lesson (`areaSection` in the manifest). When one area
spans several lessons, list the question in `questionSection` in the manifest
(for example `'AA-058':'m5s3'`), so missing it opens Glycosylation rather than
Phosphorylation. The Study Hub uses the same lists and links with `?s=<key>`.
When you add questions to a broad area, give them a `questionSection` line
if their lesson differs from the area's lesson.

Study Hub questions (`HUB-…`) use their own areas, which never match a
companion's, so each one needs a line in `hubSection` in the manifest of its
home companion (its `m` value), for example `'HUB-057':'m5s1'` in
`banks/nucleotides.manifest.js`. The bank checker reports any active hub
question without one. A retired hub question has no line.

### Quiz sampling promises
Module quizzes ask at least one question from every concept area in that
module. The final exam shares its questions across every module first, then
follows `FINAL_EXAM_MIX` as closely as it can. Result cards say which areas
were and were not asked about, so a score never implies more than it tested.

### Question IDs are permanent
IDs such as `ENZ-001`, checkpoint keys such as `c1b`, and `HUB-001` are saved
in students' progress and flags. Never renumber, reuse or recycle an ID, even
when a question is retired. New questions get the next unused number.
In `banks/hub.js`, `m` must exactly match a companion's `TOPIC_ID`.

### Script load order matters
In each companion page the scripts load in this order (see the header of
`shared/engine.js`):

1. `banks/<topic>.js`
2. `banks/<topic>.manifest.js`
3. `shared/storage.js`
4. `shared/helpers.js`
5. the page's own inline content script
6. `shared/hero-art.js`, then `shared/home.js`
7. `shared/engine.js`
8. `shared/menu.js` (always last)

When adding a new companion (see the `/new-companion` skill below), copy this order exactly. Also add its bank and
manifest to `index.html` (followed by `HUB.capture('<topic>')`) and to the list
of valid `m` values in `banks/hub.js`.

### iPhones and iPads come first
The main known problem is pages working on a PC but not on iOS. Every browser on
an iPhone uses Apple's WebKit engine. So:
- Avoid JavaScript or CSS features Safari/WebKit lacks or handles differently.
  The existing code deliberately uses older, widely supported syntax (`var`,
  `function`). Match that style.
- Drag-and-drop must work with touch, not only a mouse.
- Nothing may be wider than a phone screen (no sideways scrolling).
- Pages must still work when `localStorage` is blocked (iPhone Private
  Browsing). Always use `state` / `storageWorks` from `shared/storage.js`;
  never touch `localStorage` directly without a `try`/`catch`.
- New drag activities: add their drop-area CSS class to `DROP_ZONES` near the
  top of `tests/compat.spec.js`, or the drag test will skip them.

### Text colors must be readable (4.5:1)
Every companion's topic color (`--green`, kept under that name for every topic)
is for fills, borders and lines. Text drawn in the topic color, and buttons
with white lettering, use `--green-ink` instead: a darker shade that reaches
a 4.5:1 contrast ratio on white and on `--green-soft`. Each companion sets its
own `--green-ink` next to `--green`. The same goes for the helper colors:
use `--amber-ink`, `--rose-ink`, `--violet-ink` and `--blue-ink` for text.
A new companion must define `--green-ink`; test 18 in `tests/a11y.spec.js`
checks every theme. Don't dim text with `opacity`: gray the panel's
background instead, so the words stay readable.

### Keyboard and screen readers
Anything a student clicks must also work from the keyboard, and keep focus
in a sensible place when the page redraws (see `renderExam(focusKey)` in
`index.html`). Hub exam answers are a radio group (`role="radio"`,
`aria-checked`). Flashcards hide the face that is turned away with
`aria-hidden`. Tests 19–20 in `tests/a11y.spec.js` cover this.

### Leave students' progress alone
Do not change the storage key format (`companion.<topic>.v1`) or remove fields
from `state`. Students would lose their saved progress.

## Testing

The tests open every page in desktop Chrome, Firefox and Safari, plus a
simulated iPhone, iPad and Android phone, and click through everything.
The tests start their own small web server.

```bash
npm test                    # every browser (slow, ~4–5 min per browser)
npm run test:iphone         # just the simulated iPhone
npm run test:chrome         # the "known good" comparison
npx playwright test --project=iphone -g "enzymes.html"   # one page
```

**After editing any bank, manifest, or a page's checkpoints**, run the bank
checker (the `/check-bank` skill). It takes a second and catches files that won't
load, answers pointing at missing options, reused IDs and similar mistakes:

```bash
npm run check-banks
```

After a test run, `test-results/SUMMARY.txt` lists every failure in plain text.
After changing a page, at minimum run its tests in the `iphone` and
`chromium-desktop` projects.

### Test browsers in cloud sessions
Use the **Course Companions** cloud environment for this repo. Its setup script
runs `npm ci` and installs the Chromium, Firefox and WebKit builds that match
this repo's pinned Playwright, so every project in `playwright.config.js`
(including `firefox-desktop`, `safari-desktop` and `iphone`) can run.

- If a test says a browser "Executable doesn't exist", run
  `npx playwright install --with-deps chromium firefox webkit` from the repo
  folder. Use the repo's own `npx playwright`, not a global one, so the
  browser versions match `@playwright/test` in `package.json`.
- The Chromium that comes preinstalled in the cloud image is built for a newer
  Playwright. It does not satisfy this repo's tests, so don't point the tests at it.
- In the Default environment, browser downloads are blocked (the download sites
  `cdn.playwright.dev` and `playwright.download.prss.microsoft.com` are not
  allowed). If installs fail with "request blocked", the session is in the wrong
  environment; tell the owner to start one in Course Companions.

## Automatic checks on GitHub (CI)

`.github/workflows/checks.yml` runs on every pull request and every change to
`main`: the bank checker, plus the full browser tests in the simulated `iphone`
and in `chromium-desktop`. The plain-text failure list appears on each run's
Summary page on GitHub; screenshots are under its Artifacts. A red check on a
pull request needs fixing (or explaining) before merging.

## Automatic bank guard (hook)

`.claude/settings.json` runs `.claude/hooks/bank-guard.js` after every edit.
When the edited file is a bank or manifest, it runs the bank checker on that
topic. If the edit broke something, or added anything BankBridge would delete,
the checker's message comes straight back to Claude to fix. Other files are ignored.

## Reviewers (subagents)

Two read-only reviewers live in `.claude/agents/`. They report problems; they
never edit files.

- **question-reviewer**: checks quiz questions and checkpoints for correct
  answer keys, fair item writing and American spelling. Use it after questions
  are written or edited.
- **ios-reviewer**: checks pages and shared scripts for problems that only
  show up on iPhones and iPads. Use it after a page, activity or shared script
  changes.

## Building a new companion (`/new-companion` skill)

To build a new companion from a lecture PowerPoint, the owner types
`/new-companion <topic-id>` (the skill is in `.claude/skills/new-companion/`).
It walks through every rule in this file in order: it proposes three color
schemes and an outline with activities, **stops for the owner to choose and
approve**, then builds the bank, manifest and page, registers the companion
everywhere it must be listed, and runs the checks. Its helper scripts only
read files:

- `scripts/color-check.js`: lists every companion's colors and checks proposed
  schemes for 4.5:1 contrast and for clashing with colors already in use.
- `scripts/activity-inventory.js`: counts which kinds of activity each
  companion uses, so a new one can lean on the less-used kinds.
- `scripts/check-new-companion.js <topic>`: runs the bank checker, then checks
  what a new companion also needs (script order, Study Hub registration, lists
  of companions, colors, activities, areas with too few questions, writing habits,
  American spelling, images, phone-safe code).

## Housekeeping

- `node_modules/`, `test-results/` and `playwright-report/` are generated and
  ignored by git. Never commit them.
- `lectures/` holds the owner's own lecture files and stays on their computer.
  Never commit or publish the lecture files themselves (no `git add -f`).
  Images taken from a lecture for a companion's figures belong in `img/` as
  usual. Text or Markdown copies made from a lecture go in the same
  subfolder, where git ignores them. A cloud session has no lectures: ask the
  owner to attach the `.pptx` instead.
- Scientific content (stems, options, `why` explanations) should be accurate and
  current. When changing it, check claims against reliable sources (PubMed is
  available).

## SubModule Activities

-  The lecture supplies the content; the companion should supply the practice, prediction, 
  visualization, feedback, and integration that are difficult to accomplish during a live lecture.

-  In addition to the checkpoint questions, each submodule should include some sort of interactive
   activity. The sub modules should be more than just repackaged versions of the lecture material.
   ypes of interactive materials include (feel free to suggest others not found on this list):

* Drag and drop
* Matching Fill
* Fill in the blank
* Predict → Interact → Explain
* Interactive molecular designs
* Put the pathway steps in the correct order
* Interactive Visual elements where students manipulate a variable and see the effect in real time
Check and ensure that there are a variety of different types of activities across modules and companions.
Use the images from my PowerPoint as a starting point for these images

## Color Scheme

Provide 3 potential two-tone color schemes before building anything, let me make the final decision.
Each companion should have a distinct color scheme; the following schemes are in use:

|Companion|Primary Color|Accent|
| - | - | - |
|enzymes|Green|
|aminoacids|Teal/Cyan|
|hemoglobin|Deep crimson|
|signaling|Warm amber/gold|
|nucleotides|slate blue\steel|
|glycogen|burnt orange/terracotta|
|cac|deep plum|
|oxphos|electric cobalt|
|aametabolism|olive/moss green|
|integration|indigo|coral|

