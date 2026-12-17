# Biochem Companion

Interactive study websites for **PHA3134 Biochemistry**. Each lecture topic has
its own "companion" page, where students can practice with the material from
lecture. The **Study Hub** (`index.html`) brings all of the companions together.

Each companion contains:

- **Modules and sections** that follow the order of the lecture.
- **"Can you predict it?" checkpoints**: short questions a student answers
  before the next section opens.
- **Interactive activities**, such as drag-and-drop, putting pathway steps in
  order, fill-in-the-blank, and sliders that show a change as it happens.
- **Flashcards**, **module quizzes**, and a **final exam**.

The Study Hub shows a student's progress across every companion and adds
questions that combine more than one topic.

---

## The companions

| Page | Topic |
|---|---|
| `enzymes.html` | Biochemistry of Enzymes |
| `aminoacids.html` | Amino Acids & Protein Structure |
| `hemoglobin.html` | Hemoglobin |
| `signaling.html` | Membrane Transport & Signal Transduction |
| `nucleotides.html` | Nucleotides, Nucleosides & Nucleic Acids |
| `glycogen.html` | Glycogen Metabolism |
| `cac.html` | The Citric Acid Cycle |
| `oxphos.html` | Oxidative Phosphorylation |
| `aametabolism.html` | Amino Acid Metabolism & Biosynthesis |
| `integration.html` | Metabolic Integration & Organ Specialization |
| `index.html` | **Study Hub** (connects all of the above) |

---

## How students use it

Students open the website in any web browser on a computer, tablet, or phone.
They don't need an account or a login, and they don't need to install anything.

**Where progress is saved:** each student's progress is saved **only in the
browser on their own device** (using a browser feature called `localStorage`).
That means:

- Progress does **not** follow a student from their laptop to their phone.
- Clearing browser data, or using a private/incognito window, starts over
  from the beginning.
- The pages still work in an iPhone's Private Browsing mode. Progress just
  won't be kept after the tab is closed.
- No student data is ever sent to a server, so there is nothing to protect
  or delete on the website's end.

---

## Looking at the pages on your own computer

There is nothing to install and nothing to "build." The pages are plain web
files (HTML, CSS, and JavaScript) that a browser reads directly.

1. Download or copy this project folder to your computer.
2. Double-click `index.html` (or any companion page). It opens in your
   default browser.

That's it. Any change you save to a file shows up the next time you
refresh the page.

---

## How the website gets published

The live website is hosted by **Cloudflare**. You never have to upload
files by hand:

- **When a change is merged into `main`** (the official version of the
  project on GitHub), Cloudflare automatically publishes the updated website.
- **When a pull request is opened** (a proposed change waiting for your
  approval), Cloudflare publishes a private **preview copy**, so you can try
  the change before it reaches students.

The settings for this are in `wrangler.jsonc`. The file `.assetsignore`
lists everything that should **not** appear on the public website, such as
the tests, the `docs/` folder of instructor notes, the `lectures/` folder,
and this README.

---

## What's in this folder

| Path | What it holds |
|---|---|
| `index.html` | The Study Hub. |
| `<topic>.html` | One companion page: its layout, figures, and that topic's own activities. |
| `banks/<topic>.js` | That topic's **question bank**: checkpoints, flashcards, and quiz/exam questions. |
| `banks/<topic>.manifest.js` | That topic's **layout**: its modules and sections, which checkpoints unlock each section, colors, and summaries. |
| `banks/hub.js` | Questions that combine topics, used only by the Study Hub. |
| `shared/` | Code and styles that every page uses (navigation, quizzes, saving progress, the mobile menu). |
| `img/` | Images and figures. `img/aa/` holds the amino acid structures. |
| `docs/` | Notes for the instructor, including the question writing guidelines. Not published. |
| `lectures/` | Your lecture PowerPoint files. **Kept only on your own computer**: never uploaded to GitHub or published (see below). |
| `tests/` | Automatic browser tests. See `tests/README.md`. |
| `tools/` | Holds BankBridge (`tools/bankbridge.html`), the editor for question banks. |
| `.github/workflows/` | Checks that GitHub runs automatically on every change. |
| `.claude/` | Settings, helpers, and reviewers for Claude Code. |
| `CLAUDE.md` | Detailed project rules for Claude (and anyone else editing the code). |
| `package.json` | The list of testing tools the project needs, and the shortcut commands such as `npm test`. |
| `wrangler.jsonc`, `.assetsignore` | Website publishing settings (see above). |
| `.gitignore` | Files and folders Git leaves out of GitHub: `lectures/` and generated folders such as `node_modules/`. |

