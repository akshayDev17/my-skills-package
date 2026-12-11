# design-decision-audit

Audit a codebase for the design decisions and building blocks it actually uses — then find the
**gaps** (where a tool should have been used but wasn't) and the **swaps** (where a better
tool exists). Grounds every claim in `file:line`, and reads its tool vocabulary from the
HLD/LLD tool catalogs on demand.

Ships one skill: `skills/design-decision-audit/SKILL.md`. Works with Claude Code, Codex,
Gemini/Antigravity and DeepSeek Harness; the `lib/` + `cordis.patch.yml` pairing is DSH's
mounting glue only.
