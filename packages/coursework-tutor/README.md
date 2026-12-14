# coursework-tutor

Checks that a module-based course is simple enough for a weak learner and dense enough for hard
interviews, and fixes the course where it is not.

A small model plays a closed-book **student**, deliberately a 2.0-GPA reader. It learns the
course module by module from the text alone, keeps a notebook as its memory, and writes down
every step it cannot follow. It also answers each module's interview probes, quoting the lines
each answer rests on. A strong model plays the **teacher**, who knows the whole course. It
triages each doubt as a real gap, already answered, a misread or another module's topic. It fixes
real gaps in the module itself, grades every probe answer against an interview bar, and re-runs
the course's checks. The two take turns, up to three rounds per module, strictly in course order.

Ships one skill: `skills/coursework-tutor/SKILL.md`. The protocol is host-neutral. The role
prompts (`references/prompts.md`) and the JSON each role returns (`references/schemas.json`) are
shared by every host, and the skill explains how to drive the loop with a subagent tool or a
headless CLI. Claude Code also gets a ready adapter for its Workflow tool,
`references/adapters/claude-code-workflow.js`. Works with Claude Code, Codex, Gemini and DSH; the
`lib/` + `cordis.patch.yml` pairing is DSH's mounting glue only.

Pairs with [`coursework-author`](../coursework-author): author the course first, then tutor it.
