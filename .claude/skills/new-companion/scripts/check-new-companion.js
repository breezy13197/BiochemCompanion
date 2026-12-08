#!/usr/bin/env node
// The finishing check for a new (or changed) companion.
//
// Usage (from the project folder):
//   node .claude/skills/new-companion/scripts/check-new-companion.js <topic>
//   node .claude/skills/new-companion/scripts/check-new-companion.js --all
//
// It first runs the project's bank checker (.claude/skills/check-bank/
// check-bank.js, the same check GitHub runs) on the topic, then checks the
// things a NEW companion also needs and the bank checker does not look at:
//   - the page loads its scripts in the required order (CLAUDE.md)
//   - the Study Hub (index.html) loads it, and the lists of companions in
//     banks/hub.js, CLAUDE.md, README.md and the question reviewer name it
//   - it has a Home-page drawing in shared/hero-art.js
//   - its colors are defined, readable (4.5:1, test 18 in tests/a11y.spec.js),
//     match its manifest, and no Enzymes green is left over from copying
//   - every activity in the manifest is set up and saved by the page
//   - every concept area has at least 2 quiz questions, so a student who
//     misses one can be re-tested with a different question
//   - question-writing habits from docs/Question Writing Guidelines.docx
//     (3 to 5 choices, no "all/none of the above", no NOT/EXCEPT stems,
//     no always/never in choices)
//   - American spelling
//   - images have alt text and exist
//   - the page sticks to the older JavaScript that every iPhone runs
//
// PROBLEMS must be fixed. Warnings need a person to look; some may be fine.
// It only reads files. It never changes anything.

const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { spawnSync } = require('child_process');

const root = path.resolve(__dirname, '..', '..', '..', '..');
const read = (f) => (fs.existsSync(path.join(root, f)) ? fs.readFileSync(path.join(root, f), 'utf8') : '');
const lineOf = (text, idx) => text.slice(0, idx).split('\n').length;

/* The Enzymes colors in shared/styles.css. A page copied from another
   companion that still holds one of these shows Enzymes green somewhere. */
const ENZYME_GREENS = ['#2FA97A', '#1C7554', '#227957', '#38C48D', '#E7F6EF', '#BFE6D4', '#C7EBDA', '#1B7A55', '#FBFEFC'];

/* American spelling (CLAUDE.md). Organism and Latin names keep their own spelling. */
const BRITISH = /\b(colou?rs?\b(?<=colours?)|behaviour\w*|favour\w*|centre\w*|haem\w*|anaem\w*|oesophag\w*|foet\w*|faec\w*|leukaem\w*|paediatric\w*|oedema|ischaem\w*|hypoglycaem\w*|hyperglycaem\w*|glycaem\w*|lipaem\w*|uraem\w*|ketonaem\w*|catalys(e|ed|es|ing)|analys(e|ed|es|ing)|hydrolys(e|ed|es|ing)|dialys(e|ed|es|ing)|organis(e|ed|es|ing|ation)|recognis\w*|minimis\w*|maximis\w*|optimis\w*|stabilis\w*|ionis\w*|polymeris\w*|neutralis\w*|labelled|labelling|modelled|travelled|programme|grey|tumour|fibre|litre|metre|defence|licence|sulphur|sulphate)\b/gi;
const LATIN = /^(haemophil|haemagog|haemonch|haemaphysal|faecal|faecium|faecis)/;

function loadBank(topic) {
  const ctx = { window: {} };
  vm.createContext(ctx);
  try {
    vm.runInContext(read(`banks/${topic}.js`), ctx);
    vm.runInContext(read(`banks/${topic}.manifest.js`), ctx);
  } catch (e) { return null; }
  return ctx;
}

