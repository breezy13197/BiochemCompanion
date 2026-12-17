#!/usr/bin/env node
/* ============================================================
   check-bank.js — checks the question banks for mistakes.

   What it does, in plain terms:
   It opens every file in banks/ (and the matching companion page)
   the same way a browser would, then checks the things that break
   a page or a quiz silently: typos that stop a file loading, an
   answer pointing at an option that doesn't exist, a reused ID, a
   checkpoint the page asks for that isn't in the bank, and so on.

   It only READS files. It never changes anything.

   Run it from the project folder:
     node .claude/skills/check-bank/check-bank.js            (every bank)
     node .claude/skills/check-bank/check-bank.js enzymes    (one topic)
   or simply:  npm run check-banks

   Results come in two kinds:
     PROBLEM — something is broken or will break for students. Fix it.
     WARNING — probably fine, but worth a look.
   The script ends with exit code 1 if there are any PROBLEMs.
   ============================================================ */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const ROOT = path.resolve(__dirname, '..', '..', '..');
const BANKS = path.join(ROOT, 'banks');
const LEVELS = ['concept', 'application', 'integration'];
const MAX_OPTIONS = 5;                       // shared/helpers.js only has letters A–E
const POOL_FIELDS = ['id', 'm', 'area', 'level', 'stem', 'options', 'answer', 'why'];
const CHECK_FIELDS = ['options', 'answer', 'why'];
const CARD_FIELDS = ['id', 't', 'd', 'flip'];
const DEFAULT_QUIZ_SIZE = 8;                 // same defaults as shared/engine.js
const DEFAULT_EXAM_MIX = { concept: 8, application: 10, integration: 7 };

/* ---------- collecting results ---------- */
const results = {};                          // topic -> {problems:[], warnings:[]}
function bucket(topic) { return results[topic] || (results[topic] = { problems: [], warnings: [] }); }
const problem = (t, msg) => bucket(t).problems.push(msg);
const warn = (t, msg) => bucket(t).warnings.push(msg);

/* ---------- loading a file the way the browser does ---------- */
function load(file, ctx) {
  const code = fs.readFileSync(file, 'utf8');
  try {
    vm.runInContext(code, ctx, { filename: path.relative(ROOT, file) });
    return true;
  } catch (e) {
    const where = (e.stack || '').split('\n').find((l) => l.includes(path.basename(file))) || '';
    const line = (where.match(/:(\d+)/) || [])[1];
    return { error: e.message, line };
  }
}

const isText = (v) => typeof v === 'string' && v.trim() !== '';
const short = (s) => { s = String(s || '').replace(/\s+/g, ' ').trim(); return s.length > 60 ? s.slice(0, 57) + '…' : s; };

/* ---------- checks for one multiple-choice item (quiz question or checkpoint) ---------- */
function checkChoices(t, label, item) {
  if (!Array.isArray(item.options)) { problem(t, `${label}: "options" is missing or is not a list.`); return; }
  if (item.options.length < 2) problem(t, `${label}: has only ${item.options.length} option(s); needs at least 2.`);
  if (item.options.length > MAX_OPTIONS) problem(t, `${label}: has ${item.options.length} options, but the pages can only letter A–E (5).`);
  item.options.forEach((o, i) => { if (!isText(o)) problem(t, `${label}: option ${i + 1} is blank.`); });
  const seen = {};
  item.options.forEach((o, i) => {
    const k = String(o).trim().toLowerCase();
    if (seen[k] !== undefined) problem(t, `${label}: options ${seen[k] + 1} and ${i + 1} are identical ("${short(o)}").`);
    else seen[k] = i;
  });
  if (!Number.isInteger(item.answer)) problem(t, `${label}: "answer" must be a whole number (the position of the right option, counting from 0). It is ${JSON.stringify(item.answer)}.`);
  else if (item.answer < 0 || item.answer >= item.options.length)
    problem(t, `${label}: "answer" is ${item.answer}, but there are only ${item.options.length} options (valid: 0–${item.options.length - 1}). Students could never get it right.`);
  if (!isText(item.why)) warn(t, `${label}: has no "why" explanation.`);
}

