# Releasing

One repo, one npm package per skill, independent versions. Nothing publishes on a merge:
a release is a **manual dispatch** of `.github/workflows/release.yml`.

## One-time setup — a Trusted Publisher per package

For each package under `packages/`, on npmjs.com ([Trusted Publishing](https://docs.npmjs.com/trusted-publishers)):

| Field | Value |
|---|---|
| Repository | `akshayDev17/my-skills-package` |
| Workflow filename | `release.yml` |
| Package | e.g. `coursework-author` |
| Allow npm publish | **check it** |

No long-lived token exists anywhere; the workflow exchanges a short-lived OIDC token.

### First publish of a new package

npm lets a Trusted Publisher be registered only for a package that already exists, so a new
package's first version is published by hand, by the repo owner, from a clean checkout of `main`:

```sh
npm login
cd packages/<skill> && npm publish --access public
```

Then register its Trusted Publisher (above). npm marks a new configuration "not yet validated"
until one publish goes through it, so dispatch a release of the package to validate it. Until the
first publish and the registration are both done, the release workflow cannot publish the package:
its publish step fails with a 404, and nothing is committed or tagged.

The hand publish creates no git tag. The first release through the workflow tags its own version;
to tag the hand-published version as well, dispatch once with `version` set to it.

## Releasing a package

1. Actions → **release** → *Run workflow*.
2. Pick the `package`, and a `bump` (`patch` / `minor` / `major`) — or set an explicit
   `version`, which overrides the bump.
3. The workflow computes the next version from the latest `<package>@<semver>` tag
   (falling back to `package.json`), bumps that package's three manifests **and its pin in
   both marketplace catalogues**, publishes, waits for the registry to confirm the version
   is readable, and only then commits + tags + pushes.

Publishing before tagging is deliberate: a failed publish must not consume a version — and
nothing is committed until the registry answers for the version, so a publish that consumed
a version without shipping it cannot be papered over by a tag. The wait is not paranoia: npm
answers 404 for a version it accepted seconds earlier (*"your package is being processed and
may take a few minutes to become available"*), so the workflow polls for up to 12 minutes.

If a run dies after publishing but before its bookkeeping, re-dispatch with an explicit
`version` equal to the published one: the workflow sees it already on the registry, skips the
publish, and finishes the commit + tag.

## Tag convention

`<package>@<semver>` — e.g. `coursework-author@1.0.0`. Per-package tags keep
`git describe --match "$PKG@*"` unambiguous when several packages carry different versions.

## Adding a skill

1. `packages/<skill>/` with `package.json`, `plugin.json`, `.claude-plugin/plugin.json`,
   `cordis.patch.yml`, `lib/index.js`, `skills/<skill>/SKILL.md`.
2. Add a `plugins[]` entry for it in **both** catalogues — `.claude-plugin/marketplace.json` and
   `.agents/plugins/marketplace.json` — with `source: { source: "npm", package: "<npm name>",
   version: "^<current>" }`. A package that is not listed there cannot be installed on Claude,
   Codex or Antigravity at all, and `scripts/check-marketplace-pins.mjs` fails CI until it is.
3. Add the package's npm name to the `package` options in `.github/workflows/release.yml`. A
   scoped name (`@scope/<skill>`) still lives in `packages/<skill>/`; its tag is
   `@scope/<skill>@<semver>`.
4. Register its trusted publisher (above).

## Claude-only plugins under `plugins/`

A plugin under `plugins/` (such as `graph-notes`) has no npm package, tag or release run. Claude
Code installs it from this repo's default branch, by the path its entry in
`.claude-plugin/marketplace.json` names (`"source": "./plugins/<plugin>"`). Merging a change to it
is its release. Bump `version` in its `.claude-plugin/plugin.json` whenever it changes, because
installed copies update only when that version changes. It is not listed in
`.agents/plugins/marketplace.json`, and `scripts/check-path-plugins.mjs` checks both catalogues
in CI.
