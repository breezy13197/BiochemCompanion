#!/usr/bin/env node
// Checks proposed color schemes for a new companion: are the text colors
// readable, and is the scheme clearly different from every companion's?
//
// Usage (from the project folder):
//   node .claude/skills/new-companion/scripts/color-check.js
//       with nothing after it: lists every companion's colors now in use
//
//   node .claude/skills/new-companion/scripts/color-check.js \
//     "Petrol / Apricot=#1D5E6E,#E5F1F3,#A4501A,#FCEEE3" \
//     "Name=primaryInk,primarySoft,accentInk,accentSoft" ...
//       checks each scheme (one quoted argument per scheme)
//
// For each scheme give four colors (hex, like #1D5E6E):
//   primaryInk   the dark main color. Used for buttons with white lettering,
//                text in the topic color, and (in most companions) fills.
//                It becomes --green-ink and usually --green too.
//   primarySoft  the very light tint behind current/selected items (--green-soft).
//   accentInk    the second ("highlight") color, dark enough for text (--accent2-ink).
//   accentSoft   its light tint, for highlight boxes (--accent2-soft).
// The accent pair can be left off to check a one-color scheme.
//
// What it checks, and why:
//   - 4.5:1 contrast for primaryInk on white and on primarySoft. That is the
//     standard for readable text, and test 18 in tests/a11y.spec.js fails a
//     companion below it. (White lettering on a primaryInk button is the
//     same pair as primaryInk on white.)
//   - 4.5:1 for accentInk on white and on accentSoft, for the same reason.
//   - How far each main color's hue is from every companion's main color
//     (and from integration's coral), in degrees around the color wheel.
//     Under 25 degrees, with similar lightness, reads as "the same color" to
//     a student flipping between companions.
//
// It only reads files. It never changes anything.

const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..', '..', '..', '..');

/* ------------------------------------------------------------ color math */
function parseHex(h) {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(h).trim());
  if (!m) return null;
  let s = m[1];
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
}
function luminance(rgb) {
  const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}
