---
name: new-companion
description: Build a new interactive study companion (a new <topic>.html page plus its question bank and manifest) from a lecture PowerPoint, following this project's CLAUDE.md and README rules. Stops for the instructor to choose the color scheme and approve the outline before building. Use when the user asks to build, create or start a new companion.
disable-model-invocation: true
argument-hint: "<topic-id> [path to lecture .pptx]"
---

# Build a new companion

You are building one new companion for the Biochem Companion (course PHA3134).
The rules already exist; this skill puts them in order so none get skipped.
The instructor is not a programmer: explain what you are doing in plain
language, use American English (color, not colour), put any command they
should run in its own code block, and never assume a decision they have not made.

**Sources of truth, in this order:**
1. `CLAUDE.md`: the instructor's own rules (activities, colors, BankBridge,
   script order, iPhones first, readable colors, permanent IDs).
2. `README.md`, section "How the code fits together": where each kind of
   change goes, the script load order, names that must never change, and how
   a section counts as done.
3. `docs/Question Writing Guidelines.docx`: read it with
   `pandoc "docs/Question Writing Guidelines.docx" -t plain`.
4. The reference companion: **`aametabolism.html`**, `banks/aametabolism.js`
   and `banks/aametabolism.manifest.js`. It is the newest full companion. It
   has the commented block that builds the layout from the manifest, the color
   override block, and small activity builders you can copy (`Sorter`,
   `SlotBoard`, `RowPicker`, `Meters`, `dragify`, `actSave`). For a two-color
   theme (a main color plus a highlight), also look at `integration.html`,
   which adds `--accent2`, `--accent2-soft` and `--accent2-ink`. Copy from
   these. Don't rebuild from memory.
   Don't copy colors from `enzymes.html`: it uses the shared defaults, so its
   page sets none of its own.

If a rule and the code disagree, the code in `shared/` wins. Tell the
instructor, and fix the README or CLAUDE.md in the same pull request.

Arguments given: `$ARGUMENTS`

The helper scripts for this skill are in `.claude/skills/new-companion/scripts/`.
All three only read files; none changes anything.

---

## Phase 0: Gather what you need

You need all of these. Ask for anything missing in **one** message, not one at a time.

- **Topic id**: short, lowercase, no spaces (such as `lipids` or `glycolysis`).
  It names every file and is saved in students' progress, so it can never
  change later. Confirm it before creating anything, and check that
  `<id>.html` and `banks/<id>.js` don't already exist.
- **The lecture**: the `.pptx` file. If it isn't in the project folder, ask the
  instructor to upload it, or find it in their Google Drive with the Drive
  connector (search, then download the file itself). Don't write content
  from general knowledge in place of their lecture.
- **Learning objectives**, if they have them (often on an early slide).
- **The lecture title** as it should appear on the page and in the Study Hub.

Also pick a **question-ID prefix** that no bank uses. In use now: `ENZ`, `AA`,
`HGB`, `SIG`, `NUC`, `GLY`, `CAC`, `OXP`, `AAM`, `MET` (integration), `HUB`. Check
again (some banks quote field names and some don't):

```bash
grep -hoE "[\"']?id[\"']? *: *[\"'][A-Z0-9]+-[0-9]" banks/*.js | grep -oE "[A-Z0-9]+-" | sort -u
```

Then pull out the lecture's text and images:

```bash
python3 - "LECTURE.pptx" <<'EOF'
import sys
from pptx import Presentation
p = Presentation(sys.argv[1])
for i, s in enumerate(p.slides, 1):
    print(f"--- slide {i}")
    for sh in s.shapes:
        if sh.has_text_frame and sh.text_frame.text.strip():
            print(sh.text_frame.text)
    if s.has_notes_slide:
        print("[notes]", s.notes_slide.notes_text_frame.text)
EOF
```

```bash
mkdir -p "$SCRATCH/slides-media" && unzip -o -q "LECTURE.pptx" 'ppt/media/*' -d "$SCRATCH/slides-media"
```

(`$SCRATCH` means your scratchpad folder. Keep extracted files out of the project.)
To see which slide an image belongs to, look in the slide's relationships file
(`ppt/slides/_rels/slideN.xml.rels`). CLAUDE.md asks that the PowerPoint's images
be the starting point for figures, so note which slide each useful image came from.

## Phase 1: Plan, then STOP for decisions

Do no building in this phase. Put together one plan message for the instructor
covering the three items below.

### 1a. Three color schemes (required by CLAUDE.md)

First see the colors in use now. The Color Scheme table in CLAUDE.md names
them only in words; this reads the real values from each page:

```bash
node .claude/skills/new-companion/scripts/color-check.js
```

Propose **three two-tone schemes**: a dark main color plus a bright highlight.
Give each a name pair such as "Petrol / Apricot". For each, choose four hex values:

| Value | Becomes | Used for |
|---|---|---|
| main ink | `--green-ink` (and usually `--green`) | buttons with white lettering, text in the topic color, progress, menu |
| main soft | `--green-soft` | the light tint behind the current/selected item |
| highlight ink | `--accent2-ink` | highlight text (labels, eyebrows) |
| highlight soft | `--accent2-soft` | highlight boxes |

(The token names stay `--green…` for every topic on purpose; README, "Colors".)

Check all three at once and **show the instructor the output**. Don't guess ratios:

```bash
node .claude/skills/new-companion/scripts/color-check.js "Name One=#ink,#soft,#accentInk,#accentSoft" "Name Two=..." "Name Three=..."
```

- Every line must say PASS. A FAIL means a text color is below 4.5:1, which
  test 18 in `tests/a11y.spec.js` will reject, or the main color is too
  close to a companion already in use. Adjust and re-run until all three pass.
  The color wheel is crowded (ten companions), so expect to use lightness and
  saturation as well as hue to stand apart; slate, brown and deep magenta
  regions are less used than blues and greens.
- Treat a WARN on the highlight color as a judgment call, and mention it.
- Show a small visual preview of all three side by side: a quick swatch page
  in the scratchpad, screenshotted with Playwright and sent to the instructor.
  For each scheme show a button, a selected answer, a highlight box and body text.
- Tie each scheme to the topic where there's a natural link (for example, the
  color of a stain or a molecule from the lecture).