---

## The lectures folder (kept off GitHub)

Put each companion's lecture PowerPoint (`.pptx`) in `lectures/`, one
subfolder per companion, named like the companion's page:

```
lectures/
  aminoacids/
    Biochemistry - Proteins and Amino Acids.pptx
  hemoglobin/
    Biochemistry - Hemoglobin.pptx
```

**Why these files stay on your computer only.** The lectures are your
teaching materials, not part of the student website, and they don't belong
in a public place. So:

- The `.gitignore` file tells Git (the tool that tracks changes and sends
  them to GitHub) to ignore everything in `lectures/` except
  `lectures/README.md`. Your lecture files can never be committed or pushed
  by accident, and nobody who copies the project gets them.
- `lectures/README.md` is the one exception. It is kept so the empty folder
  still appears for anyone who copies the project, and it explains the same
  rules.
- `.assetsignore` also lists `lectures/`, so nothing in it is ever published
  on the website.
- Any plain-text copy Claude makes of a lecture to work from (for example a
  Markdown file next to the `.pptx`) is ignored by Git as well.

**What this means in practice:**

- **Back the lectures up yourself.** GitHub is not keeping a copy of them.
  Keep the originals wherever you normally store course files (OneDrive,
  Google Drive, and so on).
- **On another computer, the folder will be empty.** Copy the lectures you
  need into it by hand.
- **Claude only sees the lectures when it runs on your own computer.**
  Claude Code in the desktop app or a terminal, opened in this project
  folder, can read `lectures/`. A cloud session (started from claude.ai or
  the Claude app) works from the copy on GitHub, so it has no lectures; in
  that case, attach the `.pptx` to your message instead.

---

## Editing questions

Question banks are usually edited with **BankBridge**, which lives in this
project at `tools/bankbridge.html`. To use it:

1. Double-click `tools/bankbridge.html` to open it in your browser.
2. Open the bank you want to change (for example `banks/enzymes.js`).
3. Make your changes, then press **Download**. BankBridge saves a complete
   new copy of the bank to your Downloads folder. Nothing on your computer
   changes until you do this.
4. Move the downloaded file into the `banks/` folder, replacing the old one.
   Keep a copy of the old file until you have opened the companion and
   checked that the questions still appear.

BankBridge writes the whole bank file from scratch each time it saves, so:

- **Keep bank files as data only.** Anything BankBridge doesn't recognize
  (new fields, extra code) is silently deleted the next time it saves.
- **Never reuse or renumber a question ID** (such as `ENZ-001` or a
  checkpoint key like `c1b`). Students' saved progress refers to these IDs,
  so changing them would mix up or erase that progress. A new question
  always gets the next unused number.
- **To change the modules or sections of a companion**, edit its
  `banks/<topic>.manifest.js` file, not the page itself.

After editing a bank or manifest, run the **bank checker** (see below).

---

## How the code fits together (for anyone editing)

This is the one place that explains how the pieces connect. Comments in the
code point here rather than repeating it. (`CLAUDE.md` holds the same rules
in more detail, plus instructions written for Claude.)

### Where to make a change

