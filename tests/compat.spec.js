// @ts-check
/* ============================================================
   BROWSER COMPATIBILITY TESTS
   Goal: find pages/activities that work in one browser (e.g. Edge)
   but break in another (e.g. iPhone Safari), and say exactly WHERE.

   The same tests run once per browser listed in playwright.config.js.
   Anything that fails in `iphone` but passes in `chromium-desktop`
   is an iOS/WebKit-specific problem.

   Every check is "soft": one problem does not stop the run, so a single
   pass lists every problem on every page. Each message names the page,
   the section and the control involved.
   ============================================================ */
const { test, expect } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
/* What counts as a place you can drop something. The pages use a few different
   markings (shared board = data-zone, amino-acid builder = baa-slot, reorder lists = ord-item,
   haemoglobin = coord-slot, nucleotide/oxphos boards = dnd-slot / seq-slot).
   If a new activity type is added, add its drop-area selector here. */
const DROP_ZONES = '[data-zone], .baa-slot, .ord-item, .dnd-slot, .coord-slot, .seq-slot';
const PAGES = fs.readdirSync(ROOT).filter((f) => f.endsWith('.html')).sort();

/* ---------- helpers ---------- */

// The pages scroll with an animation every time a section opens. That is nice for students but
// makes the tests slow (especially in the iPhone browser), so jump instantly while testing.
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    const original = window.scrollTo.bind(window);
    window.scrollTo = (a, b) => (typeof a === 'object' ? original({ ...a, behavior: 'instant' }) : original(a, b));
  });
});

/** Starts listening for anything that goes wrong on a page. */
function watchProblems(page) {
  const problems = [];
  page.on('pageerror', (e) => problems.push('JS error: ' + e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') problems.push('Console error: ' + m.text());
  });
  page.on('requestfailed', (r) => problems.push('Request failed: ' + r.url() + ' (' + (r.failure() || {}).errorText + ')'));
  page.on('response', (r) => {
    if (r.status() >= 400) problems.push('HTTP ' + r.status() + ': ' + r.url());
  });
  return problems;
}

/** Is this one of the study pages (has the shared engine), or the hub? */
function isStudyPage(page) {
  return page.evaluate(() => typeof FLOW !== 'undefined' && Array.isArray(FLOW));
}

/** Sections in this page, as [{key, label}]. */
function sectionList(page) {
  return page.evaluate(() => FLOW.map((s) => ({ key: s.key, label: s.label || s.key })));
}

/** Some modules are locked until earlier ones are finished. For testing we
 *  unlock everything so we can reach every activity. */
async function unlockEverything(page) {
  await page.evaluate(() => {
    window.moduleLocked = () => false;
    if (typeof refreshLocks === 'function') refreshLocks();
  });
}

/** Open a section the same way the page does when you click it. */
async function openSection(page, index) {
  await page.evaluate((i) => goTo(i), index);
  await page.waitForFunction((i) => {
    const el = document.querySelector('.section.active');
    return el && el.dataset.key === FLOW[i].key;
  }, index);
}

async function loadStudyPage(page, file) {
  const problems = watchProblems(page);
  await page.goto('/' + file, { waitUntil: 'load' });
  await page.waitForLoadState('networkidle').catch(() => {});
  return problems;
}

/* ============================================================
   1. EVERY PAGE LOADS WITHOUT ERRORS
   The most basic check, and the one most likely to catch "the page
   is blank on iPhone": a script that stops part-way through on an
   unsupported feature leaves the page half-built.
   ============================================================ */
for (const file of PAGES) {
  test(`1. loads cleanly: ${file}`, async ({ page }, info) => {
    const problems = await loadStudyPage(page, file);

    expect.soft(problems, `Errors while loading ${file} in ${info.project.name}`).toEqual([]);
    await expect.soft(page.locator('body')).not.toBeEmpty();

    if (file !== 'index.html') {
      expect.soft(await isStudyPage(page), `${file}: the section list (FLOW) was never built — a script stopped early`).toBe(true);
      expect.soft(await page.locator('#nav button').count(), `${file}: the sidebar menu is empty`).toBeGreaterThan(0);
      expect.soft(await page.locator('.section.active').count(), `${file}: no section is showing`).toBe(1);
    }
  });
}

/* ============================================================
   2. EVERY SECTION OF EVERY PAGE DRAWS PROPERLY
   Visits each section, then checks it has visible content, that every
   diagram (SVG / canvas / image) has a real size and loaded, and that
   nothing makes the page scroll sideways on a phone.
   ============================================================ */
for (const file of PAGES.filter((f) => f !== 'index.html')) {
  test(`2. every section renders: ${file}`, async ({ page }, info) => {
    const problems = await loadStudyPage(page, file);
    await unlockEverything(page);
    const sections = await sectionList(page);
    expect.soft(sections.length, `${file}: no sections found`).toBeGreaterThan(0);

    for (let i = 0; i < sections.length; i++) {
      const { key, label } = sections[i];
      const where = `${file} › "${label}" (${key})`;
      const before = problems.length;
      await openSection(page, i);

      const report = await page.evaluate(() => {
        const sec = document.querySelector('.section.active');
        const box = sec.getBoundingClientRect();
        const bad = [];
        sec.querySelectorAll('svg').forEach((s, n) => {
          const r = s.getBoundingClientRect();
          // Skip SVGs inside hidden panels (display:none gives them no boxes at all).
          if (s.getClientRects().length === 0) return;
          if (r.width < 2 || r.height < 2) bad.push(`SVG #${n + 1} (${s.id || s.getAttribute('class') || 'no id'}) has no size (${r.width}x${r.height})`);
        });
        sec.querySelectorAll('canvas').forEach((c, n) => {
          if (c.getClientRects().length && (c.width === 0 || c.height === 0)) bad.push(`canvas #${n + 1} is empty`);
        });
        sec.querySelectorAll('img').forEach((im) => {
          if (im.getClientRects().length && (!im.complete || im.naturalWidth === 0)) bad.push(`image failed to load: ${im.getAttribute('src')}`);
        });
        // Anything wider than the screen makes iPhone pages scroll sideways.
        const vw = document.documentElement.clientWidth;
        const wide = [];
        sec.querySelectorAll('*').forEach((e) => {
          const r = e.getBoundingClientRect();
          if (r.width > 0 && r.right > vw + 2 && wide.length < 3) {
            // ignore things that scroll inside their own box on purpose
            let p = e.parentElement, scrolls = false;
            while (p && p !== sec) { const ox = getComputedStyle(p).overflowX; if (ox === 'auto' || ox === 'scroll' || ox === 'hidden') { scrolls = true; break; } p = p.parentElement; }
            if (!scrolls) wide.push((e.tagName.toLowerCase() + (e.id ? '#' + e.id : '') + (e.className && typeof e.className === 'string' ? '.' + e.className.trim().split(/\s+/).join('.') : '')) + ` reaches x=${Math.round(r.right)} but screen is ${vw} wide`);
          }
        });
        return {
          visible: box.width > 0 && box.height > 20,
          textLength: sec.innerText.trim().length,
          bad,
          wide,
          pageOverflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        };
      });

      expect.soft(report.visible, `${where}: section is not visible`).toBe(true);
      expect.soft(report.textLength, `${where}: section has almost no text`).toBeGreaterThan(20);
      expect.soft(report.bad, `${where}: broken diagrams/images`).toEqual([]);
      expect.soft(report.wide, `${where}: content wider than the screen`).toEqual([]);
      expect.soft(report.pageOverflow, `${where}: page scrolls sideways by ${report.pageOverflow}px`).toBeLessThanOrEqual(2);
      expect.soft(problems.slice(before), `${where}: errors raised while opening`).toEqual([]);
    }
  });
}