### 1b. The outline

Follow the shape of `banks/aametabolism.manifest.js`:
- Modules `m1`, `m2`, … each with a one-sentence `summary`, an overview section
  `m<N>home`, **3–5 lessons** (`m<N>s1`, `m<N>s2`, …), and a quiz section
  `m<N>quiz` with `quiz:'m<N>'`.
- Each lesson: its title, the lecture slides it covers, its 2–3 "Can you
  predict it?" checkpoints (keys `c1`, `c1b`, `c1c`, `c2`, …; one or two in a
  "Can you predict it?" box, one in an "Apply it" box), and its activity (1c).
- A retrieval-practice module `flash` with one section, key `flashcards`.
- A final mastery exam module `final` with `unlockAfter:"*"` and one section,
  key `final`, `quiz:'final'`.
- Optional: an integration/lab module (like hemoglobin's `lab1` or cac's `mi1`)
  if the lecture has a natural "put it all together" case.
- Say roughly how many quiz questions, checkpoints and flashcards you plan
  (existing companions have 50–100 questions, 35–60 checkpoints, 20–40 cards).

### 1c. The activity plan

Run the inventory first. It labels every existing activity by what the student
does (best guess from the page code; add `--list` to see each one):

```bash
node .claude/skills/new-companion/scripts/activity-inventory.js
```

Then give **each lesson one hands-on activity**. Rules from CLAUDE.md
("SubModule Activities"):
- The lecture supplies the content; the activity supplies the practice,
  prediction, visualization, feedback and integration that are hard to do in a
  live lecture. It must not just repeat the slides in a different format.
- Use a **variety** of kinds within this companion: no single kind for more
  than about a third of the activities. Lean on the kinds the inventory shows
  are least used across the project.
- Include at least one activity where students **change a variable and watch
  the effect in real time** (a slider or a simulator), and at least one
  **Predict → Interact → Explain** (the student commits to a prediction, then
  runs it, then reads why).
- The list in CLAUDE.md includes drag and drop, matching, fill in the blank,
  Predict → Interact → Explain, interactive molecular designs, putting pathway
  steps in order, and manipulating a variable. It welcomes ideas beyond the list.
  Propose them.
- Build from the PowerPoint's figures where one fits (CLAUDE.md).

For each activity, give: the lesson, a short name (this becomes its permanent
activity key, such as `ureacycle`), the kind, and one line on what the student
does and what it teaches. Say which aametabolism builder it will reuse
(`Sorter`, `SlotBoard`, `RowPicker`, `Meters`, `dragify`) or that it's hand-built.

**Then stop.** Ask the instructor to pick a color scheme and to approve or
change the outline and activities. Do not create any files until they answer.

## Phase 2: Build

1. **Branch.** Start from the latest `main` before editing anything (in a
   cloud session, use the branch the session names).