| To change… | Edit… |
|---|---|
| A question, checkpoint, flashcard, or its explanation | `banks/<topic>.js` (usually through BankBridge) |
| A companion's modules, sections, which checkpoints unlock a section, its colors, or its summaries | `banks/<topic>.manifest.js` |
| Which lesson a missed question sends the student to | `areaSection` or `questionSection` in `banks/<topic>.manifest.js`; for a Study Hub question, `hubSection` in its home companion's manifest |
| A figure, a lesson's wording, or one topic's own activity | `<topic>.html` |
| Navigation, locking, quizzes, or the final exam for every companion | `shared/engine.js` |
| Questions that combine topics | `banks/hub.js` |
| The Study Hub | `index.html` |

### The manifest is the only layout file

Each companion page builds its list of modules and sections (`MODULES`,
`FLOW`, `SECTION_REQ`, `QUIZ_KEY_FOR_SECTION`, `AREA_SECTION`) from its
`banks/<topic>.manifest.js` when the page opens. The Study Hub reads the same
file. So there is exactly one copy of the layout: change the manifest, and
the page and the hub both follow. Never type those lists into a page by hand.

The manifest is kept separate from the bank because BankBridge rewrites the
bank file from scratch and would delete anything it doesn't recognize.

### Script load order

Each companion page loads its scripts in this order. Each one needs
something the earlier ones set up, so the order cannot change:

1. `banks/<topic>.js`: the questions, plus `TOPIC_ID`
2. `banks/<topic>.manifest.js`: the layout (`MANIFEST`)
3. `shared/storage.js`: saved progress (`state`); needs `TOPIC_ID`
4. `shared/helpers.js`: small tools (`el()`, `shuffle()`, `order()`)
5. the page's own script: builds the layout from `MANIFEST`, draws figures, sets up activities
6. `shared/hero-art.js`, then `shared/home.js`: the companion's Home page
7. `shared/engine.js`: navigation, locking, quizzes, exam; needs everything above
8. `shared/menu.js`: the mobile Menu button (always last)

### Names that must never change

Students' saved progress refers to these names. Changing or reusing one
would quietly mix up or erase a student's progress:

- **Question IDs** (`ENZ-001`, `HUB-001`) and **checkpoint keys** (`c1b`).
  A retired question keeps its ID forever; new questions get the next unused
  number.
- **Section keys** (`m2s3`), **quiz keys**, and **activity names**
  (`aapractice`) in the manifest, which are saved as "where the student
  left off," quiz best scores, and finished activities.
- **Storage keys**: each companion saves in the browser under
  `companion.<topic>.v1`, and the Study Hub saves its own exam history, flashcard marks and flags under
  `hub.v1`. Don't rename them, and don't remove fields from `state` in
  `shared/storage.js`.
- **`TOPIC_ID`** in each bank, which must match the page's file name. In
  `banks/hub.js`, each question's `m` must exactly match a companion's
  `TOPIC_ID`; it names the companion that question "belongs" to.

### How a section counts as done

- **Checkpoints** retry until correct. Only a correct answer is saved, and
  a section's checkpoints count only if the saved answer still matches the key.
- **Activities** save when the student presses Check and clear when they
  press Try again. A section only asks whether the activity has a saved
  result, not what it was.
- **Quizzes** count once they have a best score.
- **Saving happens only when the student does something.** When a page
  opens, saved answers are only drawn back on screen; nothing is written.
- The **Study Hub** won't build an exam from a companion until that
  companion is 100% complete, so students can't skip a companion's work by
  taking a hub exam instead.

### Colors