/* ============================================================
   3. EVERY BUTTON AND SLIDER CAN BE USED
   Walks each section and uses every control inside the diagrams and
   activity cards — taps buttons, drags sliders to both ends — and
   reports any JavaScript error that results. Also reports controls
   that visibly do nothing at all (a hint that an event never fired,
   which is a typical iOS symptom).
   ============================================================ */
for (const file of PAGES.filter((f) => f !== 'index.html')) {
  test(`3. controls respond: ${file}`, async ({ page, hasTouch }, info) => {
    test.setTimeout(480_000); // visits every section and uses every control, so it takes a while
    const problems = await loadStudyPage(page, file);
    await unlockEverything(page);
    const sections = await sectionList(page);
    const quiet = []; // controls that changed nothing — reported as notes, not failures

    for (let i = 0; i < sections.length; i++) {
      const { key, label } = sections[i];
      await openSection(page, i);
      const scope = page.locator('.section.active');

      // --- sliders ---
      const sliders = scope.locator('input[type=range]:visible');
      for (let n = 0; n < (await sliders.count()); n++) {
        const where = `${file} › "${label}" › slider #${n + 1} (${(await sliders.nth(n).getAttribute('id')) || 'no id'})`;
        const before = problems.length;
        const snap = await scope.innerHTML();
        // Set the slider the way a finger/mouse would: change value, then fire input + change.
        await sliders.nth(n).evaluate((el) => {
          const input = /** @type {HTMLInputElement} */ (el);
          const lo = input.min || '0', hi = input.max || '100';
          [hi, lo, String((Number(lo) + Number(hi)) / 2)].forEach((v) => {
            input.value = v;
            input.dispatchEvent(new Event('input', { bubbles: true }));
            input.dispatchEvent(new Event('change', { bubbles: true }));
          });
        });
        expect.soft(problems.slice(before), `${where}: errors when moved`).toEqual([]);
        if (snap === (await scope.innerHTML())) quiet.push(`${where}: moving it changed nothing on screen`);
      }

      // --- buttons ---
      // Buttons come and go as you use them (a correct answer disables its buttons, a
      // "Next" button leaves the section), so rather than counting them up front we
      // repeatedly pick the next untested, usable button, mark it, and use it.
      for (let guard = 0; guard < 30; guard++) {
        const text = await page.evaluate(() => {
          const sec = document.querySelector('.section.active');
          // A row of 4+ identical buttons (quiz answer options) all share one handler,
          // so testing the first two of each row is enough and keeps the run quick.
          const sameKind = (b) => [...b.parentElement.children].filter((c) => c.tagName === 'BUTTON' && c.className === b.className);
          const next = [...sec.querySelectorAll('.figure button, .card button')].find((b) =>
            !b.dataset.tested && !b.disabled && b.getClientRects().length > 0 && getComputedStyle(b).visibility !== 'hidden' &&
            !(sameKind(b).length >= 4 && sameKind(b).indexOf(b) >= 2) &&
            !b.closest('.pager, .lock-card') &&                       // page-to-page navigation
            !/reset all|erase|clear all progress|delete/i.test(b.innerText || ''));  // keep progress intact
          if (!next) return null;
          next.dataset.tested = '1';
          next.dataset.testTarget = '1';
          return (next.innerText || next.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 40);
        });
        if (text === null) break;
        const where = `${file} › "${label}" › button "${text || '(no text)'}"`;
        const before = problems.length;
        const btn = page.locator('[data-test-target="1"]');
        // Try up to 3 times. A tap can miss for a moment while the page is still shifting after the
        // previous tap; a real person just taps again. Only a button that stays untappable is a failure.
        let lastError = null;
        for (let attempt = 1; attempt <= 3; attempt++) {
          // Some activities redraw their buttons right after a tap, which replaces the button we picked.
          // The fresh copy gets picked up on the next pass, so a vanished button is not a failure.
          if ((await btn.count()) === 0) break;
          try {
            hasTouch ? await btn.tap({ timeout: 2500 }) : await btn.click({ timeout: 2500 });
            lastError = null;
            if (attempt > 1) info.annotations.push({ type: 'notes', description: `${where}: needed ${attempt} tries to tap (page was still moving)` });
            break;
          } catch (e) {
            lastError = e;
            await page.waitForTimeout(400);
          }
        }
        if (lastError) {
          const log = String(lastError.message).replace(/\x1b\[[0-9;]*m/g, '');
          const covered = /intercepts pointer events/.test(log);
          if (!covered && (await btn.count()) > 0 && !(await btn.isVisible().catch(() => false))) {
            // The button hid itself (e.g. a "Continue" button hides its box once used). Not a failure.
            info.annotations.push({ type: 'notes', description: `${where}: hid itself before it could be tapped again` });
            lastError = null;
          } else if (!covered && /not stable/.test(log) && (await btn.count()) > 0) {
            // Still shifting but not covered by anything: trigger its click handler directly so we still
            // learn whether the handler throws an error. A covered button is never excused this way.
            await btn.dispatchEvent('click').catch(() => {});
            info.annotations.push({ type: 'notes', description: `${where}: kept shifting, so its click handler was triggered directly` });
            lastError = null;
          }
        }
        if (lastError) {
          // Playwright's call log says what stopped the tap (e.g. "<div class=readout> intercepts pointer events").
          const lines = String(lastError.message).replace(/\x1b\[[0-9;]*m/g, '').split('\n').map((l) => l.replace(/^\s*-\s*/, '').trim()).filter(Boolean);
          const why = lines.find((l) => /intercepts pointer events|not visible|not stable|not enabled|outside of the viewport/.test(l)) || lines.slice(-3).join(' | ');
          expect.soft(null, `${where}: could not be ${hasTouch ? 'tapped' : 'clicked'} after 3 tries — ${why}`).toBeUndefined();
        }
        await page.evaluate(() => document.querySelectorAll('[data-test-target]').forEach((e) => e.removeAttribute('data-test-target'))).catch(() => {});
        expect.soft(problems.slice(before), `${where}: errors when ${hasTouch ? 'tapped' : 'clicked'}`).toEqual([]);
        // If a button took us to another section, come back so the loop stays on this one.
        const stillHere = await page.evaluate((k) => document.querySelector('.section.active').dataset.key === k, key);
        if (!stillHere) await openSection(page, i);
      }
    }

    if (quiet.length) info.annotations.push({ type: 'notes', description: quiet.join('\n') });
    expect.soft(problems, `${file}: errors seen during the whole run`).toEqual([]);
  });
}

/* ============================================================
   4. DRAG-AND-DROP ACTIVITIES
   Finds everything draggable (marked touch-action:none, the way these
   pages mark them), then drags each one onto a drop zone using TOUCH-
   style pointer events — the same events a finger produces on iOS.
   Reports any draggable that does not move or throws an error.
   ============================================================ */
for (const file of PAGES.filter((f) => f !== 'index.html')) {
  test(`4. drag and drop works: ${file}`, async ({ page }, info) => {
    // We are acting out a finger with scripted events, and the browser knows no real
    // finger is down, so it refuses "pointer capture" (a drag-tracking feature a real
    // touch does get). Make those calls harmless so only genuine problems surface.
    await page.addInitScript(() => {
      Element.prototype.setPointerCapture = function () {};
      Element.prototype.releasePointerCapture = function () {};
    });
    const problems = await loadStudyPage(page, file);
    await unlockEverything(page);
    const sections = await sectionList(page);
    let dragsTried = 0;

    for (let i = 0; i < sections.length; i++) {
      const { label } = sections[i];
      await openSection(page, i);

      const found = await page.evaluate((sel) => {
        const sec = document.querySelector('.section.active');
        const items = [...sec.querySelectorAll('*')].filter((e) => getComputedStyle(e).touchAction === 'none' && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden');
        const zones = [...sec.querySelectorAll(sel)].filter((z) => z.getClientRects().length > 0);
        items.forEach((e, n) => e.setAttribute('data-test-drag', String(n)));
        zones.forEach((e, n) => e.setAttribute('data-test-zone', String(n)));
        return { items: items.length, zones: zones.length };
      }, DROP_ZONES);
      if (!found.items) continue;
      const where = `${file} › "${label}"`;
      if (!found.zones) {
        info.annotations.push({ type: 'note', description: `${where}: ${found.items} draggable-styled item(s) but no drop area to drag onto (these are probably tap-to-place; test 3 taps them). If this activity SHOULD be draggable, add its drop-area selector to DROP_ZONES in compat.spec.js.` });
        continue;
      }

      const toTry = Math.min(found.items, 4);
      for (let n = 0; n < toTry; n++) {
        const before = problems.length;
        const result = await page.evaluate(async ({ n, zoneCount }) => {
          const item = document.querySelector(`[data-test-drag="${n}"]`);
          if (!item || item.getClientRects().length === 0) return { skipped: true };
          item.scrollIntoView({ block: 'center' });
          const startRect = item.getBoundingClientRect();
          const parentBefore = item.parentElement;
          // choose a drop zone that is not the item's current parent
          let zone = null;
          for (let z = 0; z < zoneCount; z++) {
            const cand = document.querySelector(`[data-test-zone="${z}"]`);
            if (cand && cand !== parentBefore && !item.contains(cand)) { zone = cand; break; }
          }
          if (!zone) return { skipped: true };
          zone.scrollIntoView({ block: 'center' });
          const s = item.getBoundingClientRect(), t = zone.getBoundingClientRect();
          const sx = s.left + s.width / 2, sy = s.top + s.height / 2;
          const tx = t.left + t.width / 2, ty = t.top + Math.min(t.height / 2, 40);
          const fire = (el, type, x, y) => el.dispatchEvent(new PointerEvent(type, {
            bubbles: true, cancelable: true, composed: true, pointerId: 7, pointerType: 'touch', isPrimary: true,
            clientX: x, clientY: y, buttons: type === 'pointerup' ? 0 : 1,
          }));
          const wait = (ms) => new Promise((r) => setTimeout(r, ms));
          fire(item, 'pointerdown', sx, sy);
          let sawGhost = false;
          for (let step = 1; step <= 8; step++) {
            await wait(16);
            fire(item, 'pointermove', sx + ((tx - sx) * step) / 8, sy + ((ty - sy) * step) / 8);
            if (document.querySelector('.dnd-ghost, .ghost, .dragging')) sawGhost = true;
          }
          fire(item, 'pointerup', tx, ty);
          await wait(120);
          return {
            sawGhost,
            moved: item.parentElement !== parentBefore || !document.contains(item) ||
              Math.abs(item.getBoundingClientRect().top - startRect.top) > 2 ||
              Math.abs(item.getBoundingClientRect().left - startRect.left) > 2,
          };
        }, { n, zoneCount: found.zones });

        if (result.skipped) continue;
        dragsTried++;
        expect.soft(problems.slice(before), `${where}: errors while dragging item #${n + 1}`).toEqual([]);
        expect.soft(result.moved || result.sawGhost, `${where}: dragging item #${n + 1} did nothing (no drag preview, item did not move)`).toBe(true);
      }
    }
    info.annotations.push({ type: 'drags tried', description: String(dragsTried) });
  });
}

/* ============================================================
   5. QUIZ AND "CAN YOU PREDICT IT?" BUTTONS
   Answers the first question card on each section that has one, to
   make sure feedback appears. These use the shared engine, so a
   failure here usually points at a shared-file problem.
   ============================================================ */
for (const file of PAGES.filter((f) => f !== 'index.html')) {
  test(`5. checkpoint answers give feedback: ${file}`, async ({ page, hasTouch }) => {
    const problems = await loadStudyPage(page, file);
    await unlockEverything(page);
    const sections = await sectionList(page);

    for (let i = 0; i < sections.length; i++) {
      await openSection(page, i);
      const opts = page.locator('.section.active [data-check] button.choice:visible');
      if (!(await opts.count())) continue;
      const where = `${file} › "${sections[i].label}"`;
      const before = problems.length;
      const html = await page.locator('.section.active').innerHTML();
      try {
        hasTouch ? await opts.first().tap({ timeout: 3000 }) : await opts.first().click({ timeout: 3000 });
      } catch (e) {
        expect.soft(null, `${where}: first answer option could not be selected — ${String(e.message).split('\n')[0]}`).toBeUndefined();
        continue;
      }
      expect.soft(problems.slice(before), `${where}: errors when answering`).toEqual([]);
      expect.soft(html !== (await page.locator('.section.active').innerHTML()), `${where}: choosing an answer changed nothing on screen`).toBe(true);
    }
  });
}

/* ============================================================
   6. PRIVATE BROWSING / BLOCKED STORAGE
   On iPhones, Safari's Private mode and some privacy settings block
   localStorage. The pages are meant to fall back to memory. This
   simulates that, and also a very small saved-data allowance.
   ============================================================ */
for (const file of PAGES) {
  test(`6. works when storage is blocked: ${file}`, async ({ page }, info) => {
    await page.addInitScript(() => {
      const boom = () => { throw new DOMException('The quota has been exceeded.', 'QuotaExceededError'); };
      Storage.prototype.setItem = boom;
      Storage.prototype.getItem = function () { return null; };
      Storage.prototype.removeItem = boom;
    });
    const problems = await loadStudyPage(page, file);
    expect.soft(problems, `${file}: errors when storage is blocked (${info.project.name})`).toEqual([]);
    await expect.soft(page.locator('body')).not.toBeEmpty();
    if (file !== 'index.html') {
      expect.soft(await page.locator('.section.active').count(), `${file}: nothing displayed when storage blocked`).toBe(1);
      // Navigating saves progress — that must not crash either.
      const n = (await sectionList(page)).length;
      if (n > 1) { await openSection(page, 1); }
      expect.soft(problems, `${file}: errors after navigating with storage blocked`).toEqual([]);
    }
  });
}

/* ============================================================
   7. DEEP LINKS
   A link like enzymes.html?s=m1s2 should open straight to that section.
   (iOS apps and in-app browsers sometimes mangle query strings.)
   ============================================================ */
for (const file of PAGES.filter((f) => f !== 'index.html')) {
  test(`7. ?s= links open the right section: ${file}`, async ({ page }) => {
    await page.goto('/' + file, { waitUntil: 'load' });
    const sections = await sectionList(page);
    const target = sections[Math.min(2, sections.length - 1)];
    const problems = watchProblems(page);
    await page.goto(`/${file}?s=${encodeURIComponent(target.key)}`, { waitUntil: 'load' });
    const active = await page.evaluate(() => (document.querySelector('.section.active') || {dataset: {}}).dataset.key);
    // A locked module legitimately shows its lock card but is still the active section.
    expect.soft(active, `${file}: ?s=${target.key} did not open that section`).toBe(target.key);
    expect.soft(problems, `${file}: errors opening a deep link`).toEqual([]);
  });
}

/* ============================================================
   8. HUB: SAVE / RESTORE PROGRESS FILE
   index.html lets students download a progress backup (a Blob + a
   temporary download link) and load one back (FileReader). iOS Safari
   treats downloads differently from desktop browsers, so make sure
   at least the in-page pieces exist and don't throw.
   ============================================================ */
test('8. hub: backup download and restore code paths exist', async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto('/index.html', { waitUntil: 'load' });
  const apis = await page.evaluate(() => ({
    blob: typeof Blob === 'function',
    objectUrl: typeof URL !== 'undefined' && typeof URL.createObjectURL === 'function',
    fileReader: typeof FileReader === 'function',
    downloadAttr: 'download' in document.createElement('a'),
  }));
  // Informational: shows what this browser supports. A `false` here is the clue to look at.
  test.info().annotations.push({ type: 'browser features', description: JSON.stringify(apis) });
  expect.soft(apis.blob && apis.objectUrl && apis.fileReader, 'this browser lacks Blob/URL/FileReader').toBe(true);
  expect.soft(problems).toEqual([]);
});

/* ============================================================
   9. BROWSER FINGERPRINT (informational)
   Prints which modern features each browser has, so a failure in one
   browser can be matched to a missing feature. Never fails.
   ============================================================ */
test('9. report browser features (informational)', async ({ page }, info) => {
  await page.goto('/index.html');
  const features = await page.evaluate(() => {
    const css = (p, v) => !!(window.CSS && CSS.supports && CSS.supports(p, v));
    return {
      userAgent: navigator.userAgent,
      viewport: innerWidth + 'x' + innerHeight,
      touchPoints: navigator.maxTouchPoints,
      pointerEvents: typeof PointerEvent === 'function',
      'css gap in flexbox': css('gap', '1px'),
      'css aspect-ratio': css('aspect-ratio', '1/1'),
      'css inset': css('inset', '0'),
      'css :has()': (() => { try { return CSS.supports('selector(:has(*))'); } catch (e) { return false; } })(),
      'css dvh units': css('height', '100dvh'),
      'css touch-action': css('touch-action', 'none'),
      'smooth scrolling': 'scrollBehavior' in document.documentElement.style,
      'optional chaining (?.)': (() => { try { return !!new Function('return ({}).a?.b === undefined')(); } catch (e) { return false; } })(),
      'localStorage usable': (() => { try { localStorage.setItem('__t', '1'); localStorage.removeItem('__t'); return true; } catch (e) { return false; } })(),
    };
  });
  info.annotations.push({ type: 'features', description: JSON.stringify(features, null, 2) });
  console.log(`[${info.project.name}]`, JSON.stringify(features));
});

/* ============================================================
   10. QUIZ GRADING, REVIEW LIST AND RESUME (enzymes as the sample)
   The quiz code lives in shared/engine.js, so one companion stands in
   for all of them. Checks that: an unfinished quiz survives a reload;
   Submit grades once and locks; missed concepts go on the review list
   and are only cleared by a later correct answer; and the three
   indicators (practice / assessment / review) are shown separately.
   ============================================================ */
test('10. quiz: resume after reload, submit once, review list', async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto('/enzymes.html?s=m1quiz', { waitUntil: 'load' });
  const sec = page.locator('.section[data-key="m1quiz"]');
  const n = await sec.locator('.q').count();
  // Pick a WRONG answer for every question.
  for (let i = 0; i < n; i++) {
    const pos = await page.evaluate((i) => {
      const wrap = document.querySelectorAll('.section[data-key="m1quiz"] .q')[i];
      const stem = wrap.querySelector('.q-stem').innerHTML;
      const q = POOL.find((x) => x.stem === stem);
      const want = (q.answer + 1) % q.options.length;
      return [...wrap.querySelectorAll('.choice')].findIndex((b) => b.innerHTML.indexOf(q.options[want]) > -1);
    }, i);
    await sec.locator('.q').nth(i).locator('.choice').nth(pos).click();
  }
  await page.reload({ waitUntil: 'load' });
  expect.soft(await sec.locator('.choice.picked').count(), 'answers were not restored after a reload').toBe(n);

  await sec.locator('.q-submit').click();
  await expect.soft(sec.locator('.q-submit')).toBeDisabled();
  await page.evaluate(() => document.querySelector('.section[data-key="m1quiz"] .q-submit').click());
  expect.soft(await sec.locator('.q-flag').count(), 'a second Submit added extra Flag buttons').toBe(n);

  const st = await page.evaluate(() => JSON.parse(localStorage.getItem('companion.enzymes.v1')));
  expect.soft(st.best.m1, 'a 0% submission should still count as complete').toBe(0);
  expect.soft(Object.keys(st.review).length, 'missed concepts were not queued for review').toBeGreaterThan(0);
  await expect.soft(sec.locator('.q-result .review-next')).toBeVisible();
  const strip = await sec.locator('.q-ind-row').innerText();
  expect.soft(strip).toMatch(/Completed/);
  expect.soft(strip).toMatch(/Best 0%/);
  expect.soft(strip).toMatch(/pending/);

  // A targeted round must ask about every queued concept.
  await sec.locator('.q-result .btn', { hasText: 'Practice the concepts' }).click();
  const asked = await page.evaluate(() => [...document.querySelectorAll('.section[data-key="m1quiz"] .q-stem')]
    .map((s) => POOL.find((q) => q.stem === s.innerHTML).area));
  for (const area of Object.keys(st.review)) expect.soft(asked, `targeted round skipped "${area}"`).toContain(area);
  expect.soft(problems).toEqual([]);
});

/* ============================================================
   11. HUB: AN UNFINISHED EXAM CAN BE RESUMED
   ============================================================ */
test('11. hub: unfinished exam resumes after reload', async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto('/index.html', { waitUntil: 'load' });
  // Flagged practice ignores the 100% unlock rule, so it is the quickest way into the exam runner.
  await page.evaluate(() => {
    localStorage.setItem('companion.enzymes.v1', JSON.stringify({ checks: {}, activities: {}, best: {}, flags: { 'ENZ-001': 1, 'ENZ-002': 2 } }));
    startFlaggedPractice(collectFlags());
  });
  await page.locator('.choice').first().click();
  await page.reload({ waitUntil: 'load' });
  await expect.soft(page.locator('.resume-banner')).toBeVisible();
  await page.locator('.resume-banner button', { hasText: 'Resume exam' }).click();
  await expect.soft(page.locator('.examtop')).toContainText('1 / 2');
  expect.soft(problems).toEqual([]);
});