function hsl(rgb) {
  const [r, g, b] = rgb.map((v) => v / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2;
  if (max === min) return { h: 0, s: 0, l };
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h;
  if (max === r) h = (g - b) / d + (g < b ? 6 : 0);
  else if (max === g) h = (b - r) / d + 2;
  else h = (r - g) / d + 4;
  return { h: h * 60, s, l };
}
const hueGap = (a, b) => { const d = Math.abs(a - b) % 360; return d > 180 ? 360 - d : d; };
const WHITE = [255, 255, 255];

/* A rough color name for a hue, so the output is readable without a swatch. */
function hueName(c) {
  if (c.s < 0.15) return 'gray';
  const h = c.h;
  const names = [[15, 'red'], [40, 'orange'], [65, 'gold/yellow'], [90, 'olive/yellow-green'], [165, 'green'],
    [185, 'teal'], [205, 'cyan-blue'], [235, 'blue'], [260, 'indigo'], [290, 'violet/purple'], [330, 'magenta/plum'], [360, 'crimson/red']];
  return names.find(([max]) => h < max)[1];
}

/* ------------------------------------------- colors already in use */
function cssVar(text, name) {
  const m = new RegExp(`${name.replace(/-/g, '\\-')}\\s*:\\s*(#[0-9a-fA-F]{3,6})\\b`).exec(text);
  return m ? m[1] : null;
}
function existingSchemes() {
  const shared = fs.readFileSync(path.join(root, 'shared', 'styles.css'), 'utf8');
  const out = [];
  fs.readdirSync(path.join(root, 'banks')).filter((f) => f.endsWith('.manifest.js')).sort().forEach((f) => {
    const topic = f.replace(/\.manifest\.js$/, '');
    const page = path.join(root, topic + '.html');
    if (!fs.existsSync(page)) return;
    // Only the page's own <style> block, so colors drawn in figures don't count.
    const html = fs.readFileSync(page, 'utf8');
    const style = (html.match(/<style>[\s\S]*?<\/style>/) || [''])[0];
    const ink = cssVar(style, '--green-ink') || cssVar(shared, '--green-ink');
    const main = cssVar(style, '--green') || cssVar(shared, '--green');
    const soft = cssVar(style, '--green-soft') || cssVar(shared, '--green-soft');
    const acc = cssVar(style, '--accent2');
    out.push({ topic, ink, main, soft, accent: acc });
  });
  return out;
}

/* -------------------------------------------------------------- output */
const pad = (s, n) => String(s).padEnd(n);
const ratio = (r) => r.toFixed(2) + ':1';

function listExisting(list) {
  console.log('\nColors in use now (read from each page\'s <style> block):\n');
  console.log(pad('companion', 14) + pad('main', 10) + pad('ink', 10) + pad('soft', 10) + pad('hue', 7) + pad('looks like', 20) + 'second color');
  list.forEach((c) => {
    const h = hsl(parseHex(c.main));
    console.log(pad(c.topic, 14) + pad(c.main, 10) + pad(c.ink, 10) + pad(c.soft, 10) + pad(Math.round(h.h) + '°', 7) + pad(hueName(h), 20) + (c.accent || '-'));
  });
  console.log('\nCLAUDE.md ("Color Scheme") names these in words; the hex values above are what the pages really use.');
}

function checkScheme(arg, list) {
  const eq = arg.indexOf('=');
  const name = eq > 0 ? arg.slice(0, eq).trim() : '(unnamed)';
  const parts = (eq > 0 ? arg.slice(eq + 1) : arg).split(',').map((s) => s.trim()).filter(Boolean);
  console.log(`\n=== ${name}`);
  if (parts.length !== 2 && parts.length !== 4) {
    console.log('  Give 2 or 4 colors: primaryInk,primarySoft[,accentInk,accentSoft]');
    return false;
  }
  const rgb = parts.map(parseHex);
  if (rgb.some((x) => !x)) { console.log('  One of these is not a hex color: ' + parts.join(', ')); return false; }
  let ok = true;
  const pair = (label, a, b, need) => {
    const r = contrast(a, b);
    const pass = r >= need;
    if (!pass) ok = false;
    console.log(`  ${pass ? 'PASS' : 'FAIL'}  ${pad(label, 44)}${pad(ratio(r), 9)}(needs ${need}:1)`);
  };
  pair(`primary ink ${parts[0]} on white`, rgb[0], WHITE, 4.5);
  pair(`primary ink ${parts[0]} on its soft ${parts[1]}`, rgb[0], rgb[1], 4.5);
  if (parts.length === 4) {
    pair(`accent ink ${parts[2]} on white`, rgb[2], WHITE, 4.5);
    pair(`accent ink ${parts[2]} on its soft ${parts[3]}`, rgb[2], rgb[3], 4.5);
    const between = contrast(rgb[0], rgb[2]);
    const hg = hueGap(hsl(rgb[0]).h, hsl(rgb[2]).h);
    console.log(`  note  primary vs accent: ${Math.round(hg)}° apart in hue, contrast ${ratio(between)}` +
      (hg < 40 ? '  (close: the two tones may not read as two different colors)' : ''));
  }

  // Distance from colors already in use.
  const candidates = [{ label: 'primary', c: hsl(rgb[0]) }];
  if (parts.length === 4) candidates.push({ label: 'accent', c: hsl(rgb[2]) });
  const taken = [];
  list.forEach((e) => {
    taken.push({ who: e.topic, hex: e.main });
    if (e.accent) taken.push({ who: e.topic + ' (second color)', hex: e.accent });
  });
  candidates.forEach(({ label, c }) => {
    const near = taken.map((t) => {
      const tc = hsl(parseHex(t.hex));
      return { ...t, gap: (tc.s < 0.15 || c.s < 0.15) ? (Math.abs(tc.l - c.l) < 0.15 ? 0 : 180) : hueGap(c.h, tc.h), dl: Math.abs(tc.l - c.l) };
    }).sort((a, b) => a.gap - b.gap);
    // Too close = similar hue AND similar lightness to ANY color in use, not
    // just the nearest hue (a nearer hue can differ in lightness and hide a clash).
    const clash = near.find((t) => t.gap < 25 && t.dl < 0.2);
    const n = clash || near[0];
    const tooClose = !!clash;
    if (tooClose && label === 'primary') ok = false;
    console.log(`  ${tooClose ? (label === 'primary' ? 'FAIL' : 'WARN') : 'PASS'}  ${label} ${Math.round(c.h)}° (${hueName(c)}): nearest in use is ${n.who} ${n.hex}, ` +
      `${Math.round(n.gap)}° away` + (tooClose ? ' -- too similar' : ''));
  });
  // Rose is the shared "wrong answer" color; a red main color can blur that signal.
  const roseGap = hueGap(hsl(rgb[0]).h, hsl(parseHex('#D4536B')).h);
  if (roseGap < 20 && hsl(rgb[0]).s > 0.3) console.log(`  note  primary is ${Math.round(roseGap)}° from the rose used for wrong answers (#D4536B); make sure "wrong" still stands out.`);
  console.log(`  ${ok ? 'Usable.' : 'Not usable as is: adjust the colors marked FAIL.'}`);
  return ok;
}

const list = existingSchemes();
const args = process.argv.slice(2);
listExisting(list);
if (!args.length) {
  console.log('\nTo check a scheme: node .claude/skills/new-companion/scripts/color-check.js "Name=#ink,#soft,#accentInk,#accentSoft"\n');
  process.exit(0);
}
const results = args.map((a) => checkScheme(a, list));
console.log('');
process.exit(results.every(Boolean) ? 0 : 1);
