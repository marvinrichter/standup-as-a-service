#!/usr/bin/env node
'use strict';

const { execSync } = require('child_process');

// ---------------------------------------------------------------------------
// Enterprise vocabulary engine
// ---------------------------------------------------------------------------

const TEMPLATES = [
  'Yesterday I resolved critical infrastructure concerns regarding {commit}. Today I will continue addressing technical obligations in alignment with sprint objectives. Blockers: none at this time, pending external dependency alignment.',
  'Yesterday I delivered high-impact contributions to our shared technical roadmap, specifically around {commit}. Today I will maintain momentum across multiple workstreams. Blockers: none identified (stakeholder awareness ongoing).',
  'Yesterday I successfully navigated complex technical challenges related to {commit}. Today I will continue executing against sprint commitments. Blockers: none, though I am proactively monitoring the situation.',
  'Yesterday I made meaningful progress on {commit}, contributing directly to our team\'s delivery velocity. Today I will focus on continued execution. Blockers: none currently — external dependencies are being tracked.',
  'Yesterday I addressed {commit} in alignment with architectural guidelines and sprint objectives. Today I will continue this effort. Blockers: none, pending cross-team dependency resolution.',
];

const REPLACEMENTS = [
  [/\b[A-Z]+-\d+\b/g,                              'the tracked initiative'],
  [/^(fix|feat|chore|docs|refactor|test|perf|style|ci|build):\s*/i, ''],
  [/\b(bug|error|crash|exception|broken|failure)\b/gi, 'infrastructure concern'],
  [/\b(fixed?|fixes|fixed)\b/gi,                   'resolved'],
  [/\b(adds?|added|adding)\b/gi,                   'implemented'],
  [/\b(removes?|removed|removing|deleted?)\b/gi,   'deprecated'],
  [/\b(wip|tmp|temp|hack|workaround|quick.fix)\b/gi, 'iterative solution'],
  [/\b(tests?|spec|specs)\b/gi,                    'quality assurance coverage'],
  [/\b(revert|rollback)\b/gi,                      'strategic course correction'],
  [/\b(merge|merged)\b/gi,                         'integrated'],
  [/\b(update[sd]?|upgrading?)\b/gi,               'enhanced'],
];

function sanitize(rawLine) {
  let msg = rawLine.replace(/^[a-f0-9]{6,}\s+/, '').trim();  // strip SHA prefix
  for (const [pattern, replacement] of REPLACEMENTS) {
    msg = msg.replace(pattern, replacement);
  }
  return msg.trim().toLowerCase() || 'ongoing technical obligations';
}

function getCommits() {
  try {
    const raw = execSync('git log --oneline --since=yesterday', {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim();

    if (!raw) return ['ongoing technical obligations'];

    return raw.split('\n').map(sanitize).filter(Boolean);
  } catch {
    return ['ongoing technical obligations'];
  }
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ---------------------------------------------------------------------------
// --honest: print raw git log
// ---------------------------------------------------------------------------

if (process.argv.includes('--honest')) {
  try {
    const raw = execSync('git log --oneline --since=yesterday', { encoding: 'utf8' }).trim();
    process.stdout.write(
      raw
        ? raw + '\n'
        : '(nothing committed yesterday — external dependency alignment in progress)\n'
    );
  } catch {
    process.stdout.write('(not a git repository — blocker: unclear)\n');
  }
  process.exit(0);
}

// ---------------------------------------------------------------------------
// --help
// ---------------------------------------------------------------------------

if (process.argv.includes('--help') || process.argv.includes('-h')) {
  process.stdout.write(`
standup-as-a-service™

Usage:
  npx standup-as-a-service           Generate enterprise standup from git history
  npx standup-as-a-service --honest  Show the raw git log instead

Options:
  --honest    Output actual commit messages (not recommended for production use)
  --help      Show this message

Part of the Redundant Services universe — https://redundant.services
`);
  process.exit(0);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const commits  = getCommits();
const standup  = pick(TEMPLATES).replace('{commit}', pick(commits));
const divider  = '\u2500'.repeat(60);

process.stdout.write(`
Standup-as-a-Service\u2122
${divider}
${standup}
${divider}
Generation time: 0.3s  \u00b7  Blockers avoided: ${commits.length}  \u00b7  Enterprise-ready: \u2713

`);