/* ============================================================
   12. STUDENTS CAN MAKE THEIR OWN FLASHCARDS (enzymes as the sample)
   The flashcard code lives in shared/engine.js, so one companion stands
   in for all of them. Checks that a student can add a card, that the
   character counters update, that the card shows up in the deck,
   survives a reload, appears in the Study Hub's flashcards, and can be
   edited and deleted. Also checks that typing a card with the
   on-screen keyboard doesn't make the page scroll sideways.
   ============================================================ */
test('12. flashcards: make, keep, edit and delete your own cards', async ({ page }) => {
  const problems = watchProblems(page);
  page.on('dialog', (d) => d.accept()); // say "yes" to "Delete this card?"
  await page.goto('/enzymes.html?s=flashcards', { waitUntil: 'load' });
  const sec = page.locator('.section[data-key="flashcards"]');

  await sec.locator('#fcNewFront').fill('Km');
  await expect.soft(sec.locator('#fcFrontLeft'), 'the character counter did not update').toHaveText('2 / 150 characters');
  await sec.locator('#fcNewBack').fill('Substrate concentration at half of Vmax');
  await sec.locator('#fcAdd').click();
  await expect.soft(sec.locator('#fcFront')).toHaveText('Km');
  await expect.soft(sec.locator('.fc-mine')).toBeVisible();
  await expect.soft(sec.locator('.fc-myitem')).toHaveCount(1);

  await page.reload({ waitUntil: 'load' });
  await expect.soft(sec.locator('.fc-myitem'), 'your card was lost after a reload').toHaveCount(1);
  await sec.locator('.fc-deck-btn', { hasText: 'My cards' }).click();
  await expect.soft(sec.locator('#fcCount')).toHaveText('Card 1 of 1');

  await sec.locator('.fc-myitem button', { hasText: 'Edit' }).click();
  await sec.locator('#fcNewFront').fill('Michaelis constant (Km)');
  // A long word with no spaces must wrap, not push the card off the screen.
  await sec.locator('#fcNewBack').fill('Substrate concentration at half of Vmax ' + 'x'.repeat(80));
  await sec.locator('#fcAdd').click();
  await expect.soft(sec.locator('.fc-myfront')).toHaveText('Michaelis constant (Km)');

  const wide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect.soft(wide, 'the flashcard maker makes the page scroll sideways').toBeLessThanOrEqual(2);

  // The Study Hub shows the student's own card in its flashcard deck.
  await page.goto('/index.html', { waitUntil: 'load' });
  await page.evaluate(() => setView('cards')); // on a phone the hub menu is folded away
  await page.locator('.seg button', { hasText: 'Only cards I made' }).click();
  await page.locator('button', { hasText: 'Start the deck' }).click();
  await expect.soft(page.locator('.fcterm'), 'your card is not in the hub deck').toHaveText('Michaelis constant (Km)');
  await expect.soft(page.locator('.fctag')).toContainText('Your card');
  const hubWide = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect.soft(hubWide, 'a long card makes the hub scroll sideways').toBeLessThanOrEqual(2);
  await page.goto('/enzymes.html?s=flashcards', { waitUntil: 'load' });
  await sec.locator('.fc-deck-btn', { hasText: 'My cards' }).click();

  await sec.locator('.fc-myitem button', { hasText: 'Delete' }).click();
  await expect.soft(sec.locator('.fc-myitem')).toHaveCount(0);
  await expect.soft(sec.locator('#fcCount')).toHaveText('No cards');
  expect.soft(problems).toEqual([]);
});

