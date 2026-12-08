#!/usr/bin/env node
// Shows which kinds of hands-on activity every companion already uses.
//
// Usage (from the project folder):
//   node .claude/skills/new-companion/scripts/activity-inventory.js           summary table
//   node .claude/skills/new-companion/scripts/activity-inventory.js --list    also every activity, one per line
//
// Why: CLAUDE.md ("SubModule Activities") asks for a variety of activity
// types across modules AND across companions. This shows what is already
// common, so a new companion can lean on the less-used kinds, before any
// activity is planned.
//
// How it works: in this project every page writes its own activities (there
// is no shared library of activity types), so the type has to be read from
// the code. For each activity named in a manifest, it looks at that section
// of the page plus the page code near where the activity is saved, and looks
// for telltale signs (a slider, drag handling, text boxes, "predict", ...).
// It is a best guess: use --list to see each one, and open the page when a
// label looks wrong.
//
// It only reads files. It never changes anything.

const fs = require('fs');
const path = require('path');
const vm = require('vm');

const root = path.resolve(__dirname, '..', '..', '..', '..');

/* The kinds, in the order they win when an activity shows several signs.
   `test` gets the activity's own text (section markup + nearby code). */
const KINDS = [
  { k: 'slider',  label: 'change a variable, watch the effect (slider)', test: (t) => /type\s*=\s*["']?range|type\s*:\s*["']range/.test(t) },
  { k: 'order',   label: 'put steps in order', test: (t) => /ord-item|seq-slot|\b(in|the)\s+(correct|right)\s+order\b|\breorder|move(Up|Down)\b|\bsequence\b/i.test(t) },
  { k: 'build',   label: 'build or assemble a structure', test: (t) => /\b(build|assemble|construct)(s|ing)?\b/i.test(t) && /dragify|SlotBoard|-slot\b|data-zone|pointerdown|\.place|tap a/i.test(t) },
  { k: 'drag',    label: 'drag / sort into groups or slots', test: (t) => /dragify|Sorter\s*\(|SlotBoard\s*\(|pointerdown|draggable|dnd[A-Z_-]|data-zone|-slot\b|\bbins?\b/i.test(t) },
  { k: 'fill',    label: 'type or choose a word (fill in the blank)', test: (t) => /<input[^>]*type\s*=\s*["']?(text|number)|<select\b|createElement\(\s*['"]select|datalist/i.test(t) },
  { k: 'predict', label: 'predict first, then see what happens', test: (t) => /\bpredict(ion|ed|s)?\b/i.test(t) },
  { k: 'case',    label: 'case or scenario to work through', test: (t) => /\b(patient|case|scenario|detective|diagnos\w*)\b/i.test(t) },
  { k: 'toggle',  label: 'switch conditions on and off', test: (t) => /aria-pressed|\btoggle|\bswitch(es)?\b/i.test(t) },
  { k: 'figure',  label: 'clickable figure or diagram', test: (t) => /createElementNS|<svg\b|\bS\(\s*['"](circle|path|rect|g)\b/i.test(t) && /click/i.test(t) },
  { k: 'choose',  label: 'pick an answer for each item', test: () => true },
];

function loadManifest(file) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  try { vm.runInContext(fs.readFileSync(file, 'utf8'), ctx); } catch (e) { return null; }
  return ctx.MANIFEST || null;
}

/* A line at the left margin that starts a new top-level block of code. */
const BLOCK_START = /^(\/\*|\/\/\s*[-=]{3}|function\s|var\s|\(function)/;

/* The lines of the top-level block around lines[from..to]: back to where
   the block starts, forward to where the next one starts. */
function blockAround(lines, first, last, maxBack, maxForward) {
  let from = first, to = last;
  for (let i = first - 1; i >= Math.max(0, first - maxBack); i--) { from = i; if (BLOCK_START.test(lines[i])) break; }
  for (let i = last + 1; i < Math.min(lines.length, last + maxForward); i++) { if (BLOCK_START.test(lines[i])) break; to = i; }
  return lines.slice(from, to + 1).join('\n');
}

/* The page code that runs one activity. Starts from the lines that save
   it (state.activities.<name>, actSave('<name>', ...), a builder given
   name:'<name>'); if there are none, from any line of page code that
   writes the name in quotes (var NAME = '<name>', seqActivity(host,
   '<name>', ...)). Takes the whole top-level block around those lines,
   plus the body of any page function those lines call (pages often run
   several activities through one helper, such as seqActivity, and the
   helper is where the dragging or slider lives). Then adds the markup of
   every element that code looks up by id. So the activity's own controls
   are read, but the rest of the lesson (and its "Can you predict it?"
   checkpoints) is not. */
function activityText(lines, html, name, scriptStart) {
  const esc = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const saveRe = new RegExp(`activities\\.${esc}\\b|activities\\[['"]${esc}['"]\\]|\\w*[Ss]ave\\w*\\(\\s*['"]${esc}['"]|\\bname\\s*:\\s*['"]${esc}['"]`);
  const quotedRe = new RegExp(`['"]${esc}['"]`);
  const isCode = (l, i) => i > scriptStart && !/data-key=|data-check=/.test(l);
  let hits = [];
  lines.forEach((l, i) => { if (isCode(l, i) && saveRe.test(l)) hits.push(i); });
  if (!hits.length) lines.forEach((l, i) => { if (isCode(l, i) && quotedRe.test(l)) hits.push(i); });
  if (!hits.length) return '';
  let code = blockAround(lines, Math.min(...hits), Math.max(...hits), 200, 250);
  const called = new Set();
  hits.forEach((i) => lines[i].replace(/\b([A-Za-z_$][\w$]*)\s*\(/g, (m, f) => called.add(f)));
  // A call that spans several lines names the activity on its last line
  // (`], 'insulin');`), so also take calls that start a statement in the block.
  code.split('\n').forEach((l) => { const m = /^\s*([A-Za-z_$][\w$]*)\s*\(/.exec(l); if (m) called.add(m[1]); });
  called.forEach((f) => {
    const at = lines.findIndex((l) => new RegExp(`^\\s*function\\s+${f.replace(/\$/g, '\\$')}\\s*\\(`).test(l));
    if (at >= 0) code += '\n' + blockAround(lines, at, at, 0, 200);
  });
  const ids = new Set();
  code.replace(/(?:getElementById|\$id|querySelector(?:All)?)\(\s*['"]#?([\w-]+)['"]/g, (m, id) => ids.add(id));
  code.replace(/\b(?:host|el|root|box|wrap)\s*:\s*['"]([\w-]+)['"]/g, (m, id) => ids.add(id));
  let markup = '';
  ids.forEach((id) => {
    const at = html.indexOf(`id="${id}"`);
    if (at >= 0) markup += html.slice(Math.max(0, html.lastIndexOf('<', at)), at + 600) + '\n';
  });
  return code + '\n' + markup;
}

function classify(text) {
  const signs = KINDS.filter((x) => x.k !== 'choose' && x.test(text)).map((x) => x.k);
  return { kind: signs[0] || 'choose', signs };
}

const manifests = fs.readdirSync(path.join(root, 'banks'))
  .filter((f) => f.endsWith('.manifest.js'))
  .sort();

const rows = [];
const all = [];
manifests.forEach((mf) => {
  const MANIFEST = loadManifest(path.join(root, 'banks', mf));
  if (!MANIFEST) return;
  const topic = mf.replace(/\.manifest\.js$/, '');
  const pageFile = path.join(root, MANIFEST.file || topic + '.html');
  const html = fs.existsSync(pageFile) ? fs.readFileSync(pageFile, 'utf8') : '';
  const lines = html.split('\n');
  // Page code starts at the first inline <script> (one with no src).
  const scriptStart = lines.findIndex((l) => /<script>\s*$|<script>[^<]/.test(l));
  const counts = {};
  let total = 0;
  MANIFEST.modules.forEach((m) => (m.sections || []).forEach((s) => {
    if (!s.activity) return;
    total++;
    const { kind, signs } = classify(activityText(lines, html, s.activity, scriptStart));
    counts[kind] = (counts[kind] || 0) + 1;
    all.push({ topic, key: s.key, label: s.label, name: s.activity, kind, signs });
  }));
  rows.push({ topic, counts, total });
});

const cols = KINDS.map((x) => x.k);
const pad = (s, n) => String(s).padEnd(n);
console.log('\nHands-on activities per companion, by kind (best guess from the page code)\n');
console.log(pad('companion', 14) + cols.map((c) => pad(c, 9)).join('') + 'total');
rows.forEach((r) => console.log(pad(r.topic, 14) + cols.map((c) => pad(r.counts[c] || '.', 9)).join('') + r.total));
const totals = {};
cols.forEach((c) => { totals[c] = rows.reduce((n, r) => n + (r.counts[c] || 0), 0); });
console.log(pad('TOTAL', 14) + cols.map((c) => pad(totals[c], 9)).join('') + rows.reduce((n, r) => n + r.total, 0));

console.log('\nWhat each kind means:');
KINDS.forEach((x) => console.log(`  ${pad(x.k, 9)}${x.label}`));

const least = cols.filter((c) => c !== 'choose').sort((a, b) => totals[a] - totals[b]).slice(0, 3);
console.log(`\nLeast used across the project: ${least.map((c) => `${c} (${KINDS.find((x) => x.k === c).label})`).join(', ')}.`);
console.log('Each activity is counted once, under the first kind it shows signs of (the order above).');
console.log('A companion with total 0 (such as integration) has no graded activities in its manifest.');

if (process.argv.includes('--list')) {
  console.log('\nEvery activity (companion · section · activity name → kind  [all signs seen]):');
  all.forEach((a) => console.log(`  ${pad(a.topic, 13)}${pad(a.key, 7)}${pad(a.name, 16)}→ ${pad(a.kind, 8)}[${a.signs.join(', ')}]  ${a.label}`));
} else {
  console.log('Add --list to see every activity and its label.');
}
console.log('');
