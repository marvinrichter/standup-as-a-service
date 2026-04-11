#!/usr/bin/env node
'use strict';

const { execSync } = require('child_process');

// ---------------------------------------------------------------------------
// ANSI colors — no dependencies
// ---------------------------------------------------------------------------

const c = {
  reset:  '\x1b[0m',
  bold:   '\x1b[1m',
  dim:    '\x1b[2m',
  white:  '\x1b[97m',
  green:  '\x1b[92m',
  blue:   '\x1b[94m',
};

// ---------------------------------------------------------------------------
// Enterprise vocabulary engine
// ---------------------------------------------------------------------------

const TEMPLATES = [
  '{period} I resolved critical infrastructure concerns regarding {commit}. Today I will continue addressing technical obligations in alignment with sprint objectives. Blockers: none at this time, pending external dependency alignment.',
  '{period} I delivered high-impact contributions to our shared technical roadmap, specifically around {commit}. Today I will maintain momentum across multiple workstreams. Blockers: none identified (stakeholder awareness ongoing).',
  '{period} I successfully navigated complex technical challenges related to {commit}. Today I will continue executing against sprint commitments. Blockers: none, though I am proactively monitoring the situation.',
  '{period} I made meaningful progress on {commit}, contributing directly to our team\'s delivery velocity. Today I will focus on continued execution. Blockers: none currently — external dependencies are being tracked.',
  '{period} I addressed {commit} in alignment with architectural guidelines and sprint objectives. Today I will continue this effort. Blockers: none, pending cross-team dependency resolution.',
];

const REPLACEMENTS = [
  [/\b[A-Z]+-\d+\b/g,                                       'the tracked initiative'],
  [/^(fix|feat|chore|docs|refactor|test|perf|style|ci|build):\s*/i, ''],
  [/\b(bug|error|crash|exception|broken|failure)\b/gi,       'infrastructure concern'],
  [/\b(fixed?|fixes)\b/gi,                                   'resolved'],
  [/\b(adds?|added|adding)\b/gi,                             'implemented'],
  [/\b(removes?|removed|removing|deleted?)\b/gi,             'deprecated'],
  [/\b(wip|tmp|temp|hack|workaround|quick[-. ]?fix)\b/gi,   'iterative solution'],
  [/\b(tests?|spec|specs)\b/gi,                              'quality assurance coverage'],
  [/\b(revert|rollback)\b/gi,                                'strategic course correction'],
  [/\b(merge[sd]?)\b/gi,                                     'integrated'],
  [/\b(update[sd]?|upgrades?|upgrading)\b/gi,                'enhanced'],
];

// ---------------------------------------------------------------------------
// Monday detection — on Mondays, look back to Friday
// ---------------------------------------------------------------------------

function getSince() {
  const day = new Date().getDay(); // 0=Sun, 1=Mon
  return day === 1 ? 'last friday' : 'yesterday';
}

function getPeriod(since) {
  return since === 'last friday' ? 'Last week' : 'Yesterday';
}

function sanitize(rawLine) {
  let msg = rawLine.replace(/^[a-f0-9]{6,}\s+/, '').trim();
  for (const [pattern, replacement] of REPLACEMENTS) {
    msg = msg.replace(pattern, replacement);
  }
  return msg.trim().toLowerCase() || 'ongoing technical obligations';
}

function getCommits(since) {
  try {
    const raw = execSync(`git log --oneline --since="${since}"`, {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim();

    if (!raw) return [];

    return raw.split('\n').map(sanitize).filter(Boolean);
  } catch {
    return [];
  }
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

// ---------------------------------------------------------------------------
// --copy: copy output to clipboard (no dependencies)
// ---------------------------------------------------------------------------

function copyToClipboard(text) {
  const plain = text.replace(/\x1b\[[0-9;]*m/g, ''); // strip ANSI for clipboard
  try {
    if (process.platform === 'darwin') {
      execSync('pbcopy', { input: plain, stdio: ['pipe', 'pipe', 'pipe'] });
      return true;
    }
    if (process.platform === 'linux') {
      execSync('xclip -selection clipboard', { input: plain, stdio: ['pipe', 'pipe', 'pipe'] });
      return true;
    }
    if (process.platform === 'win32') {
      execSync('clip', { input: plain, stdio: ['pipe', 'pipe', 'pipe'] });
      return true;
    }
  } catch {
    return false;
  }
  return false;
}

// ---------------------------------------------------------------------------
// --version
// ---------------------------------------------------------------------------

if (process.argv.includes('--version') || process.argv.includes('-v')) {
  const { version } = require('../package.json');
  process.stdout.write(`standup-as-a-service v${version}\n`);
  process.exit(0);
}

// ---------------------------------------------------------------------------
// --honest: print raw git log
// ---------------------------------------------------------------------------

if (process.argv.includes('--honest')) {
  const since = getSince();
  try {
    const raw = execSync(`git log --oneline --since="${since}"`, { encoding: 'utf8' }).trim();
    process.stdout.write(
      raw
        ? raw + '\n'
        : `(nothing committed ${since} — external dependency alignment in progress)\n`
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
${c.blue}${c.bold}standup-as-a-service™${c.reset}

${c.bold}Usage:${c.reset}
  npx standup-as-a-service           Generate enterprise standup from git history
  npx standup-as-a-service --copy    Generate and copy to clipboard
  npx standup-as-a-service --honest  Show the raw git log instead
  npx standup-as-a-service --version Show version

${c.bold}Options:${c.reset}
  --copy        Copy output to clipboard (pbcopy / xclip / clip)
  --honest      Output actual commit messages (not recommended for production use)
  --version     Show version number
  --help        Show this message

${c.dim}Mondays automatically look back to Friday. You're welcome.${c.reset}

Part of the Redundant Services universe — ${c.dim}https://redundant.services${c.reset}
`);
  process.exit(0);
}

// ---------------------------------------------------------------------------
// Main
// ---------------------------------------------------------------------------

const since    = getSince();
const period   = getPeriod(since);
const commits  = getCommits(since);
const commitMsg = commits.length > 0 ? pick(commits) : 'ongoing technical obligations';
const standup  = pick(TEMPLATES)
  .replace('{period}', period)
  .replace('{commit}', commitMsg);
const divider  = c.dim + '\u2500'.repeat(60) + c.reset;
const blocked  = commits.length;
const doCopy   = process.argv.includes('--copy');

const output = `
${c.blue}${c.bold}Standup-as-a-Service\u2122${c.reset}
${divider}
${c.white}${standup}${c.reset}
${divider}
${c.green}Generation time: 0.3s  \u00b7  Blockers avoided: ${blocked}  \u00b7  Enterprise-ready: \u2713${c.reset}
`;

process.stdout.write(output + '\n');

if (doCopy) {
  const copied = copyToClipboard(output);
  process.stdout.write(
    copied
      ? `${c.dim}✓ Copied to clipboard${c.reset}\n\n`
      : `${c.dim}⚠ Could not copy — pbcopy/xclip/clip not available${c.reset}\n\n`
  );
}
