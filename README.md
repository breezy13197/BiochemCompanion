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
the tests, the `docs/` folder of instructor notes, and this README.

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
| `tests/` | Automatic browser tests. See `tests/README.md`. |
| `.github/workflows/` | Checks that GitHub runs automatically on every change. |
| `.claude/` | Settings, helpers, and reviewers for Claude Code. |
| `CLAUDE.md` | Detailed project rules for Claude (and anyone else editing the code). |

---

## Editing questions

Question banks are usually edited with **BankBridge**, a separate tool.
BankBridge rewrites a whole bank file each time it saves, so:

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

- `CLAUDE.md`: the full set of project rules and conventions.
- `tests/README.md`: a detailed guide to the browser tests.
- `docs/ios-fixes.md`: a list of iPhone and iPad problems found in a review, with suggested fixes.
