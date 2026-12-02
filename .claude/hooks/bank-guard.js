#!/usr/bin/env node
/* ============================================================
   bank-guard.js — runs automatically after Claude edits a file.

   What it does, in plain terms:
   If the file just edited is a question bank (banks/<topic>.js) or a
   manifest (banks/<topic>.manifest.js), it runs the bank checker on
   that topic. If the edit broke something, or added anything BankBridge
   would delete when it next rewrites the file (an extra variable or an
   unrecognized field), it hands the checker's message back to Claude
   so Claude fixes it straight away. Any other file is ignored.

   It only reads files. It never changes anything.
   Set up in .claude/settings.json (the "PostToolUse" hook).
   ============================================================ */
'use strict';
const path = require('path');
const { spawnSync } = require('child_process');

let input = '';
process.stdin.on('data', (c) => { input += c; });
process.stdin.on('end', () => {
  let filePath = '';
  try { filePath = (JSON.parse(input).tool_input || {}).file_path || ''; } catch (e) { process.exit(0); }

  const m = filePath.replace(/[\\/]+/g, '/').match(/(?:^|\/)banks\/([a-z0-9_-]+?)(?:\.manifest)?\.js$/i);
  if (!m) process.exit(0);                       // not a bank or manifest: nothing to do
  const topic = m[1];

  const checker = path.join(__dirname, '..', 'skills', 'check-bank', 'check-bank.js');
  const run = spawnSync(process.execPath, [checker, topic], { encoding: 'utf8' });
  const out = (run.stdout || '') + (run.stderr || '');

  const lines = out.split('\n');
  const problems = lines.filter((l) => l.includes('PROBLEM:'));
  const bankBridge = lines.filter((l) => /warning:.*BankBridge/.test(l));

  if (!problems.length && !bankBridge.length) process.exit(0);   // all good: stay quiet

  const msg = [
    `The bank checker found issues in '${topic}' after editing ${path.basename(filePath)}:`,
    ...problems.map((l) => l.trim()),
    ...bankBridge.map((l) => l.trim()),
    '',
    bankBridge.length
      ? 'BankBridge rewrites bank files and keeps only the standard variables and fields, so anything flagged above would be silently deleted. Move it to the manifest or the page, or remove it.'
      : '',
    'Fix these before continuing (never renumber or reuse a question ID).',
  ].filter((l, i, a) => l !== '' || i < a.length - 1).join('\n');

  process.stderr.write(msg + '\n');
  process.exit(2);                               // exit code 2 = show this to Claude
});
