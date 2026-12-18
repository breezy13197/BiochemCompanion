# Browser compatibility tests

## What this is, in plain language

These tests open every page of the Biochem Companion in several different
browsers (including a simulated iPhone and iPad), click through every section,
press every button, move every slider, and drag every draggable item — the way a
student would. Whenever something breaks, the test tells you **which page, which
section and which control** had the problem.

Why this helps with your iOS problem: if the same test **passes** in the
`chromium-desktop` browser (the engine behind Edge and Chrome) but **fails** in
the `iphone` browser, you know the problem is specific to iPhones, and the
message tells you where to look.

> **Good to know:** every browser on an iPhone or iPad — Safari, Chrome, Edge,
> Firefox — is built on Apple's engine, called *WebKit*. That is why an activity
> can work in Edge on a PC and still fail on an iPhone. The `iphone`, `ipad` and
> `safari-desktop` test browsers use WebKit, so they are the ones to watch.

## One-time setup

You only need to do this once on your computer.

1. **Install Node.js** (a free tool that runs the tests): download the "LTS"
   version from <https://nodejs.org> and install it with the default options.
2. **Open a terminal in the project folder.** On Windows, open the folder in
   File Explorer, click the address bar, type `cmd` and press Enter. On a Mac,
   right-click the folder and choose *New Terminal at Folder*.
3. **Download the testing tools** (this reads `package.json`, which lists what
   is needed, and fetches it into a `node_modules` folder):
   ```
   npm install
   ```
4. **Download the test browsers** (Playwright keeps its own copies of
   Chromium, Firefox and WebKit, so your normal browsers are not affected):
   ```
   npx playwright install chromium firefox webkit
   ```

## Running the tests

| What you want | Command |
|---|---|
| Everything, in every browser (slowest, most complete) | `npm test` |
| Just the simulated iPhone | `npm run test:iphone` |
| Just desktop Safari (WebKit) | `npm run test:safari` |
| Just desktop Chrome/Edge engine (your "known good" comparison) | `npm run test:chrome` |
| One page only, in the iPhone | `npx playwright test --project=iphone -g "enzymes.html"` |
| One kind of check only (e.g. test 4, dragging) | `npx playwright test --project=iphone -g "4\. drag"` |
| Also try the real Microsoft Edge app (if installed) | `EDGE=1 npm test` (on Windows: `set EDGE=1 && npm test`) |

You do not need to start a web server yourself — the tests start a small one
automatically (`tests/static-server.js`) and shut it down when they finish.

A full run in one browser takes roughly 4–5 minutes, because test 3 really does
press hundreds of buttons.

## Reading the results

While running you will see a line per test, with a ✓ for pass and ✘ for fail.
When something fails, the message looks like this:

```
Error: aminoacids.html › "The alpha helix" › button "Start over": errors when tapped
```

That reads as: page `aminoacids.html`, section *The alpha helix*, the button
labelled *Start over*, and a JavaScript error happened when it was tapped.

After every run, `test-results/SUMMARY.txt` is written: a plain-text list of every
failure with its full message. **If you want someone to look at a run, send that file
(or the whole `test-results` folder) — screenshots alone don't say what went wrong.**

For a picture-based report, run `npm run report` after a test run. It opens a
web page listing every test, with a **screenshot of the page at the moment of
failure**.

### The tests, and what a failure tells you