/* ---------- read page-level settings and checkpoint placement from the companion HTML ---------- */
function readPage(file) {
  if (!fs.existsSync(file)) return null;
  const html = fs.readFileSync(file, 'utf8');
  const num = (re) => { const m = html.match(re); return m ? Number(m[1]) : undefined; };
  const mixM = html.match(/var\s+FINAL_EXAM_MIX\s*=\s*(\{[^}]*\})/);
  let mix;
  if (mixM) { try { mix = vm.runInNewContext('(' + mixM[1] + ')'); } catch (e) { /* ignore */ } }
  /* Which section each data-check="..." sits inside. */
  const checksBySection = {}, allChecks = [];
  const re = /<section[^>]*data-key="([^"]+)"|data-check="([^"]+)"/g;
  let m, current = null;
  while ((m = re.exec(html))) {
    if (m[1]) current = m[1];
    else { allChecks.push(m[2]); (checksBySection[current] = checksBySection[current] || []).push(m[2]); }
  }
  const sectionKeys = [...html.matchAll(/<section[^>]*data-key="([^"]+)"/g)].map((x) => x[1]);
  return { quizSize: num(/var\s+MODULE_QUIZ_SIZE\s*=\s*(\d+)/), mix, checksBySection, allChecks, sectionKeys };
}

/* ---------- one companion (or the hub) ---------- */
function checkTopic(name, allIds, topicIds) {
  const t = name;
  const ctx = vm.createContext({});
  const bankFile = path.join(BANKS, name + '.js');
  const r = load(bankFile, ctx);
  if (r !== true) {
    problem(t, `banks/${name}.js will not load${r.line ? ' (near line ' + r.line + ')' : ''}: ${r.error}. ` +
      'This usually means a missing comma, quote, or bracket. The whole companion page will break until it is fixed.');
    return;
  }
  const isHub = name === 'hub';

  /* top-level variables */
  ['TOPIC_ID', 'TOPIC_TITLE', 'CHECKPOINTS', 'CARDS', 'POOL'].forEach((v) => {
    if (ctx[v] === undefined) problem(t, `banks/${name}.js does not define ${v}.`);
  });
  const extra = Object.keys(ctx).filter((k) => !['TOPIC_ID', 'TOPIC_TITLE', 'CHECKPOINTS', 'CARDS', 'POOL'].includes(k));
  if (extra.length) warn(t, `banks/${name}.js defines extra variable(s) ${extra.join(', ')}. BankBridge will delete these when it rewrites the file.`);
  if (ctx.TOPIC_ID !== undefined && ctx.TOPIC_ID !== name)
    problem(t, `TOPIC_ID is '${ctx.TOPIC_ID}' but the file is banks/${name}.js. They must match, or saved progress and the hub get mixed up.`);

  /* Wrong shapes break the page, so report them before falling back to empty lists. */
  if (ctx.POOL !== undefined && !Array.isArray(ctx.POOL)) problem(t, 'POOL must be a list in square brackets [ ... ].');
  if (ctx.CARDS !== undefined && !Array.isArray(ctx.CARDS)) problem(t, 'CARDS must be a list in square brackets [ ... ]. The flashcards will not work.');
  if (ctx.CHECKPOINTS !== undefined && (!ctx.CHECKPOINTS || typeof ctx.CHECKPOINTS !== 'object' || Array.isArray(ctx.CHECKPOINTS)))
    problem(t, 'CHECKPOINTS must be a set of entries in curly braces { ... }.');
  const RAW_POOL = Array.isArray(ctx.POOL) ? ctx.POOL : [];
  const CHECKPOINTS = ctx.CHECKPOINTS && typeof ctx.CHECKPOINTS === 'object' && !Array.isArray(ctx.CHECKPOINTS) ? ctx.CHECKPOINTS : {};
  const CARDS = Array.isArray(ctx.CARDS) ? ctx.CARDS : [];
  /* Later checks only look at real question objects; broken entries are reported below. */
  const POOL = RAW_POOL.filter((q) => q && typeof q === 'object');

  /* quiz questions */
  const localIds = {};
  RAW_POOL.forEach((q, i) => {
    const label = `Question ${q && q.id ? q.id : '#' + (i + 1) + ' in POOL'}`;
    if (!q || typeof q !== 'object') { problem(t, `${label}: is not a question object.`); return; }
    POOL_FIELDS.filter((f) => f !== 'options' && f !== 'answer' && f !== 'why')
      .forEach((f) => { if (!isText(q[f])) problem(t, `${label}: "${f}" is missing or blank.`); });
    const unknown = Object.keys(q).filter((k) => !POOL_FIELDS.includes(k));
    if (unknown.length) warn(t, `${label}: has unrecognized field(s) ${unknown.join(', ')} (typo? BankBridge will drop them).`);
    if (q.level !== undefined && !LEVELS.includes(q.level))
      problem(t, `${label}: level '${q.level}' is not one of ${LEVELS.join(', ')}. It will never appear on the final exam.`);
    checkChoices(t, label, q);
    if (q.id) {
      if (localIds[q.id]) problem(t, `${label}: this ID is used twice in this bank. IDs must be unique and permanent.`);
      localIds[q.id] = true;
      const other = allIds[q.id];
      if (other && other !== name) {
        /* Report against both banks, so checking either one on its own still shows it. */
        problem(t, `${label}: the same ID is also used in banks/${other}.js.`);
        problem(other, `Question ${q.id}: the same ID is also used in banks/${name}.js.`);
      }
      allIds[q.id] = name;
    }
    if (isHub && q.m && !topicIds.includes(q.m))
      problem(t, `${label}: m is '${q.m}', which is not a companion. Valid: ${topicIds.join(', ')}.`);
  });

  /* ID prefix consistency (catches copy-paste from another bank) */
  const prefix = (id) => (String(id).match(/^([A-Za-z]+)-/) || [])[1];
  const prefixes = {};
  POOL.forEach((q) => { const p = prefix(q && q.id); if (p) prefixes[p] = (prefixes[p] || 0) + 1; });
  const main = Object.keys(prefixes).sort((a, b) => prefixes[b] - prefixes[a])[0];
  if (main) POOL.forEach((q) => {
    const p = prefix(q && q.id);
    if (p && p !== main) warn(t, `Question ${q.id}: starts with '${p}-' but the rest of this bank uses '${main}-'. Copied from another bank?`);
  });

  /* checkpoints */
  Object.keys(CHECKPOINTS).forEach((k) => {
    const c = CHECKPOINTS[k];
    const label = `Checkpoint ${k}`;
    if (!c || typeof c !== 'object') { problem(t, `${label}: is not a checkpoint object.`); return; }
    const unknown = Object.keys(c).filter((f) => !CHECK_FIELDS.includes(f));
    if (unknown.length) warn(t, `${label}: has unrecognized field(s) ${unknown.join(', ')} (typo? BankBridge will drop them).`);
    checkChoices(t, label, c);
  });

  /* flashcards */
  const cardIds = {};
  CARDS.forEach((c, i) => {
    const label = `Flashcard ${c && c.id ? c.id : '#' + (i + 1)}`;
    if (!c || typeof c !== 'object') { problem(t, `${label}: is not a card object.`); return; }
    if (!isText(c.id)) problem(t, `${label}: has no id.`);
    else { if (cardIds[c.id]) problem(t, `${label}: this ID is used twice.`); cardIds[c.id] = true; }
    if (!isText(c.t)) problem(t, `${label}: front of card ("t") is blank.`);
    if (!isText(c.d)) problem(t, `${label}: back of card ("d") is blank.`);
    const unknown = Object.keys(c).filter((f) => !CARD_FIELDS.includes(f));
    if (unknown.length) warn(t, `${label}: has unrecognized field(s) ${unknown.join(', ')} (typo? BankBridge will drop them).`);
  });

  if (isHub) return;

  /* ---------- manifest ---------- */
  const mfFile = path.join(BANKS, name + '.manifest.js');
  if (!fs.existsSync(mfFile)) { problem(t, `banks/${name}.manifest.js is missing. The companion page cannot build its menu without it.`); return; }
  const mr = load(mfFile, ctx);
  if (mr !== true) {
    problem(t, `banks/${name}.manifest.js will not load${mr.line ? ' (near line ' + mr.line + ')' : ''}: ${mr.error}. The whole companion page will break until it is fixed.`);
    return;
  }
  const MF = ctx.MANIFEST;
  if (!MF || !Array.isArray(MF.modules)) { problem(t, `banks/${name}.manifest.js does not define MANIFEST with a list of modules.`); return; }
  if (MF.topic !== name) problem(t, `Manifest topic is '${MF.topic}' but should be '${name}'.`);
  if (!MF.file || !fs.existsSync(path.join(ROOT, MF.file))) problem(t, `Manifest file '${MF.file}' does not exist, so the hub's link would be broken.`);

  const page = readPage(path.join(ROOT, MF.file || name + '.html'));
  const sectionKeys = {}, moduleIds = {}, usedChecks = {}, quizIds = {}, quizSections = {};
  MF.modules.forEach((mod) => {
    if (moduleIds[mod.id]) problem(t, `Module id '${mod.id}' appears twice in the manifest.`);
    moduleIds[mod.id] = true;
    (mod.sections || []).forEach((s) => {
      if (sectionKeys[s.key]) problem(t, `Section key '${s.key}' appears twice in the manifest.`);
      sectionKeys[s.key] = true;
      (s.checks || []).forEach((c) => {
        if (!CHECKPOINTS[c]) problem(t, `Section '${s.key}' requires checkpoint '${c}', but it is not in CHECKPOINTS. Students could never complete this section.`);
        else if (page && !(page.checksBySection[s.key] || []).includes(c))
          problem(t, `Section '${s.key}' requires checkpoint '${c}', but the page does not show it in that section. Students could never complete it.`);
        if (usedChecks[c]) warn(t, `Checkpoint '${c}' is required by two sections ('${usedChecks[c]}' and '${s.key}').`);
        usedChecks[c] = s.key;
      });
      if (s.quiz) { quizIds[s.quiz] = s.key; quizSections[s.key] = true; }
    });
  });
  MF.modules.forEach((mod) => {
    const u = mod.unlockAfter;
    if (Array.isArray(u)) u.forEach((id) => { if (!moduleIds[id]) problem(t, `Module '${mod.id}' unlocks after '${id}', which is not a module.`); });
    else if (u !== undefined && u !== '*') problem(t, `Module '${mod.id}' has unlockAfter ${JSON.stringify(u)}; it must be '*' or a list of module ids.`);
  });

  /* checkpoints vs the page */
  if (page) {
    page.allChecks.forEach((c) => {
      if (!CHECKPOINTS[c]) problem(t, `${MF.file} shows checkpoint '${c}', which is not in CHECKPOINTS. The page will stop with an error when it loads.`);
    });
    Object.keys(CHECKPOINTS).forEach((c) => {
      if (!page.allChecks.includes(c)) warn(t, `Checkpoint '${c}' is in the bank but never shown on ${MF.file}.`);
    });
    Object.keys(sectionKeys).forEach((k) => {
      if (!page.sectionKeys.includes(k)) problem(t, `The manifest lists section '${k}', but ${MF.file} has no section with that key. The menu link would open a blank page.`);
    });
  }

  /* quizzes have enough questions */
  const quizSize = (page && page.quizSize) || DEFAULT_QUIZ_SIZE;
  const mix = (page && page.mix) || DEFAULT_EXAM_MIX;
  Object.keys(quizIds).forEach((qid) => {
    if (qid === 'final') {
      Object.keys(mix).forEach((lv) => {
        const have = POOL.filter((q) => q.level === lv).length;
        if (have < mix[lv]) problem(t, `The final exam needs ${mix[lv]} '${lv}' questions but the bank has only ${have}.`);
      });
      return;
    }
    const have = POOL.filter((q) => q.m === qid).length;
    if (have === 0) problem(t, `Quiz '${qid}' (section '${quizIds[qid]}') has no questions: no POOL item has m:'${qid}'.`);
    else if (have < quizSize) warn(t, `Quiz '${qid}' draws ${quizSize} questions but only ${have} have m:'${qid}', so it will be short.`);
  });
  const orphanM = {};
  POOL.forEach((q) => { if (q.m && !quizIds[q.m]) orphanM[q.m] = (orphanM[q.m] || 0) + 1; });
  Object.keys(orphanM).forEach((m) => warn(t, `${orphanM[m]} question(s) have m:'${m}', which no module quiz uses. They only appear on the final exam.`));

  /* areas -> review sections */
  const areas = MF.areaSection || {};
  Object.keys(areas).forEach((a) => {
    if (!sectionKeys[areas[a]]) problem(t, `areaSection sends '${a}' to section '${areas[a]}', which does not exist.`);
  });
  const missingAreas = {};
  POOL.forEach((q) => { if (q.area && !areas[q.area]) missingAreas[q.area] = (missingAreas[q.area] || []).concat(q.id); });
  Object.keys(missingAreas).forEach((a) => warn(t, `Area '${a}' (${missingAreas[a].length} question(s), e.g. ${missingAreas[a][0]}) is not in areaSection, so students who miss it get no "review this section" link. Check for a spelling difference.`));

  /* question-specific lessons (questionSection) */
  const qSec = MF.questionSection || {};
  const poolIds = {};
  POOL.forEach((q) => { poolIds[q.id] = q; });
  Object.keys(qSec).forEach((id) => {
    if (!poolIds[id]) warn(t, `questionSection lists '${id}', but no question in banks/${name}.js has that id. Check the spelling, or remove the line if the question was retired.`);
    if (!sectionKeys[qSec[id]]) problem(t, `questionSection sends '${id}' to section '${qSec[id]}', which does not exist.`);
  });

  /* Study Hub questions sent to this companion's lessons (hubSection) */
  const hSec = MF.hubSection || {};
  const hub = hubPool();
  Object.keys(hSec).forEach((id) => {
    const hq = hub[id];
    if (!hq) warn(t, `hubSection lists '${id}', but banks/hub.js has no question with that id. Check the spelling, or remove the line if the question was retired.`);
    else if (hq.m !== name) warn(t, `hubSection lists '${id}', but that Hub question's home companion (m) is '${hq.m}', so the Study Hub looks it up there instead. Move the line to banks/${hq.m}.manifest.js.`);
    if (!sectionKeys[hSec[id]]) problem(t, `hubSection sends '${id}' to section '${hSec[id]}', which does not exist.`);
    else if (quizSections[hSec[id]]) warn(t, `hubSection sends '${id}' to '${hSec[id]}', which is a quiz or exam, not a lesson.`);
  });
  Object.keys(hub).forEach((id) => {
    if (hub[id].m === name && !hSec[id]) problem('hub', `${id} (home companion '${name}') has no line in hubSection in banks/${name}.manifest.js, so a student who misses it in a Hub exam gets no lesson link.`);
  });
}

/* The Hub's own questions, by id (loaded once). */
let hubCache = null;
function hubPool() {
  if (hubCache) return hubCache;
  hubCache = {};
  const file = path.join(BANKS, 'hub.js');
  if (!fs.existsSync(file)) return hubCache;
  const ctx = vm.createContext({});
  if (load(file, ctx) === true && Array.isArray(ctx.POOL)) ctx.POOL.forEach((q) => { if (q && q.id) hubCache[q.id] = q; });
  return hubCache;
}

/* ---------- main ---------- */
function main() {
  const want = process.argv[2];
  const topics = fs.readdirSync(BANKS)
    .filter((f) => f.endsWith('.js') && !f.endsWith('.manifest.js'))
    .map((f) => f.replace(/\.js$/, ''));
  if (want && !topics.includes(want)) {
    console.log(`No bank called '${want}'. Available: ${topics.join(', ')}`);
    process.exit(2);
  }
  const topicIds = topics.filter((x) => x !== 'hub');
  const allIds = {};
  /* Always load every bank so cross-bank duplicate IDs are caught, but only report the one asked for. */
  topics.forEach((t) => {
    try { checkTopic(t, allIds, topicIds); }
    catch (e) { problem(t, `The checker could not finish this bank (${e.message}). Something in it has an unexpected shape; please ask Claude to look.`); }
  });

  const shown = want ? [want] : topics;
  let nP = 0, nW = 0;
  shown.forEach((t) => {
    const r = results[t] || { problems: [], warnings: [] };
    nP += r.problems.length; nW += r.warnings.length;
    const mark = r.problems.length ? '✘' : r.warnings.length ? '!' : '✓';
    console.log(`\n${mark} ${t}${r.problems.length || r.warnings.length ? '' : ' — all good'}`);
    r.problems.forEach((m) => console.log('   PROBLEM: ' + m));
    r.warnings.forEach((m) => console.log('   warning: ' + m));
  });
  console.log(`\n${shown.length} bank(s) checked: ${nP} problem(s), ${nW} warning(s).`);
  process.exit(nP ? 1 : 0);
}
main();
