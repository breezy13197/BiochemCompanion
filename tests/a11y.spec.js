// @ts-check
/* ============================================================
   ACCESSIBILITY TESTS
   These check the things a keyboard or screen reader user depends on,
   which a mouse user would never notice breaking:

   18. Each companion's text colors are dark enough to read (4.5:1).
   19. Hub exam: answering with the keyboard keeps focus on the chosen
       answer, screen readers are told which answer is chosen, and moving
       to another question puts focus on that question.
   20. Flashcards (companion and hub): screen readers hear only the side
       of the card that is showing, and the other side after a flip.
   21. Hub dashboard: a new student is pointed at the companions first,
       with a short diagnostic exam on offer, not an adaptive review
       that has nothing to adapt to yet.
   22. Enzymes class matching: every class can be placed, revised and
       returned to the tray with only a keyboard, and an untouched board
       is not graded.
   23. Companion quiz answers: a radio group that Tab enters once, the
       arrow keys move through, and whose graded result says "Your
       answer" and "Correct answer" in words.
   ============================================================ */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const COMPANIONS = fs.readdirSync(ROOT)
  .filter((f) => f.endsWith('.html') && f !== 'index.html')
  .filter((f) => fs.readFileSync(path.join(ROOT, f), 'utf8').includes('shared/engine.js'))
  .sort();

