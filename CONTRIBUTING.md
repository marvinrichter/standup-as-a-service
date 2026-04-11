# Contributing

Contributions are welcome. Please ensure your contribution increases the enterprise readiness score.

## Setup

```bash
git clone https://github.com/marvinrichter/standup-as-a-service.git
cd standup-as-a-service
node bin/standup.js  # no install step — zero dependencies
```

## Guidelines

- **New templates** — must be indistinguishable from a real standup. If a scrum master reads it and nods, it's good.
- **New replacements** — must convert honest language into enterprise vocabulary. Test against actual commit messages.
- **Bug fixes** — run `node bin/standup.js` and `node bin/standup.js --honest` to verify output.
- **No dependencies** — the CLI must stay dependency-free. `require('child_process')` is the only import.

## Commit format

```
<type>: <description>

Types: feat, fix, refactor, docs, test, chore, ci
```

## Pull Requests

Open a PR against `main`. Include a before/after example of CLI output if you're changing templates or replacements.