| # | Test | A failure usually means |
|---|---|---|
| 1 | Page loads cleanly | A script stopped part-way through (often an unsupported feature) so the page is blank or half-built. **This is the most likely test to reveal the iOS problem.** |
| 2 | Every section renders | A diagram or image has no size or didn't load, a section is empty, or something is wider than a phone screen so the page scrolls sideways. |
| 3 | Controls respond | A button or slider throws an error, or can't be tapped (something is covering it). Controls that visibly do nothing are listed as *notes* in the report, not failures. |
| 4 | Drag and drop works | A draggable item doesn't move when dragged with touch-style events, or the drop area is missing. |
| 5 | Checkpoint answers give feedback | Picking an answer in a "Can you predict it?" question shows nothing. |
| 6 | Works when storage is blocked | The page breaks in iPhone Private Browsing (or with strict privacy settings), which blocks the place where progress is saved. |
| 7 | `?s=` links open the right section | Deep links to a specific section don't work. |
| 8 | Hub backup/restore | The browser lacks a feature the progress-backup file needs. |
| 9 | Browser feature report | Never fails. Prints which modern features each browser supports, so you can match a failure to a missing feature. |
| 10 | Quiz: resume, submit once, review list | Uses the Enzymes Module 1 quiz (every companion shares the same quiz code). Fails if answers are lost on a page reload, if pressing Submit twice counts the attempt twice, if missed concepts aren't put on the review list, if the three indicators (practice / assessment / review) are missing, or if a targeted round skips a concept on the list. |
| 11 | Hub: resume an unfinished exam | Fails if a hub exam started before a page reload can't be picked up again from the "Resume exam" banner. |
| 12 | Flashcards: make your own | Uses Enzymes (every companion shares the same flashcard code). Fails if a student can't add a card of their own, if the character counters don't update, or if the card doesn't show up in the deck. It also fails if the card is lost on a page reload, is missing from the Study Hub's flashcards, or can't be edited or deleted. Typing on the phone's on-screen keyboard must not make the page scroll sideways. |
| 13 | Amino Acids: generated peptide questions have correct answers | The "annotate a peptide" activity builds a new peptide every round, so its answer key is calculated, not typed in. The test builds several hundred rounds and checks every answer. A peptide of n residues has n − 1 peptide bonds, proline is never first, and the "positive side chain" answer is Lys or Arg. A failure means a generated question would mark a correct student wrong. |
| 14 | Enzymes: Km checkpoint keeps its ID and answer position | Checkpoint `c6` was reworded to ask what the rate curve shows (half-maximal speed at a lower substrate concentration) instead of claiming "tighter binding". Students' saved progress refers to `c6` and its correct option, so both must stay put. Fails if either moved, or if the old "tighter binding" wording came back. |
| 15 | Amino Acids: "Build it yourself" works with only a keyboard | A student must be able to finish the alpha-carbon builder without a mouse or touch. Tab reaches the four bond pickers, the arrow keys choose a label for each, and Enter on "Check placement" checks it. Fails if any step can't be done from the keyboard, or if the activity isn't counted as done (it unlocks the section). |
| 16 | Hub: backup file round trip | Saves a backup file through the page, then loads it into a brand-new browser, as if moving to another device. On a first try, one save is made to fail on purpose. The hub must then *not* say "Progress restored", must say what needs another try, and must not reload. A second try must work, with the progress intact. |
| 17 | Visiting Home doesn't lose the student's place | Opens a study section, then goes to the companion's Home page twice, with a reload in between. Fails if Home stops offering "Continue" to that section and offers "Start the first module" instead. Also checks that a direct `?s=` link to another section moves the "Continue" place there. |
| 18 | Theme text colors are readable | A companion's text colors (its `--green-ink` and the shared gray, amber, rose, violet and blue text colors) are too light to read against white or the topic's pale background. The bar is a 4.5:1 contrast ratio, the accessibility standard for normal-size text. The message names the color pair and its ratio. |
| 19 | Hub exam with the keyboard | Choosing an answer with Enter, Space or the arrow keys loses keyboard focus, or screen readers aren't told which answer is chosen, or moving to another question doesn't move focus to it. |
| 20 | Flashcards for screen readers | A screen reader would read the answer side before the card is flipped (or can't read it after), or focus is lost after Next. Checked in a companion and in the hub. |
| 21 | Hub dashboard for a new student | A brand-new student isn't shown "Choose a companion" first, with a short diagnostic exam offered alongside. |
| 22 | Enzymes class matching with the keyboard | A student who can't drag (keyboard, switch control, or a shaky touch) can't place, change or remove a class, or an untouched board is graded and counted as done. |
| 23 | Companion quiz answers for screen readers | The answers in a companion quiz aren't a radio group (Tab should enter once, arrow keys move between answers), or after grading the result is shown only by color instead of the words "Your answer" and "Correct answer". |
| 24 | Review list keeps each missed lesson | A correct answer about one lesson (for example Phosphorylation) wrongly clears a miss about another lesson in the same concept area (Glycosylation), or a correctly answered lesson fails to leave the list. |
| 25 | Adaptive review promises only what it asks | The adaptive review's preview lists an area the round then never asks about, an excluded area has no reason given, or a student's latest misses aren't put first. |

## Tracking down the iOS problem — a suggested routine

1. Run `npm run test:chrome`. This should be (nearly) all green; it is your baseline.
2. Run `npm run test:iphone`.
3. Anything red in step 2 that was **not** red in step 1 is an iPhone-only problem.
   The message names the page and section.
4. Open `npm run report` to see the screenshot, and compare test 9's
   feature list between `chromium-desktop` and `iphone`: a feature listed
   `false` on the iPhone is a likely culprit.
5. Confirm on a real iPhone (see next section), because a simulation can't
   catch everything.

## Trying it on a real iPhone

The simulated iPhone is close but not identical to real iOS. To check on a real
phone:

1. On your computer, run `node tests/static-server.js`. It prints a web address
   like `http://localhost:4173`.
2. Find your computer's address on your Wi-Fi network (e.g. `192.168.1.20`).
   On Windows run `ipconfig`; on a Mac run `ipconfig getifaddr en0`.
3. Make sure the phone is on the **same Wi-Fi**, then in Safari on the phone
   visit `http://192.168.1.20:4173/enzymes.html` (use your own address and the
   page you want).
4. If you have a Mac, you can see the phone's error messages: on the iPhone go to
   *Settings › Safari › Advanced › Web Inspector* and turn it on, connect the
   phone by cable, then in Safari on the Mac choose *Develop › (your iPhone) ›
   the page*.

## Limits to be aware of

- **Dragging is simulated.** Real fingers behave slightly differently from the
  scripted touch events used here. If test 4 passes but dragging still fails on a
  real iPhone, the cause is likely something only a real touch triggers (for
  example, the page scrolling instead of dragging).
- **Playwright's WebKit is not literally iOS Safari.** It's the same engine and
  catches most differences, but a very new or very old iOS version can differ.
  The real-phone steps above are the final check.
- **New kinds of drag activity.** Test 4 needs to know where each activity's
  drop areas are. If you add a new activity type, add its drop-area CSS class to
  the `DROP_ZONES` line near the top of `tests/compat.spec.js`; otherwise test 4
  lists it as a *note* rather than testing it.

## What each file does

- `package.json` — lists the testing tool (Playwright) that `npm install` fetches.
- `playwright.config.js` — chooses which browsers/devices to test in.
- `tests/static-server.js` — a tiny web server so the pages load like on a real website.
- `tests/compat.spec.js` — the tests themselves (tests 1–17).
- `tests/a11y.spec.js` — the accessibility tests (tests 18–21): readable colors,
  keyboard use and screen readers.
- `tests/summary-reporter.js` — writes `test-results/SUMMARY.txt` after each run.
- `test-results/` and `playwright-report/` — created by each run (screenshots and
  the report). They are ignored by git and safe to delete.
