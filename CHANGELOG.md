# Changelog

All notable changes to standup-as-a-service will be documented here.

## [1.0.0] - 2026-04-11

### Added
- Core standup generation from `git log --oneline --since=yesterday`
- Enterprise vocabulary engine: 11 replacement rules transforming raw commits into stakeholder-safe language
- 5 standup templates with randomized selection
- ANSI color output (blue header, dim dividers, green stats line)
- Monday Recovery Protocol: auto-detects Mondays, looks back to Friday
- `--copy` flag: copies output to clipboard (pbcopy / xclip / clip)
- `--honest` flag: outputs raw git log for brave engineers
- `--version` flag
- `--help` flag
- npm provenance via GitHub Actions OIDC
