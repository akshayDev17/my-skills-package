# coursework-author

Author a structured, module-based self-study course on any technical topic: a
`syllabus.md` blueprint, one `README.md` per module in a fixed anatomy, and two
verification gates — a memory-less logic review and a literature survey — that a module
must clear before it is marked `✅ verified`.

## Install

This is an agent skill, not a library. `npm install coursework-author` on its own does nothing: no agent
looks in `node_modules` for skills. Install it with your agent host's plugin command, which fetches
this package for you.

**Claude Code**

```sh
claude plugin marketplace add akshayDev17/my-skills-package
claude plugin install coursework-author@akshaydev17-skills
```

If you added the marketplace before this skill was released, refresh it first:
`claude plugin marketplace update akshaydev17-skills`.

**Codex**

```sh
codex plugin marketplace add akshayDev17/my-skills-package
codex plugin add coursework-author@akshaydev17-skills
```

**DeepSeek Harness**

```sh
dsh plugin --profile web add coursework-author
```

**Gemini / Antigravity**

```sh
agy plugin install https://github.com/akshayDev17/my-skills-package
```

Then start a new session and ask for it, for example: "Author a course on <topic>."

## What's inside

Ships one skill: `skills/coursework-author/SKILL.md`. Works with Claude Code, Codex,
Gemini and DSH; the `lib/` + `cordis.patch.yml` pairing is DSH's mounting glue only.

Consumed by [`explainer-video-from-coursework`](https://github.com/akshayDev17/ai-explainer-video),
which vendors this skill at release time so that installing the video pipeline also gives
you the authoring half. That is a soft pairing: authoring a course never requires video,
and video work never requires this package to be installed separately.
