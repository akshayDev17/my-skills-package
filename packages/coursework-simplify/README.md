# coursework-simplify

Runs a simplification pass over a module-based course, in batches of parallel agents, one per
module. Each agent rewrites its module in place, with no report. The module opens with the thought
that makes it necessary and the tree of questions behind its sections. Its maths is derived from
small motivated steps, with a tiny numeric case first. Every concept is tied to the course's
running example. Interview questions, including the missing classics and trick questions, sit
inline at the concept that births them, never in a separate section.

Ships one skill: `skills/coursework-simplify/SKILL.md`, with the shared agent brief in
`references/agent-brief.md`. Host-neutral: it needs parallel agents that can edit files, which a
subagent tool, a workflow tool or headless CLI runs provide. Works with Claude Code, Codex, Gemini
and DSH; the `lib/` + `cordis.patch.yml` pairing is DSH's mounting glue only.

Pairs with [`coursework-author`](../coursework-author) (write the course) and
[`coursework-tutor`](../coursework-tutor) (test it against a closed-book weak learner).
