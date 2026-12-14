# my-skills-package

A shelf of skill plugins — **one npm package per skill**, each installable on Claude Code,
Codex, Gemini/Antigravity and DeepSeek Harness. Adding a skill means adding a directory under
`packages/`; it does not touch its neighbours, and each package carries its own version.
Plugins that only Claude Code can run live under `plugins/` instead. They are delivered
straight from this repo, with no npm package.

| package | what it does |
|---|---|
| [`coursework-author`](./packages/coursework-author) | Author a structured, module-based self-study course on any topic: syllabus blueprint, one README per module, a fixed module anatomy, then two verification gates (a memory-less logic review and a literature survey). |
| [`coursework-simplify`](./packages/coursework-simplify) | Simplify a module-based course in batches of parallel agents, one per module, rewriting in place: a thought chain that says why the module exists and what each section answers, maths derived in small motivated steps, the running example tied to every concept, and interview questions inline at the concept that births them. |
| [`coursework-tutor`](./packages/coursework-tutor) | Stress-test and repair a module-based course with a student–teacher loop: a closed-book student model learns the course module by module and raises every doubt, and a strong teacher model fixes each gap in place and grades the interview probes for depth. Host-neutral protocol, with a ready adapter for Claude Code's Workflow tool. |
| [`design-decision-audit`](./packages/design-decision-audit) | Audit a codebase for the design decisions and building blocks it uses, then find the gaps (missing decisions) and the swaps (a better choice exists). Grounds every claim in `file:line` and reads its tool vocabulary from the HLD/LLD tool catalogs on demand. |
| [`@akshaydev17/portfolio-app`](./packages/portfolio-app) | Bootstrap a sub-app of the personal site in one command: its Cloudflare Access app for the path, its D1 database id, and its GitHub `production` secrets. With `--public`, a sub-app meant for everyone gets its D1 database, R2 bucket, its one `<prefix>*` Worker route and secrets with no Access step. With `--public-path` (repeatable), a sub-app that is signed in by default also gets a Bypass-for-Everyone Access app on exactly the named public paths. Plans by default and applies on `--apply`. Also ships `verify`, a token-free login check that deploy jobs run first. Not yet published to npm. |
| [`graph-notes`](./plugins/graph-notes) (Claude Code only) | Read and edit your graph-notes graphs (knowledge graphs kept as Obsidian canvases) as notes and links. Bundles the graph-notes MCP server, which uv runs and which signs in through cloudflared, and a skill on editing graphs well. |

## Install

Every host installs the **same** npm package and reads only its own manifest surface out of it.
The marketplace catalogue that lists these packages lives in this repo, because Claude Code
accepts npm as a *plugin* source but not as a *marketplace* source.

**Claude Code**

```sh
claude plugin marketplace add akshayDev17/my-skills-package
claude plugin install coursework-author@akshaydev17-skills
```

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

`graph-notes` is Claude Code only, and comes from this repo rather than npm:

```sh
claude plugin marketplace add akshayDev17/my-skills-package
claude plugin install graph-notes@akshaydev17-skills
```

Verify what actually loaded, rather than trusting the install:

```sh
claude plugin details coursework-author@akshaydev17-skills     # component inventory
claude plugin list                                             # version + enabled
```

## The pair is optional, in both directions

`coursework-author` is also shipped *inside*
[`explainer-video-from-coursework`](https://github.com/akshayDev17/ai-explainer-video): that
plugin vendors a copy of this skill so one install gives you both — author the coursework, then
turn it into videos. The copy is generated (`scripts/sync-coursework-author.mjs` over there) and
gated in that repo's CI, never hand-edited.

Neither direction is forced. Installing the video plugin does not install this package, and
installing this package does not pull in the video toolchain. You get the pairing by choosing
the video plugin; you get a standalone authoring skill by choosing this one.

## Layout

```
packages/<skill>/                 one npm package per skill
  package.json                    dsh.bundle.patch → cordis.patch.yml
  plugin.json                     Agent Plugins manifest (Codex, Gemini/Antigravity)
  .claude-plugin/plugin.json      Claude Code manifest
  cordis.patch.yml + lib/index.js the DSH bundle plugin (serves this package's skills/)
  skills/<skill>/SKILL.md         the skill itself
plugins/<plugin>/                 Claude-only plugins, delivered by path (no npm package)
  .claude-plugin/plugin.json      Claude Code manifest
  .mcp.json, skills/, ...         whatever the plugin ships
.claude-plugin/marketplace.json   Claude Code catalogue
.agents/plugins/marketplace.json  Codex / Antigravity catalogue
scripts/                          version bump, release helpers, CI gates
```

Both catalogue files pin the version a host installs from npm (`source: npm`, `version: ^x.y.z`)
for every package under `packages/`. A plugin under `plugins/` is listed only in the Claude
catalogue, with its path as the source (`"source": "./plugins/<plugin>"`), and
`scripts/check-path-plugins.mjs` checks it.
`scripts/bump-package.mjs` rewrites the pin during a release and
`scripts/check-marketplace-pins.mjs` fails CI when a pin disagrees with its package — a
hand-maintained range rots without a symptom, which is exactly what happened in the video repo.

## Releasing

Nothing publishes on a merge. (A plugin under `plugins/` has no npm package: merging a change to
it is its release.) A release is a manual dispatch of `release.yml`, one package at a
time, with an independent version and a `<package>@<semver>` tag — see
[`RELEASING.md`](./RELEASING.md).