/** Contrast ratio between two colors, by the WCAG formula. */
function contrast(a, b) {
  const lum = (c) => {
    const m = c.match(/\d+(\.\d+)?/g).slice(0, 3).map(Number).map((v) => {
      v /= 255;
      return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2];
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/* ---------- 18. theme text colors ---------- */
for (const file of COMPANIONS) {
  test(`18. theme text colors are readable: ${file}`, async ({ page }) => {
    await page.goto('/' + file);
    // Ask the browser what each color token works out to on this page.
    const colors = await page.evaluate(() => {
      const probe = document.createElement('span');
      document.body.appendChild(probe);
      const read = (v) => { probe.style.color = 'var(' + v + ')'; return getComputedStyle(probe).color; };
      const out = {};
      ['--green-ink', '--green-soft', '--ink-soft', '--amber-ink', '--rose-ink', '--violet-ink', '--blue-ink']
        .forEach((v) => { out[v] = read(v); });
      probe.remove();
      return out;
    });
    const white = 'rgb(255, 255, 255)';
    const checks = [
      ['--green-ink (topic-colored text and buttons) on white', colors['--green-ink'], white],
      ['--green-ink on --green-soft', colors['--green-ink'], colors['--green-soft']],
      ['--ink-soft (gray small text) on white', colors['--ink-soft'], white],
      ['--amber-ink on white', colors['--amber-ink'], white],
      ['--rose-ink on white', colors['--rose-ink'], white],
      ['--violet-ink on white', colors['--violet-ink'], white],
      ['--blue-ink on white', colors['--blue-ink'], white],
    ];
    for (const [what, fg, bg] of checks) {
      const ratio = contrast(fg, bg);
      expect.soft(ratio, `${file}: ${what} is ${ratio.toFixed(2)}:1 (${fg} on ${bg}); needs 4.5:1`).toBeGreaterThanOrEqual(4.5);
    }
  });
}

/* ---------- 19. hub exam with the keyboard ---------- */
test('19. hub exam: keyboard answering keeps focus and states the choice', async ({ page }) => {
  await page.goto('/index.html');
  await page.evaluate(() => { EXAMSETUP.topics = null; EXAMSETUP.count = 3; setView('exam'); });
  await page.getByRole('button', { name: 'Start exam' }).click();

  const group = page.getByRole('radiogroup');
  await expect(group, 'answers should form a radio group named by the question').toHaveCount(1);
  const radios = group.getByRole('radio');
  expect(await radios.count()).toBeGreaterThan(1);
  await expect(page.locator('[role=radio][tabindex="0"]'), 'Tab should enter the answers at one place').toHaveCount(1);

  // Choose the first answer with Enter.
  await page.locator('[role=radio][tabindex="0"]').focus();
  await page.keyboard.press('Enter');
  await expect(radios.first()).toHaveAttribute('aria-checked', 'true');
  await expect(radios.first(), 'focus should stay on the chosen answer after Enter').toBeFocused();

  // Arrow keys move to, and choose, the next answer.
  await page.keyboard.press('ArrowDown');
  await expect(radios.nth(1)).toHaveAttribute('aria-checked', 'true');
  await expect(radios.nth(1)).toBeFocused();
  await expect(page.locator('[role=radio][aria-checked=true]')).toHaveCount(1);

  // Next: focus moves to the new question so a screen reader reads it.
  await page.getByRole('button', { name: /Next/ }).click();
  await expect(page.locator('#qstem')).toBeFocused();
  await expect(page.locator('#qstem')).toContainText('Question 2 of');

  // Back: the earlier choice is still marked as chosen.
  await page.getByRole('button', { name: /Back/ }).click();
  await expect(page.locator('#qstem')).toBeFocused();
  await expect(page.getByRole('radio').nth(1)).toHaveAttribute('aria-checked', 'true');

  // Flag keeps focus and reports its on/off state.
  await page.getByRole('button', { name: 'Flag for later' }).click();
  await expect(page.locator('[data-fk=flag]')).toBeFocused();
  await expect(page.locator('[data-fk=flag]')).toHaveAttribute('aria-pressed', 'true');

  await page.evaluate(() => { clearLiveExam(); EXAM.stop(); });
});

/* ---------- 20. flashcards expose one side at a time ---------- */
test('20. companion flashcards: screen readers hear only the side showing', async ({ page }) => {
  await page.goto('/enzymes.html');
  await page.evaluate(() => {
    const i = FLOW.findIndex((f) => document.querySelector('.section[data-key="' + f.key + '"] #fcCard'));
    goTo(i);
  });
  const card = page.locator('#fcCard');
  const front = (await page.locator('#fcFront').textContent()) || '';
  const back = (await page.locator('#fcBack').textContent()) || '';
  expect(front.length).toBeGreaterThan(0);

  let tree = await card.ariaSnapshot();
  expect.soft(tree, 'before flipping, the prompt is read').toContain(front.slice(0, 20));
  expect.soft(tree, 'before flipping, the answer must not be read').not.toContain(back.slice(0, 20));

  await card.focus();
  await page.keyboard.press('Enter');
  await expect(card).toHaveClass(/flipped/);
  tree = await card.ariaSnapshot();
  expect.soft(tree, 'after flipping, the answer is read').toContain(back.slice(0, 20));
  expect.soft(tree, 'after flipping, the prompt is hidden').not.toContain(front.slice(0, 20));
  await expect(card, 'focus stays on the card after a flip').toBeFocused();

  // Flip back, then move to the next card.
  await page.keyboard.press('Enter');
  await expect(card).not.toHaveClass(/flipped/);
  await page.locator('#fcNext').click();
  await expect(page.locator('#fcCount')).toContainText('Card 2');
});

test('20. hub flashcards: one side at a time, focus kept on Next', async ({ page }) => {
  await page.goto('/index.html');
  await page.evaluate(() => setView('cards'));
  await page.getByRole('button', { name: 'Start the deck' }).click();
  const card = page.locator('main .fc');
  const back = (await page.locator('main .fcdef').textContent()) || '';
  expect.soft(await card.ariaSnapshot(), 'before flipping, the answer must not be read').not.toContain(back.slice(0, 20));
  await card.focus();
  await page.keyboard.press('Enter');
  expect.soft(await card.ariaSnapshot(), 'after flipping, the answer is read').toContain(back.slice(0, 20));
  await page.locator('[data-fk=next]').click();
  await expect(page.locator('[data-fk=next]'), 'focus stays on Next after moving on').toBeFocused();
});

/* ---------- 21. first-time dashboard ---------- */
test('21. hub dashboard: a new student is pointed at the companions first', async ({ page }) => {
  await page.goto('/index.html');
  const buttons = page.locator('.hero .cta button');
  await expect(buttons.first()).toHaveText('Choose a companion');
  await expect(buttons.first()).toHaveClass(/primary/);
  await expect(page.locator('.hero .cta')).toContainText('Take a diagnostic exam');
  await expect(page.locator('.hero .cta'), 'adaptive review has nothing to target yet').not.toContainText('adaptive');
});

/* ---------- 22. enzyme class matching without dragging ---------- */
test('22. enzymes: class matching works with only a keyboard', async ({ page }) => {
  await page.goto('/enzymes.html?s=m3s1');
  const answers = await page.evaluate(() => CLASS_TREE.map((r) => r.answer));
  // An untouched board is not graded or saved.
  await page.locator('#dndCheck').click();
  await expect(page.locator('#dndScore')).toContainText('every row');
  expect(await page.evaluate(() => state.activities.tree), 'an empty board was saved').toBeFalsy();
  for (const ans of answers) {
    await page.locator('#dndTray .dnd-pill', { hasText: ans }).first().focus();
    await page.keyboard.press('Enter');
    await page.locator(`.dnd-slot[data-answer="${ans}"]`).focus();
    await page.keyboard.press('Enter');
  }
  const first = page.locator('.dnd-slot').first();
  await expect(first).toHaveAttribute('aria-label', new RegExp(': ' + answers[0] + '$'));
  // Revise: choose the placed pill through its row, then send it back.
  await first.focus();
  await page.keyboard.press('Enter');
  await page.locator('#dndUnplace').focus();
  await page.keyboard.press('Enter');
  await expect(first).toHaveAttribute('aria-label', /: empty$/);
  await expect(page.locator('#dndStatus')).toContainText('returned to the tray');
  // Put it back and grade.
  await page.locator('#dndTray .dnd-pill').first().focus();
  await page.keyboard.press('Enter');
  await first.focus();
  await page.keyboard.press('Enter');
  await page.locator('#dndCheck').click();
  await expect(page.locator('#dndScore')).toHaveText(`${answers.length} of ${answers.length} correct.`);
});

/* ---------- 23. companion quiz answers are a radio group ---------- */
test('23. companion quiz: answers are a radio group with spoken results', async ({ page }) => {
  await page.goto('/enzymes.html?s=m1quiz');
  const q = page.locator('.section.active .q').first();
  const group = q.locator('[role="radiogroup"]');
  await expect(group).toHaveAttribute('aria-labelledby', /.+/);
  await expect(q.locator('[role="radio"][tabindex="0"]'), 'Tab should enter the set once').toHaveCount(1);
  await q.locator('[role="radio"]').first().focus();
  await page.keyboard.press('ArrowDown');
  const focused = page.locator(':focus');
  await expect(focused).toHaveAttribute('aria-checked', 'true');
  await expect(q.locator('[aria-checked="true"]')).toHaveCount(1);
  // Answer the rest and submit: results are stated in words, not only color.
  await page.evaluate(() => {
    const sec = document.querySelector('.section.active');
    sec.querySelectorAll('.q').forEach((w) => { if (!w.querySelector('[aria-checked="true"]')) w.querySelector('.choice').click(); });
    [...sec.querySelectorAll('button')].find((b) => /Submit/.test(b.textContent)).click();
  });
  await expect(q.locator('.ans-tag').first()).toBeVisible();
  const tags = await q.locator('.ans-tag').allTextContents();
  expect(tags.some((t) => /Correct answer|Your answer · correct/.test(t)), 'the correct answer is labeled').toBe(true);
});