/* ============================================================
   13. GENERATED QUESTIONS HAVE CORRECT ANSWER KEYS (amino acids 3.3)
   The "annotate a peptide" activity builds a new peptide every round,
   so its answer key is calculated, not typed in. Build several hundred
   rounds and check every key against the rules it is meant to teach:
   n residues have n - 1 peptide bonds; proline is never first (the
   question asks about the bond BEFORE proline); the "positive side
   chain" answer is Lys or Arg; every answer is one of its choices.
   ============================================================ */
test('13. amino acids: generated peptide questions are keyed correctly', async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto('/aminoacids.html', { waitUntil: 'load' });
  const errors = await page.evaluate(() => {
    const out = [];
    for (let round = 0; round < 400; round++) {
      const items = makeTerminiSet();
      const names = items[0].q.replace(/<[^>]+>/g, '').replace(/^In /, '').split(',')[0].split('&ndash;');
      const seq = names.join('-');
      items.forEach((it, i) => {
        if (it.opts.indexOf(it.a) < 0) out.push(seq + ': answer to question ' + (i + 1) + ' is not one of its choices');
        if (new Set(it.opts).size !== it.opts.length) out.push(seq + ': question ' + (i + 1) + ' repeats a choice');
      });
      if (items[0].a !== names[0]) out.push(seq + ': wrong N-terminus key');
      if (items[1].a !== names[names.length - 1]) out.push(seq + ': wrong C-terminus key');
      if (items[2].a !== NUM_WORDS[names.length - 1]) out.push(seq + ': ' + names.length + ' residues keyed as ' + items[2].a + ' bonds');
      if (names.indexOf('Pro') < 1) out.push(seq + ': proline is missing or first, so there is no bond before it');
      if (['Lys', 'Arg'].indexOf(items[4].a) < 0) out.push(seq + ': positive side chain keyed as ' + items[4].a);
    }
    return Array.from(new Set(out)).slice(0, 20);
  });
  expect.soft(errors, 'generated peptide questions with a wrong key').toEqual([]);
  expect.soft(problems).toEqual([]);
});

