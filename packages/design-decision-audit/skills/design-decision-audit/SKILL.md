---
name: design-decision-audit
description: Audit a codebase for the design decisions and building blocks it actually uses, find gaps where a decision should have been made but wasn't, and judge whether a better choice exists for each decision found. Use when asked to audit a codebase, extract design decisions, review architecture, find missing patterns or guardrails, or evaluate whether the right strategy was chosen. Works on backend services and agentic codebases alike.
---

# Design decision audit

Walk a codebase and report three things: what design decisions it already **makes** (inventory), where a decision is **missing** (gaps), and where a different decision would be **better** (swaps). Ground every claim in `file:line`, never in vibes.

## References (fetch on demand)

The vocabulary of design building blocks — a single knob (TTL) up to a whole pattern (Strategy, cache-aside) — lives in the DEVELOPER-NOTES repo. Fetch the file matching the code's altitude:

- **Distributed / backend** →
  - `https://raw.githubusercontent.com/akshayDev17/DEVELOPER-NOTES/master/system-design/high-level-design/problem-solutions/tool-catalog.md` (what each block does)
  - `https://raw.githubusercontent.com/akshayDev17/DEVELOPER-NOTES/master/system-design/high-level-design/problem-solutions/tool-levels.md` (its grain size)
- **In-process / object / concurrency** →
  - `https://raw.githubusercontent.com/akshayDev17/DEVELOPER-NOTES/master/system-design/low-level-design/tool-catalog.md`
  - `https://raw.githubusercontent.com/akshayDev17/DEVELOPER-NOTES/master/system-design/low-level-design/tool-levels.md`

If the fetch fails (offline, private repo, path moved), proceed anyway — the zone checklist below plus your own knowledge of standard patterns is enough. The catalog only sharpens names; it does not change the method.

## Steps

### 1. Recover ground truth
Read the repo's own context first: `AGENTS.md`, `CONTEXT.md`, `CLAUDE.md`, `README`, top-level docs, directory layout. Answer: what does this code *do*, and where does it claim its boundaries?
**Done when** you can state the system's purpose and main components in one paragraph, before consulting the catalogs.

### 2. Inventory — retrieve every decision in use
Walk the code (entry points → services → stores → boundaries). For every non-trivial decision, name the building block it instantiates: a lock, a cache pattern, a retry, a design pattern, a store choice, a concurrency structure. Cite `file:line`.
**Done when** every decision-bearing file you walked is accounted for, none skipped.

### 3. Gaps — find the missing decisions
For each **zone** where a decision has a standard home, check whether one is present; if not, it is a **gap**. Check every zone below, in every component. For each gap state: what's **missing**, **why** this zone demands it (the concrete failure without it), and **what** to add.
**Done when** every zone is checked in every component, and each gap carries a *why* and a *what*.

### 4. Swaps — is there a better decision?
For every decision from step 2, ask whether a better choice exists. A **swap** is warranted when the current choice is correct-but-worse on some axis (latency, contention, coupling, extensibility, correctness under load). For each swap name: the current choice, the better one, **why** better, and the **specific problem** the current choice causes *here*.
**Done when** every decision from step 2 is accepted or swapped, each with an argument — no "looks fine" without a reason.

### 5. Report
Write the report in the format below. Order by impact: correctness first, then latency/cost, then style.

---

## Zones to check (gap checklist)

Check all of these, in every component. A gap is real only if you can name the failure it causes.

**Backend / distributed:**
- public entry point → validation, rate limiting, authn/authz
- every external call → timeout, retry, circuit breaker, idempotency key
- shared mutable state → lock / atomic / confinement
- hot read path → cache (and its invalidation)
- failure path → error handling, backoff + jitter, dead-letter queue
- boundary (API / DB / IO) → DTO or contract, repository abstraction
- async work → queue, ordering guarantee, dedup
- write-heavy or read-heavy store → the store type and shard/replication choice

**Agentic (prompts, tools, agents, orchestration):**
- LLM/tool call → timeout, retry, fallback, structured output validation
- tool execution → input schema, authorization, idempotency, side-effect safety
- prompt / user input → injection and jailbreak guardrails
- memory & context → retrieval, truncation, eviction policy
- agent loop → termination bound, budget, planner/executor separation
- evaluation → held-out evals, regression harness

## Swap rubric (when "better" is real)

A swap is warranted only when the axis improves *for this codebase*, not in the abstract:

- **Correctness under load** — e.g. a plain `HashMap` where threads contend → `ConcurrentHashMap` or a lock.
- **Contention / latency** — e.g. one coarse lock where a read-write lock or striping fits.
- **Coupling / extensibility** — e.g. a hardcoded `switch` on type where a Strategy or Factory fits.
- **Cost / capacity** — e.g. unbounded queue or thread-per-connection where a bounded pool fits.

Do **not** propose a swap that only adds indirection with no named payoff. If the current choice is fine, say so and move on.

## Report format

```
# Decision audit — <repo>

## What it does
<one paragraph from step 1>

## Inventory (decisions in use)
| File:line | Decision / building block | Level | What it's doing here |

## Gaps (decisions that should be here)
| Zone | Component | What's missing | Why it matters | What to add |

## Swaps (a better decision exists)
| File:line | Current choice | Better choice | Why better | Problem with current |

## Top 5 by impact
<the five gaps/swaps that matter most, each with the concrete failure it prevents>
```
