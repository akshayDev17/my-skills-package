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

## Install

This is an agent skill, not a library. `npm install coursework-tutor` on its own does nothing: no agent
looks in `node_modules` for skills. Install it with your agent host's plugin command, which fetches
this package for you.

**Claude Code**

```sh
claude plugin marketplace add akshayDev17/my-skills-package
claude plugin install coursework-tutor@akshaydev17-skills
```

If you added the marketplace before this skill was released, refresh it first:
`claude plugin marketplace update akshaydev17-skills`.

**Codex**

```sh
codex plugin marketplace add akshayDev17/my-skills-package
codex plugin add coursework-tutor@akshaydev17-skills
```

**DeepSeek Harness**

```sh
dsh plugin --profile web add coursework-tutor
```

**Gemini / Antigravity**

```sh
agy plugin install https://github.com/akshayDev17/my-skills-package
```

Then start a new session and ask for it, for example: "Tutor this course with a closed-book student and a teacher."

## What's inside

Ships one skill: `skills/coursework-tutor/SKILL.md`. The protocol is host-neutral. The role
prompts (`references/prompts.md`) and the JSON each role returns (`references/schemas.json`) are
shared by every host, and the skill explains how to drive the loop with a subagent tool or a
headless CLI. Claude Code also gets a ready adapter for its Workflow tool,
`references/adapters/claude-code-workflow.js`. Works with Claude Code, Codex, Gemini and DSH; the
`lib/` + `cordis.patch.yml` pairing is DSH's mounting glue only.

Pairs with [`coursework-author`](../coursework-author): author the course first, then tutor it.