/* ============================================================
   14. Km CHECKPOINT KEEPS ITS ID AND ANSWER POSITION (enzymes c6)
   c6 was reworded so it asks what the rate curve shows (half speed at
   less substrate) instead of claiming "tighter binding". Saved progress
   refers to c6 and its correct option, so both must stay put.
   ============================================================ */
test('14. enzymes: Km checkpoint c6 keeps its id and keyed position', async ({ page }) => {
  await page.goto('/enzymes.html', { waitUntil: 'load' });
  const c6 = await page.evaluate(() => CHECKPOINTS.c6);
  expect.soft(c6 && c6.answer, 'c6 is missing or its correct option moved').toBe(0);
  expect.soft(c6.options[0]).toMatch(/half-maximal velocity at a lower substrate concentration/);
  expect.soft(c6.options.join(' '), 'c6 still keys "tighter binding"').not.toMatch(/tight/i);
});

/* ============================================================
   15. "BUILD IT YOURSELF" CAN BE FINISHED WITH ONLY A KEYBOARD
   A fresh student uses Tab to reach the four bond pickers, arrow keys
   to choose a label for each, and Enter on "Check placement". The
   activity must then count as done (it gates the section).
   ============================================================ */
test('15. amino acids: the alpha-carbon builder works with only a keyboard', async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto('/aminoacids.html?s=m1s1', { waitUntil: 'load' });
  // Tab from the top of the page until a bond picker has focus.
  let reached = false;
  for (let i = 0; i < 400 && !reached; i++) {
    await page.keyboard.press('Tab');
    reached = await page.evaluate(() => !!(document.activeElement && document.activeElement.closest && document.activeElement.closest('#baaPicks')));
  }
  expect(reached, 'Tab never reaches the bond pickers').toBe(true);
  const slotOf = () => page.evaluate(() => document.activeElement.dataset.slot);
  expect.soft(await slotOf()).toBe('left');
  // Option order is: (empty), H2N, COOH, H, R, ... Fill bottom first so that
  // arrowing past a label never pulls one already placed on another bond.
  for (let t = 0; t < 3; t++) await page.keyboard.press('Tab');
  expect.soft(await slotOf()).toBe('bottom');
  const plan = [['bottom', 4], ['top', 3], ['right', 2], ['left', 1]];
  for (let p = 0; p < plan.length; p++) {
    if (p > 0) await page.keyboard.press('Shift+Tab');
    expect.soft(await slotOf()).toBe(plan[p][0]);
    for (let k = 0; k < plan[p][1]; k++) await page.keyboard.press('ArrowDown');
  }
  const placed = await page.evaluate(() => {
    const o = {};
    document.querySelectorAll('.baa-slot').forEach((s) => { const p = s.querySelector('.dnd-pill'); o[s.dataset.slot] = p ? p.dataset.val : null; });
    return o;
  });
  expect.soft(placed, 'the keyboard choices did not place the labels').toEqual({ left: 'NH2', right: 'COOH', top: 'H', bottom: 'R' });
  // Tab on to the Check button and press Enter.
  let onCheck = false;
  for (let i = 0; i < 10 && !onCheck; i++) {
    await page.keyboard.press('Tab');
    onCheck = await page.evaluate(() => document.activeElement && document.activeElement.id === 'baaCheck');
  }
  expect.soft(onCheck, 'Tab does not reach "Check placement"').toBe(true);
  await page.keyboard.press('Enter');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('companion.aminoacids.v1') || '{}'));
  expect.soft(saved.activities && saved.activities.buildaa && saved.activities.buildaa.done, 'the activity was not credited').toBe(true);
  expect.soft(problems).toEqual([]);
});