Every companion names its main color `--green` (even when it isn't green),
so the shared styles work for every topic. Use `--green` for fills, borders
and lines. For text in the topic color, and for buttons with white
lettering, use `--green-ink`, a darker shade that is readable on white. The
same goes for the helper colors (`--amber-ink`, `--rose-ink`, and so on).
A few places in some pages use a fixed color value instead, and those must
be updated by hand when a topic's color changes.

---

## Checking for mistakes

These commands are optional for viewing the site, but they catch problems
before students see them. They run in a **terminal** (a text window for
typing commands).

### One-time setup

1. Install **Node.js** (the free tool that runs the checks): download the
   "LTS" version from <https://nodejs.org> and install it with the default
   options.
2. Open a terminal in the project folder. On Windows, open the folder in File
   Explorer, click the address bar, type `cmd`, and press Enter. On a Mac,
   right-click the folder and choose *New Terminal at Folder*.
3. Download the testing tools. This reads `package.json` (the list of tools
   the project needs) and saves them into a `node_modules` folder:

   ```bash
   npm install
   ```

4. Download the test browsers. The tests use their own private copies of
   Chrome, Firefox, and Safari's engine, so your everyday browsers are not
   changed:

   ```bash
   npx playwright install chromium firefox webkit
   ```

### The bank checker (takes about a second)

Checks every question bank for problems that would quietly break a page or
quiz: files that won't load, an answer pointing to an option that doesn't
exist, reused IDs, quizzes without enough questions, and so on.

```bash
npm run check-banks
```

### The browser tests

These open every page the way a student would (clicking every button,
moving every slider, dragging every item) in several browsers, including a
simulated iPhone, iPad, and Android phone. They report exactly which page and
which control had a problem.

Test just the simulated iPhone (the most important one, since iPhones cause
the most trouble):

```bash
npm run test:iphone
```

Test desktop Chrome, the "known good" comparison:

```bash
npm run test:chrome
```

Test desktop Safari's engine:

```bash
npm run test:safari
```

Test every browser (slow: about 4–5 minutes per browser):

```bash
npm test
```

When the tests finish, open `test-results/SUMMARY.txt` for a plain-language
list of anything that failed. `tests/README.md` explains the tests in more
detail.

### Automatic checks on GitHub

You don't have to remember to run these. Every pull request, and every change
to `main`, automatically runs the bank checker plus the iPhone and Chrome
browser tests on GitHub. A **green check** means everything passed. A **red
X** means something needs fixing (or explaining) before the change is merged.
The plain-language failure list is on that run's **Summary** page on GitHub.

### Automatic checks while Claude edits

When Claude Code edits a file in this project, two small checks run by
themselves straight afterward (they are set up in `.claude/settings.json`):

- **Bank guard** (`.claude/hooks/bank-guard.js`): when the edited file is a
  bank or manifest, it runs the bank checker on that topic. It also warns
  if the edit added anything BankBridge would later delete.
- **Syntax check** (`.claude/hooks/syntax-check.js`): when the edited file
  contains JavaScript, it checks the code for typing mistakes such as a
  missing bracket, which could otherwise blank out a whole page.

If either finds a problem, Claude is told right away and fixes it.

---

## Why iPhones get special attention

Every browser on an iPhone or iPad (Safari, Chrome, Edge, Firefox) runs on
Apple's own engine, called **WebKit**. So something can work perfectly in
Chrome on a PC and still fail on a student's iPhone. To prevent this, the
code deliberately uses older, widely supported coding styles, every
drag-and-drop activity works with a finger as well as a mouse, and no page is
wider than a phone screen. The tests check all of this on simulated Apple
devices.

---

## More information

- "How the code fits together" above: where to make a change and which names must never change.
- `CLAUDE.md`: the full set of project rules and conventions.
- `tests/README.md`: a detailed guide to the browser tests.
- `lectures/README.md`: where the lecture PowerPoints go and why they stay off GitHub.
- `.claude/skills/new-companion/SKILL.md`: the step-by-step recipe Claude follows to build a new companion from a lecture PowerPoint. In Claude Code, type `/new-companion <topic-id>` to start it. Put the lecture in `lectures/<topic-id>/` first so Claude can find it. It always stops to let you choose the colors and approve the outline before it builds anything.
- `/check-bank`: in Claude Code, runs the bank checker and explains anything it finds.
- `.claude/agents/`: two reviewers Claude can call on. **question-reviewer** checks quiz questions for correct answer keys, fair wording and American spelling; **ios-reviewer** checks pages for problems that only show up on iPhones and iPads. They only report problems; they never change files.
- `docs/ios-fixes.md`: a list of iPhone and iPad problems found in a review, with suggested fixes.