2. **Bank** `banks/<id>.js`. Copy the shape of `banks/aametabolism.js` exactly:
   a header comment, then `var TOPIC_ID`, `var TOPIC_TITLE`, `var CHECKPOINTS`,
   `var CARDS`, `var POOL`, with the same field names and quoting.
   - **Pure data only.** BankBridge rewrites this file and deletes anything it
     doesn't know: no functions, no extra variables, no new fields.
   - **Permanent ids**, assigned as you write: `<PREFIX>-001`… for questions,
     `<PREFIX>-CARD-01`… for flashcards, `c1`, `c1b`… for checkpoints. Never
     reuse or renumber one.
   - Checkpoints hold `options`, `answer` and `why`; their question text goes
     in the page (step 4).
   - Every question and checkpoint follows the Guidelines docx: single best
     answer, **3 to 5** parallel choices, positive stem (no NOT/EXCEPT), no
     always/never, no all/none of the above, choices of similar length, and a
     `why` that explains the key **and** why the tempting wrong answers are wrong.
     `answer` counts from 0. The page shuffles choices, so where the key sits
     doesn't matter.
   - **Areas and adaptive review.** Give every POOL question an `area`, and
     every area **at least 2 questions (3+ is better)**. A student who misses an
     area can then be re-tested on it with a different question, and module
     quizzes can ask at least one question from every area (CLAUDE.md, "Quiz
     sampling promises").
   - **Enough questions:** at least 8 per module (each module quiz draws
     `MODULE_QUIZ_SIZE = 8`), and for the final exam at least 8 `concept`,
     10 `application` and 7 `integration` (`FINAL_EXAM_MIX`).
   - Facts come from the lecture. Where you go beyond it, check against reliable
     sources (PubMed is available) and keep a list for the hand-over.

3. **Manifest** `banks/<id>.manifest.js`. Copy the shape of
   `banks/aametabolism.manifest.js`. It is the **only** place the module and
   section layout is written (README, "The manifest is the only layout file").
   Set `topic`, `title`, `file`, `tagline`, each module's `summary`,
   `accent` = the chosen `--green` and `accentSoft` = `--green-soft`. Map every
   POOL `area` to its lesson in `areaSection`. When one area spans several
   lessons, add the questions whose lesson differs to `questionSection`.

4. **Page** `<id>.html`. Copy `aametabolism.html` and replace its content.
   - Keep the page shell, the flashcard markup, and the **script order** exactly
     (CLAUDE.md, "Script load order matters"). Copy the block that builds
     `MODULES`, `FLOW`, `SECTION_REQ`, `QUIZ_KEY_FOR_SECTION` and
     `AREA_SECTION` from `MANIFEST` line for line. Never type those lists by hand.
   - Update `BADGES` for your module ids.
   - **Colors.** In the `<style>` block, set `--green-ink`, `--green`,
     `--green-bright`, `--green-soft`, `--green-line` (and `--accent2`,
     `--accent2-soft`, `--accent2-ink` for the highlight), then redo every
     companion-specific color aametabolism sets: the rule list that
     re-colors shared/styles.css's dark green `#1C7554`, `.apply .tag`,
     `.btn:hover`, `.ring-cap`, `.fc-front`, `.score-hero`, the
     `.bd-fill[style*="2FA97A" i]` rule (engine.js draws the "Strong" bar in
     Enzymes green), and the two `radial-gradient` page backgrounds. Also the
     progress ring's two inline `stroke` colors (the light track circle and
     `#ringFill`), and any colors in figures.
   - **Checkpoints:** each one is `<div class="cp-item" data-check="c1"><p>Question?</p><div class="choices"></div><div class="feedback"></div></div>`
     inside the lesson that the manifest says requires it.
   - **Activities:** save with `actSave('<name>', data)` when the student
     presses Check, clear with `actSave('<name>', null)` on Try again, and on
     page load only *draw* a saved result back (never save on load; README, "How a
     section counts as done"). Each name must match the manifest's `activity`.
   - **Phones first** (CLAUDE.md, "iPhones and iPads come first"): `var` and
     `function` only (no `=>`, `let`, `const` or backtick strings); drag must
     also work by touch and by tap-then-tap; nothing wider than a 375 px screen;
     every control works from the keyboard; text colors use the `-ink` tokens;
     never touch `localStorage` directly.

5. **Images.** Put figures made from the slides in `img/<id>/` (small PNG, JPG or
   SVG; compress large photos). Add a comment in the page naming the slide
   each came from, and give every image meaningful `alt` text.

6. **Home-page drawing.** Add an `art.<id>=function(){…}` entry to
   `shared/hero-art.js`, in the style of the others (white lines, 360×260).
   The file says to add companions there. **Otherwise leave `shared/` alone.**
   If a shared script almost fits, say so and ask before changing it, because
   it changes every companion.

7. **Register with the Study Hub.** In `index.html`, after the last companion
   and before `banks/hub.js`, add:
   ```html
   <script src="banks/<id>.js"></script>
   <script src="banks/<id>.manifest.js"></script>
   <script>HUB.capture('<id>');</script>
   ```
   Add `<id>` to the "Valid values" list at the top of `banks/hub.js`. Offer to
   write a few cross-topic hub questions (`HUB-###`, next unused number) that
   need this lecture plus an earlier one. Don't add them unless the instructor agrees.
   Each new hub question needs a line in `hubSection` in the manifest of its
   home companion (its `m`), naming the lesson a student who misses it should
   open. The bank checker reports any hub question without one.

8. **Update the records:**
   - `CLAUDE.md`: the list of companions under "What this project is", and a
     row in the Color Scheme table (main color and accent).
   - `README.md`: the table under "The companions".
   - `.claude/agents/question-reviewer.md`: the list of companions in "Find the questions".
   - `tests/compat.spec.js`: if your drag activity uses a drop-area class that
     isn't in `DROP_ZONES`, add it (or give drop areas `data-zone`).

## Phase 3: Check

Run each of these and fix what it finds before telling the instructor it's done.
(The bank-guard hook also runs the bank checker after every edit to a bank or manifest.)

1. **The bank checker**, on everything, exactly as GitHub runs it:
   ```bash
   npm run check-banks
   ```
   PROBLEMS must reach zero. Read each warning and fix it, or say why it's fine.

2. **The new-companion finishing check.** It runs the bank checker for this topic,
   then checks script order, Study Hub registration, the lists of companions,
   colors and contrast, leftover Enzymes green, activities, areas with fewer than
   2 questions, question-writing habits, American spelling, images and phone-safe code:
   ```bash
   node .claude/skills/new-companion/scripts/check-new-companion.js <id>
   ```
   PROBLEMS must reach zero; read and fix the warnings, or explain the ones you leave.

3. **Question review.** Hand the whole companion to the `question-reviewer`
   subagent, with the lecture's path. Fix every *Must fix* and *Should fix*
   item, then run it again on the questions you changed. Put any *Consider*
   items you left alone, and every fact it couldn't verify, in the hand-over.

4. **iPhone review.** Hand `<id>.html` to the `ios-reviewer` subagent and fix
   what it finds.

5. **Browser tests.** They find the new page automatically. Run it in the
   simulated iPhone and in desktop Chrome, plus the accessibility tests:
   ```bash
   npx playwright test --project=iphone -g "<id>.html" --trace off
   ```
   ```bash
   npx playwright test --project=chromium-desktop -g "<id>.html" --trace off
   ```
   Read `test-results/SUMMARY.txt` for failures. In a cloud session, follow
   CLAUDE.md "Test browsers in cloud sessions": use the repo's own Playwright
   and its browsers (`npx playwright install --with-deps chromium firefox webkit`
   if a browser is missing). Don't point the tests at the preinstalled Chromium.

6. **Walk through it** in a real browser (a short Playwright script):
   - Every menu entry opens its section; `<id>.html?s=m1s2` opens straight to that lesson.
   - Answer every checkpoint correctly, finish every activity, and submit
     every module quiz. The progress ring must reach exactly 100%, and the
     final exam must then unlock.
   - Reload: progress is still there, and nothing was saved just by opening the page.
   - Open `index.html`: the companion appears in the Study Hub with its title
     and color, and a missed quiz question's "review" link opens the right lesson.

7. **Look at it.** Take screenshots of the Home page, one lesson and one
   activity, at desktop width and at 375 px phone width (deviceScaleFactor 2),
   and send them to the instructor. Check for sideways scrolling and for
   text in the topic color that is hard to read.

## Phase 4: Hand over

1. Commit, push, and open a draft pull request. GitHub then runs the bank
   checker and the iPhone and Chrome browser tests automatically.
2. Write the instructor a plain-language summary:
   - What was built: modules and lessons, activities (count by kind), quiz
     questions, checkpoints and flashcards.
   - The exact results of each check, including any warnings left on purpose and why.
   - **What needs their expert eye:** every fact you couldn't trace to a slide,
     any answer key you're less than sure of, and every place you went beyond the
     lecture. Mark these clearly. Don't present them as verified.
   - How to view it: open `<id>.html` (it works straight from the folder), or
     the private preview copy Cloudflare publishes for the pull request
     (README, "How the website gets published").