/* ============================================================
   16. HUB: A REAL BACKUP ROUND TRIP, AND A RESTORE THAT FAILS PART-WAY
   Downloads a backup through the page, then loads that same file into
   a brand-new browser profile. First with one storage write made to
   fail: the hub must NOT say "Progress restored", must name what needs
   a retry, and must not reload. Then a retry that works.
   ============================================================ */
test('16. hub: backup file round trip, including a failed write', async ({ page, browser }) => {
  const problems = watchProblems(page);
  const seeded = { checks: { c1: true }, activities: {}, best: { m1: 75 }, flags: {}, review: {} };
  await page.goto('/index.html', { waitUntil: 'load' });
  await page.evaluate((s) => localStorage.setItem('companion.enzymes.v1', JSON.stringify(s)), seeded);
  await page.reload({ waitUntil: 'load' });
  await page.evaluate(() => setView('backup'));
  const [download] = await Promise.all([
    page.waitForEvent('download'),
    page.getByRole('button', { name: 'Download backup file' }).click(),
  ]);
  const file = test.info().outputPath('backup.json');
  await download.saveAs(file);

  // A fresh browser profile: same device settings, empty storage.
  const { defaultBrowserType, ...device } = test.info().project.use;
  const fresh = await browser.newContext(device);
  const p2 = await fresh.newPage();
  const problems2 = watchProblems(p2);
  p2.on('dialog', (d) => d.accept());
  const hubUrl = new URL('/index.html', page.url()).href;
  await p2.goto(hubUrl, { waitUntil: 'load' });
  await p2.evaluate(() => setView('backup'));
  await p2.locator('input[type=file]').setInputFiles(file);

  // Make the enzymes write fail, as a full or blocked storage would.
  await p2.evaluate(() => {
    window.__noReload = true;
    const real = Storage.prototype.setItem;
    window.__realSetItem = real;
    Storage.prototype.setItem = function (k, v) {
      if (k === 'companion.enzymes.v1') throw new Error('QuotaExceededError (simulated)');
      return real.call(this, k, v);
    };
  });
  await p2.getByRole('button', { name: /Replace my progress/ }).click();
  await expect.soft(p2.locator('.restore-result'), 'no message about the failed write').toContainText(/Enzymes/);
  await expect.soft(p2.locator('#toast')).not.toContainText('Progress restored');
  await p2.waitForTimeout(1200);
  expect.soft(await p2.evaluate(() => window.__noReload), 'the hub reloaded after a failed restore').toBe(true);
  expect.soft(await p2.evaluate(() => localStorage.getItem('companion.enzymes.v1'))).toBeNull();

  // Retry with storage working again: now it restores and reloads.
  await p2.evaluate(() => { Storage.prototype.setItem = window.__realSetItem; });
  await Promise.all([
    p2.waitForEvent('load'),
    p2.getByRole('button', { name: /Replace my progress/ }).click(),
  ]);
  const restored = await p2.evaluate(() => JSON.parse(localStorage.getItem('companion.enzymes.v1') || 'null'));
  expect.soft(restored && restored.best && restored.best.m1, 'the quiz score did not survive the round trip').toBe(75);
  await fresh.close();
  expect.soft(problems).toEqual([]);
  expect.soft(problems2).toEqual([]);
});