function hex(h) {
  const m = /^#?([0-9a-f]{6}|[0-9a-f]{3})$/i.exec(String(h || '').trim());
  if (!m) return null;
  let s = m[1];
  if (s.length === 3) s = s.split('').map((c) => c + c).join('');
  return [0, 2, 4].map((i) => parseInt(s.slice(i, i + 2), 16));
}
function contrast(a, b) {
  const lum = (rgb) => {
    const c = rgb.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  };
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function checkTopic(topic) {
  const P = [], W = [];
  const problem = (m) => P.push(m), warn = (m) => W.push(m);
  const pageFile = `${topic}.html`;
  const html = read(pageFile);

  // ---- 1. The bank checker (what GitHub runs).
  const bank = spawnSync(process.execPath, [path.join(root, '.claude/skills/check-bank/check-bank.js'), topic], { cwd: root, encoding: 'utf8' });
  const bankOut = (bank.stdout || '') + (bank.stderr || '');
  const bankLines = bankOut.split('\n').filter((l) => /PROBLEM|warning/i.test(l) && !/bank\(s\) checked/.test(l));
  if (bankLines.length > 8) bankLines.splice(8, bankLines.length, `…and ${bankLines.length - 8} more (run the bank checker to see them all).`);
  if (bank.status !== 0) problem(`The bank checker found problems. Run \`npm run check-banks\` (or /check-bank ${topic}) and fix them:\n      ` + bankLines.join('\n      '));
  else if (bankLines.length) warn('The bank checker has warnings:\n      ' + bankLines.join('\n      '));

  const ctx = loadBank(topic);
  if (!html) { problem(`${pageFile} does not exist.`); return { P, W }; }
  if (!ctx || !ctx.MANIFEST) { problem(`banks/${topic}.js or banks/${topic}.manifest.js will not load (see the bank checker).`); return { P, W }; }
  const { MANIFEST, POOL = [], CHECKPOINTS = {} } = ctx;

  // ---- 2. Script load order (CLAUDE.md "Script load order matters").
  const srcs = [];
  html.replace(/<script(\s+src="([^"]+)")?\s*>/g, (m, a, src) => { srcs.push(src || '(inline)'); return m; });
  const want = [`banks/${topic}.js`, `banks/${topic}.manifest.js`, 'shared/storage.js', 'shared/helpers.js', '(inline)', 'shared/hero-art.js', 'shared/home.js', 'shared/engine.js', 'shared/menu.js'];
  // The files must come in this order, with the page's own (inline) content
  // script between helpers.js and hero-art.js. An images file
  // (banks/<topic>.images.js) may follow the manifest. A small extra inline
  // script after engine.js is allowed (glycogen.html has one) but noted.
  const files = srcs.filter((s) => s !== '(inline)' && s !== `banks/${topic}.images.js`);
  const iHelp = srcs.indexOf('shared/helpers.js'), iArt = srcs.indexOf('shared/hero-art.js');
  const contentOK = iHelp >= 0 && iArt > iHelp && srcs.slice(iHelp + 1, iArt).includes('(inline)');
  if (files.join(' | ') !== want.filter((s) => s !== '(inline)').join(' | ') || !contentOK || srcs[srcs.length - 1] !== 'shared/menu.js') {
    problem(`${pageFile} loads its scripts in the wrong order (or is missing one). It must be:\n      ${want.join(' → ')}\n      It is:\n      ${srcs.join(' → ')}`);
  } else if (srcs.slice(iArt).includes('(inline)')) {
    warn(`${pageFile} has an inline script after shared/engine.js. That is allowed, but say why in a comment (see glycogen.html).`);
  }

  // ---- 3. The Study Hub and the lists of companions.
  const hub = read('index.html');
  const iBank = hub.indexOf(`src="banks/${topic}.js"`), iMan = hub.indexOf(`src="banks/${topic}.manifest.js"`), iCap = hub.indexOf(`HUB.capture('${topic}')`);
  if (iBank < 0 || iMan < 0 || iCap < 0 || !(iBank < iMan && iMan < iCap)) {
    problem(`index.html must load banks/${topic}.js, then banks/${topic}.manifest.js, then <script>HUB.capture('${topic}');</script>, next to the other companions. Otherwise the Study Hub never sees this companion.`);
  }
  const hubBank = read('banks/hub.js');
  const valid = /Valid values:([\s\S]*?)\n\s*\n/.exec(hubBank);
  if (!valid || !new RegExp(`\\b${topic}\\b`).test(valid[1])) warn(`banks/hub.js: add "${topic}" to the "Valid values" list in the comment at the top.`);
  if (!POOL.length) problem('The bank has no quiz questions.');
  const claude = read('CLAUDE.md');
  const compList = /Companions \(each `TOPIC_ID` matches its file name\):([\s\S]*?)\n\n/.exec(claude);
  if (!compList || !compList[1].includes('`' + topic + '`')) warn(`CLAUDE.md: add \`${topic}\` to the list of companions under "What this project is".`);
  const table = /## Color Scheme[\s\S]*$/.exec(claude);
  if (!table || !new RegExp(`^\\|\\s*${topic}\\s*\\|`, 'm').test(table[0])) warn(`CLAUDE.md: add a row for ${topic} to the Color Scheme table.`);
  if (!read('README.md').includes('`' + pageFile + '`')) warn(`README.md: add \`${pageFile}\` to the table under "The companions".`);
  const reviewer = read('.claude/agents/question-reviewer.md');
  if (reviewer && !reviewer.includes('`' + topic + '`')) warn(`.claude/agents/question-reviewer.md: add \`${topic}\` to the list of companions in "Find the questions".`);
  if (!new RegExp(`art\\.${topic}\\s*=\\s*function`).test(read('shared/hero-art.js'))) warn(`shared/hero-art.js has no art.${topic} drawing, so the Home page shows a plain colored banner.`);

  // ---- 4. Colors (CLAUDE.md "Text colors must be readable").
  const style = (html.match(/<style>[\s\S]*?<\/style>/) || [''])[0];
  const cv = (n) => { const m = new RegExp(`${n.replace(/-/g, '\\-')}\\s*:\\s*(#[0-9a-fA-F]{3,6})\\b`).exec(style); return m && m[1]; };
  const ink = cv('--green-ink'), main = cv('--green'), soft = cv('--green-soft');
  if (topic !== 'enzymes') {
    if (!ink) problem(`${pageFile} does not set --green-ink in its <style> block (test 18 checks it).`);
    if (!main || !soft) problem(`${pageFile} does not set --green and --green-soft in its <style> block, so it shows Enzymes green.`);
  }
  if (ink && hex(ink)) {
    const w = contrast(hex(ink), [255, 255, 255]);
    if (w < 4.5) problem(`--green-ink ${ink} on white is only ${w.toFixed(2)}:1; it needs 4.5:1.`);
    if (soft && hex(soft)) { const s = contrast(hex(ink), hex(soft)); if (s < 4.5) problem(`--green-ink ${ink} on --green-soft ${soft} is only ${s.toFixed(2)}:1; it needs 4.5:1.`); }
  }
  const a2i = cv('--accent2-ink'), a2s = cv('--accent2-soft');
  if (a2i && hex(a2i)) {
    if (contrast(hex(a2i), [255, 255, 255]) < 4.5) problem(`--accent2-ink ${a2i} on white is below 4.5:1.`);
    if (a2s && hex(a2s) && contrast(hex(a2i), hex(a2s)) < 4.5) problem(`--accent2-ink ${a2i} on --accent2-soft ${a2s} is below 4.5:1.`);
  }
  if (main && MANIFEST.accent && MANIFEST.accent.toLowerCase() !== main.toLowerCase()) warn(`The manifest's accent ${MANIFEST.accent} is not the page's --green ${main}. The Study Hub shows the manifest's color.`);
  if (soft && MANIFEST.accentSoft && MANIFEST.accentSoft.toLowerCase() !== soft.toLowerCase()) warn(`The manifest's accentSoft ${MANIFEST.accentSoft} is not the page's --green-soft ${soft}.`);
  if (topic !== 'enzymes') {
    /* Enzymes green where it sets the THEME (the page's <style> block or
       the progress ring) is a leftover from copying another page. Inside a
       figure, green can be deliberate (activation, a key's category color),
       so there it is only flagged when light green is used for text, which
       is below 4.5:1 on white; readable text should use #227957 or darker. */
    const styleStart = html.indexOf('<style>'), styleEnd = html.indexOf('</style>');
    const left = [];
    ENZYME_GREENS.forEach((g) => {
      const re = new RegExp(g, 'gi');
      let m;
      while ((m = re.exec(html))) {
        const lineText = html.slice(html.lastIndexOf('\n', m.index) + 1, html.indexOf('\n', m.index));
        if (/bd-fill\[style\*=/.test(lineText) || /^\s*(\/\*|\*|\/\/)/.test(lineText) || /styles\.css holds|engine\.js writes/.test(lineText)) continue;
        const inStyle = m.index > styleStart && m.index < styleEnd;
        if (inStyle || /ringFill|class="ring"|stroke-width="5"/.test(lineText)) left.push(`${g} (line ${lineOf(html, m.index)})`);
      }
    });
    if (left.length) warn(`${pageFile} still has Enzymes green in its theme, probably copied from another page: ${left.slice(0, 12).join(', ')}${left.length > 12 ? ', …' : ''}.`);
    const lightText = [];
    html.replace(/<(text|tspan)\b[^>]*fill="#(2FA97A|38C48D)"/gi, (t, tag, c, at) => { lightText.push(`line ${lineOf(html, at)}`); return t; });
    if (lightText.length) warn(`${pageFile} draws text in light green (#2FA97A), which is hard to read (about 3:1 on white): ${lightText.join(', ')}. Use #227957 or darker for text; keep the light green for shapes.`);
    if (!/\.mod-head\.current[^{]*\{[^}]*color/.test(style) && !/\.mod-head\.current\.mod-badge|\.mod-head\.current \.mod-badge/.test(style)) {
      warn(`${pageFile} does not re-color the rules that shared/styles.css writes in Enzymes dark green (#1C7554): .mod-head.current, .sub button.current, .pill, .opt.sel, and others. Copy the override block from aametabolism.html's <style> and change the color.`);
    }
    if (!/\.bd-fill/.test(style)) warn(`${pageFile} has no .bd-fill rule. shared/engine.js draws the "Strong" mastery bar in #2FA97A; copy aametabolism.html's .bd-fill[style*="2FA97A" i] rule.`);
  }

  // ---- 5. Activities.
  const script = html.slice(html.indexOf('<script>'));
  /* Does the page code actually SAVE this activity? Being named somewhere
     (a label, a config object) is not enough. Accepts: a direct save
     (state.activities.x = …, actSave('x', …)); a variable holding the name
     that is then saved (var NAME='x'; saveAct(NAME, …)); or the name passed
     to a page function (or builder given name:'x') whose own body saves
     state.activities[…] or calls a save function. */
  function activitySaved(code, name) {
    const a = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (new RegExp(`activities\\.${a}\\s*=|activities\\[['"]${a}['"]\\]\\s*=|\\w*[Ss]ave\\w*\\(\\s*['"]${a}['"]`).test(code)) return true;
    const savesSomething = (body) => /activities\[[^\]]+\]\s*=|\w*[Ss]ave\w*\(\s*[A-Za-z_$]|\bactSave\(/.test(body);
    const lines = code.split('\n');
    const vars = [];
    code.replace(new RegExp(`\\bvar\\s+([A-Za-z_$][\\w$]*)\\s*=\\s*['"]${a}['"]`, 'g'), (m, v) => vars.push(v));
    if (vars.some((v) => new RegExp(`\\w*[Ss]ave\\w*\\(\\s*${v.replace(/\$/g, '\\$')}\\b|activities\\[${v.replace(/\$/g, '\\$')}\\]\\s*=`).test(code))) return true;
    // Functions called on (or just before, for multi-line calls) a line that passes the name.
    const quoted = new RegExp(`['"]${a}['"]`);
    const called = new Set();
    lines.forEach((l, i) => {
      if (!quoted.test(l)) return;
      for (let j = i; j >= Math.max(0, i - 40); j--) {
        lines[j].replace(/\b([A-Za-z_$][\w$]*)\s*\(/g, (m, f) => called.add(f));
        if (j < i && /^\S/.test(lines[j])) break; // reached the start of the statement
      }
    });
    for (const f of called) {
      const at = lines.findIndex((l) => new RegExp(`^\\s*function\\s+${f.replace(/\$/g, '\\$')}\\s*\\(`).test(l));
      if (at < 0) continue;
      let end = at + 1;
      while (end < lines.length && end < at + 300 && !/^(function\s|\/\*|var\s)/.test(lines[end])) end++;
      if (savesSomething(lines.slice(at, end).join('\n'))) return true;
    }
    return false;
  }
  MANIFEST.modules.forEach((m) => (m.sections || []).forEach((s) => {
    if (!s.activity) return;
    const a = s.activity.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    if (!new RegExp(`['"]${a}['"]|activities\\.${a}\\b`).test(script)) {
      problem(`Activity "${s.activity}" (section ${s.key}) is in the manifest, but the page code never mentions it, so the section can never be completed.`);
    } else if (!activitySaved(script, s.activity)) {
      warn(`Activity "${s.activity}" is mentioned, but I could not see where it is saved. Make sure Check saves it and Try again clears it.`);
    }
  }));
  const activities = [].concat(...MANIFEST.modules.map((m) => (m.sections || []).filter((s) => s.activity)));
  const contentSections = [].concat(...MANIFEST.modules.filter((m) => /^m\d/.test(m.id)).map((m) => (m.sections || []).filter((s) => s.checks)));
  const without = contentSections.filter((s) => !s.activity).map((s) => s.key);
  if (without.length) warn(`These lessons have checkpoints but no hands-on activity: ${without.join(', ')}. CLAUDE.md asks for an activity in each lesson.`);
  if (/dragify|pointerdown|draggable|touchstart/.test(script)) {
    const dz = (/const DROP_ZONES\s*=\s*'([^']*)'/.exec(read('tests/compat.spec.js')) || [, ''])[1];
    const known = dz.split(',').map((x) => x.trim()).filter(Boolean);
    const seen = known.some((sel) => sel === '[data-zone]' ? /data-zone|dataset\.zone|'data-zone'/.test(html) : html.includes(sel.replace(/^\./, '')));
    if (!seen) warn(`This page has drag activities, but none of the drop areas the drag test knows (DROP_ZONES in tests/compat.spec.js: ${known.join(', ')}). Add this page's drop-area class there, or give drop areas a data-zone attribute, or the drag test skips them.`);
  }

  // ---- 6. Questions: areas, writing habits.
  const perArea = {};
  POOL.forEach((q) => { perArea[q.area] = (perArea[q.area] || 0) + 1; });
  Object.keys(perArea).forEach((a) => { if (perArea[a] < 2) warn(`Area "${a}" has only ${perArea[a]} quiz question. Give every area at least 2 (3+ is better) so a missed area can be re-tested with a different question.`); });
  const items = POOL.map((q) => ({ id: q.id, stem: q.stem, options: q.options || [] }))
    .concat(Object.keys(CHECKPOINTS).map((k) => {
      const m = new RegExp(`data-check=["']${k}["'][^>]*>\\s*<p>([\\s\\S]*?)</p>`).exec(html);
      return { id: 'checkpoint ' + k, stem: m ? m[1].replace(/<[^>]+>/g, '') : '', options: CHECKPOINTS[k].options || [] };
    }));
  items.forEach((q) => {
    const opts = q.options.map(String);
    if (opts.length < 3 || opts.length > 5) warn(`${q.id}: has ${opts.length} choices; the guidelines ask for 3 to 5.`);
    if (/\b(all|none) of the above\b/i.test(opts.join(' ') + ' ' + q.stem)) problem(`${q.id}: uses "all/none of the above", which the guidelines rule out.`);
    if (/\b(NOT|EXCEPT|INCORRECT|LEAST)\b/.test(q.stem || '')) warn(`${q.id}: the stem is negative (NOT/EXCEPT/INCORRECT/LEAST). The guidelines prefer a positive stem.`);
    if (/\b(always|never)\b/i.test(opts.join(' '))) warn(`${q.id}: a choice uses "always" or "never", which test-wise students learn to rule out.`);
    const lens = opts.map((o) => o.length);
    if (lens.length && Math.max(...lens) > 3 * Math.min(...lens) && Math.max(...lens) - Math.min(...lens) > 60) warn(`${q.id}: the choices differ a lot in length, which can give away the answer.`);
  });

  // ---- 7. American spelling.
  // Code comments are skipped: CLAUDE.md says to leave old British spellings
  // in comments alone. Only text students can see (and strings) is checked.
  const text = [read(`banks/${topic}.js`), read(`banks/${topic}.manifest.js`), html].join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/<!--[\s\S]*?-->/g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
  const brits = new Set((text.match(BRITISH) || []).map((w) => w.toLowerCase()).filter((w) => !LATIN.test(w)));
  if (brits.size) warn(`British spellings (use American English): ${[...brits].join(', ')}.`);

  // ---- 8. Images.
  const sStart = html.indexOf('<style>'), sEnd = html.indexOf('</style>');
  html.replace(/<img\b[^>]*>/g, (tag, at) => {
    const src = (/\bsrc=["']([^"']+)["']/.exec(tag) || [])[1];
    if (!src || (at > sStart && at < sEnd)) return tag; // a mention in a comment or CSS, not an image
    if (/['"]\s*\+/.test(tag)) return tag; // markup built in code; can't check here
    if (!/\balt="[^"]+"/.test(tag) && !/\balt=""[^>]*aria-hidden/.test(tag)) warn(`An image near line ${lineOf(html, at)} has no alt text${src && !src.startsWith('data:') ? ' (' + src + ')' : ''}.`);
    if (src && !/^(data:|https?:)/.test(src) && !/['"+]/.test(src) && !fs.existsSync(path.join(root, src))) problem(`Image ${src} (line ${lineOf(html, at)}) does not exist.`);
    return tag;
  });

  // ---- 9. Older JavaScript only (CLAUDE.md "iPhones and iPads come first").
  // Comments are left out: they often quote `names` in backticks.
  const inline = (html.match(/<script>[\s\S]*?<\/script>/g) || []).join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|[^:'"\\])\/\/[^\n]*/g, '$1');
  const modern = [[/=>/, 'arrow functions (=>)'], [/\b(let|const)\s+[A-Za-z_$]/, 'let/const'], [/`/, 'template strings (`...`)'],
    [/\?\.[A-Za-z_$(]/, 'optional chaining (?.)'], [/\?\?/, '?? operator'], [/\blocalStorage\b/, 'localStorage used directly (use state/saveState from shared/storage.js)']];
  const found = modern.filter(([re]) => re.test(inline)).map(([, n]) => n);
  if (found.length) warn(`${pageFile}'s own script uses ${found.join(', ')}. The project's style is var/function and string joining with +, as in the other pages; match it (CLAUDE.md, \"iPhones and iPads come first\").`);

  return { P, W, stats: `${POOL.length} quiz questions, ${Object.keys(CHECKPOINTS).length} checkpoints, ${(ctx.CARDS || []).length} flashcards, ${activities.length} activities` };
}

/* ------------------------------------------------------------------ main */
const arg = process.argv[2];
if (!arg) { console.error('Give a topic id (for example: enzymes) or --all.'); process.exit(2); }
const topics = arg === '--all'
  ? fs.readdirSync(path.join(root, 'banks')).filter((f) => f.endsWith('.manifest.js')).map((f) => f.replace(/\.manifest\.js$/, '')).sort()
  : [arg];
let bad = 0;
topics.forEach((t) => {
  const { P, W, stats } = checkTopic(t);
  console.log(`\n=== ${t}${stats ? ': ' + stats : ''}`);
  P.forEach((m) => console.log('  PROBLEM: ' + m));
  W.forEach((m) => console.log('  warning: ' + m));
  if (!P.length && !W.length) console.log('  All good.');
  if (P.length) bad++;
});
console.log(`\n${topics.length} companion(s) checked; ${bad} with problems.\n`);
process.exit(bad ? 1 : 0);