/* ============================================================
   17. VISITING HOME DOES NOT LOSE THE STUDENT'S PLACE
   Open a study section, then go to Home twice (with a reload between).
   Home must keep offering "Continue" to that section, not "Start the
   first module". A direct ?s= link to another section moves the place.
   ============================================================ */
test('17. resume: Home keeps offering Continue to the last section', async ({ page }) => {
  const problems = watchProblems(page);
  await page.goto('/enzymes.html', { waitUntil: 'load' });
  const target = await page.evaluate(() => FLOW.filter((f) => f.key !== 'home')[2]);
  await page.goto('/enzymes.html?s=' + encodeURIComponent(target.key), { waitUntil: 'load' });
  const cta = page.locator('.section[data-key="home"] .ch-btn-main');
  for (let visit = 1; visit <= 2; visit++) {
    await page.evaluate(() => goTo(0)); // Home
    await page.goto('/enzymes.html', { waitUntil: 'load' }); // come back later
    await expect.soft(cta, 'Home forgot where the student was (visit ' + visit + ')').toHaveAttribute('data-go', target.key);
  }
  const other = await page.evaluate(() => FLOW.filter((f) => f.key !== 'home')[1].key);
  await page.goto('/enzymes.html?s=' + encodeURIComponent(other), { waitUntil: 'load' });
  await page.goto('/enzymes.html', { waitUntil: 'load' });
  await expect.soft(cta, 'a ?s= link did not update the place to continue from').toHaveAttribute('data-go', other);
  expect.soft(problems).toEqual([]);
});

/* ============================================================
   24. A MISS STAYS QUEUED UNTIL ITS OWN LESSON IS REASSESSED
   Amino Acids' "Post-translational modifications" area spans two
   lessons. A miss queued for one lesson must not be cleared by a
   perfect quiz that never asked about that lesson, and must clear
   once a quiz answers that lesson's questions correctly.
   ============================================================ */
test('24. review queue: a right answer elsewhere does not clear a missed lesson', async ({ page }) => {
  const AREA = 'Post-translational modifications';
  /* The quiz draws its questions at random, so the queued miss is chosen
     after the quiz appears: a question from this area that the quiz did
     NOT ask. "elsewhere" moves its lesson to one this quiz never covers;
     otherwise it shares a lesson with a question the quiz did ask. */
  async function perfectQuiz(elsewhere) {
    await page.goto('/aminoacids.html?s=m5home');
    await page.evaluate(() => { state.review = {}; saveState(); });
    await page.goto('/aminoacids.html?s=m5quiz');
    return page.evaluate(({ area, elsewhere }) => {
      const sec = document.querySelector('.section[data-key="m5quiz"]');
      const shown = [...sec.querySelectorAll('.q')].map((w) => POOL.find((x) => w.textContent.indexOf(x.stem) > -1));
      const askedHere = shown.find((q) => q.area === area);
      const missed = POOL.find((q) => q.area === area && shown.indexOf(q) < 0);
      MANIFEST.questionSection[missed.id] = elsewhere ? 'm4s2' : lessonFor(askedHere);
      state.review = {}; state.review[area] = { ts: 1, quiz: 'm5', ids: [missed.id] };
      sec.querySelectorAll('.q').forEach((w, i) => {
        const q = shown[i];
        [...w.querySelectorAll('.choice')].find((b) => b.textContent.indexOf(q.options[q.answer]) > -1).click();
      });
      [...sec.querySelectorAll('button')].find((b) => /Submit/.test(b.textContent)).click();
      return { entry: state.review[area], id: missed.id };
    }, { area: AREA, elsewhere });
  }
  const kept = await perfectQuiz(true);
  expect(kept.entry && kept.entry.ids, 'a miss about an unasked lesson was cleared').toEqual([kept.id]);
  const cleared = await perfectQuiz(false);
  expect(cleared.entry, 'a lesson answered correctly should leave the queue').toBeUndefined();
});

/* ============================================================
   25. HUB: THE ADAPTIVE PREVIEW PROMISES ONLY WHAT THE ROUND ASKS
   Seeds several weak hub areas, one of which has only integration
   questions, then asks for a concept-only round. That area must be
   listed as excluded with a reason, and every area the preview does
   promise must appear in the round, even with one question slot.
   ============================================================ */
test('25. hub: adaptive preview and round agree', async ({ page }) => {
  await page.goto('/index.html');
  const r = await page.evaluate(() => {
    const areas = ['Clinical and pharmacologic integration', 'Ionization, pH and charge', 'Structure and function across proteins',
      'Catalysis and kinetics in context', 'Cooperativity and allosteric control', 'Signal amplification and control', 'Membranes, gradients and energy'];
    H.history = [{ ts: Date.now(), mode: 'normal', items: [], byArea: areas.reduce((o, a) => { o['hub::' + a] = { got: 0, total: 3 }; return o; }, {}) }];
    const conceptOnly = planAdaptive({ topics: ['hub'], levels: ['concept'], count: 8, preferUnseen: true, priority: [] });
    let missing = 0;
    [8, 3, 1].forEach((count) => {
      for (let t = 0; t < 10; t++) {
        const built = buildAdaptive({ topics: ['hub'], levels: [], count: count, preferUnseen: true, priority: [] });
        if (built.items.length > count) missing += 100;
        built.areas.forEach((e) => { if (!built.items.some((x) => x.topic === e.topic && x.q.area === e.area)) missing++; });
      }
    });
    /* Seven weak areas: a long round promises six and says the seventh
       may still come up; a short round says more questions would help. */
    const big = planAdaptive({ topics: ['hub'], levels: [], count: 40, preferUnseen: true, priority: [] });
    const small = planAdaptive({ topics: ['hub'], levels: [], count: 3, preferUnseen: true, priority: [] });
    const first = planAdaptive({ topics: ['hub'], levels: [], count: 8, preferUnseen: true, priority: ['hub::Membranes, gradients and energy'] }).targets[0].area;
    return {
      excluded: conceptOnly.skipped.filter((x) => x.e.area === 'Clinical and pharmacologic integration').map((x) => x.why),
      promisedClinical: conceptOnly.targets.some((e) => e.area === 'Clinical and pharmacologic integration'),
      missing: missing, first: first,
      big: { n: big.targets.length, rest: big.skipped.map((x) => [!!x.chance, x.why]) },
      small: { n: small.targets.length, rest: small.skipped.map((x) => [!!x.chance, x.why]) },
    };
  });
  expect(r.promisedClinical, 'a concept-only round promised an integration-only area').toBe(false);
  expect(r.excluded.join(' '), 'the excluded area needs a reason').toMatch(/no concept questions/);
  expect(r.missing, 'a promised target was missing from the round').toBe(0);
  expect(r.first, "this attempt's own miss should come first").toBe('Membranes, gradients and energy');
  expect(r.big.n, 'a long round promises the target limit').toBe(6);
  expect(r.big.rest.length).toBe(1);
  expect(r.big.rest[0][0], 'past the target limit an area may still come up').toBe(true);
  expect(r.big.rest[0][1], 'more questions cannot lift the target limit').not.toMatch(/Raise/);
  expect(r.small.n).toBe(3);
  expect(r.small.rest.every((x) => x[0] && /Raise the number of questions/.test(x[1])), 'a short round should suggest more questions').toBe(true);
});
