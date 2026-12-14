---
name: coursework-simplify
description: Run a batched simplification pass over a module-based course. Parallel agents, one per module, rewrite each module in place so its maths is derived from simple thought chains, it opens with the thought that makes the module necessary and the tree of questions behind its sections, every concept is tied to the course's running example, and interview questions sit inline at the concept that births them instead of in a separate section. Use when asked to simplify, de-densify or audit the clarity of a coursework, to add thought chains or running-example ties to its modules, to move interview questions inline, or to make sure base-depth interview questions (for example "how do you detect and control CNN hallucination?") are covered by the module that should own them.
---

# Simplify a coursework, module by module, in batches

A course written for experts reads as a wall of correct statements. This pass rewrites each module
so that a learner can rebuild it from scratch after one read, and it does so in the README itself,
not in a report. Four ideas drive it:

- **Every module has a reason to exist.** Some thought, usually the question the previous module
  left open, makes the module necessary. From that root thought grows a tree of questions, one per
  section. The module states both up front, in a `## The thought chain` section.
- **Maths comes from simple thought chains.** Each step is motivated, and a tiny numeric case
  comes before the general form. The calculus and linear-algebra moves are spelled out.
- **Every concept lives in the running example.** If the course has a domain spine (a fictional
  plant, product or company), each concept gets its analogue there: where it lives, which number,
  which decision it changes.
- **Interview questions are born at a concept.** They sit inline, right after the text that
  answers them, never in a separate section. The missing classics and trick questions are added
  where they belong, including course-wide ones whose slices several modules share.

The pass produces no report. Agents fix complexity where they find it, then re-read.

## What the host must provide

- **Parallel agents that can edit files**, each in a fresh context: a subagent tool, a workflow
  tool, or separate headless CLI runs. Without parallelism, run the same agents one at a time.
- **The strongest model available** for the module agents. This is careful rewriting under
  constraints, not a cheap task.
- **Shell access** for the course's checks.

## The procedure

### 1. Scout the course

Find:
- the modules, in order, and the folder each one may edit;
- the conventions document, usually a syllabus or blueprint, with the module anatomy, running
  example, ownership map (which module owns which topic) and module sketches;
- the checks a module must pass (anatomy or tree checkers, per-number provenance, tests) and the
  budget limits;
- any separate interview-questions section to dissolve, and any frozen modules the owner wants left
  untouched.

Ask the user only what you cannot find: which modules to leave out, the batch size (default 5),
and any course-wide question they want covered (for example "CNN hallucination: how to detect and
control it, and the systematic process").

### 2. Change the conventions and the checker before any agent runs

Agents follow what the conventions document and the checker enforce, so change those first:
- **Conventions document.** Add the new anatomy to its module skeleton: a `## The thought chain`
  section after the opening; a plain question opening each section; a running-example line marker
  (for example `> **PartSight:**`); and the inline probe form (for example
  `> **Interview probe (Derive|Implement|Defend):** … *Follow-up:* …`). Remove the separate
  questions section from the skeleton, and update any rule that referred to it.
- **Checker.** Require the thought-chain heading and at least one inline probe. Fail a module that
  still has the separate questions section. Exempt frozen modules by name and keep checking them
  against the old anatomy. Teach any section parser the new heading. Update the test fixtures,
  and add tests for the requirement, the ban and the exemption.
- Run the tool tests. The not-yet-edited modules will fail the new anatomy until their batch lands,
  so track which modules are expected to fail.

### 3. Write the shared brief once

Fill `references/agent-brief.md` and save it to a scratch file. Two parts need real work:
- **Course-wide themes.** Split each course-wide question into the slice each module owns, using
  the ownership map. One module, usually the last or the systems module, assembles the end-to-end
  process and links the others.
- **Seed questions.** For each module, list the base-depth and trick questions a strong
  interviewer would ask about its topics. This is a starting point; the agents add more.

### 4. Dispatch in batches

Run the modules in batches of N parallel agents (default 5), one module each, in course order.
Each agent's prompt is short:
- the path of the shared brief;
- its module, folder and module number, and whether the module has a per-number record;
- its previous and next modules, with a note that earlier modules are already revised (name one as
  a model of the format);
- the questions earlier batches handed to it, each with the module it came from.

Keep a list of handoffs while results come in. An agent's "belongs in another module" list feeds
the next batch's prompts. You can still message an agent that is running in the current batch. A
handoff to a module that is already finished cannot land: record it for a follow-up pass, don't
lose it.

After each batch, before starting the next:
- run the checks on the whole tree, plus the tool tests and any per-number checks;
- spot-check a few of the agents' new numbers yourself by recomputing them;
- note modules sitting at their budget ceiling, since later edits to them need matching cuts.

### 5. Finish

1. **Sweep the cross-module references.** Agents in the same batch renumber sections in parallel,
   so a link written early can point at a section that has since moved. List every "M<n> §<k>"
   reference to a module the pass changed, check each against that module's current headings, and
   fix the stale ones.
2. Run every check and the tool tests once more.
3. Report briefly per module: the root thought, what changed, and where the course-wide themes now
   live. Also report modules at their budget ceiling, handoffs that could not land, and the fact
   that any "verified" status now describes changed text.
4. Commit only when the user says so.

## What to watch for

- **Simplifying grows text.** Motivated steps and tiny examples add words. Agents must pay for them
  by cutting ceremony, or the owner must raise the budget limit before the pass. Ask before
  launching if modules already sit near their ceiling.
- **Correctness beats brevity.** Agents keep the precise statement and add a plain gloss when they
  are unsure a simplification still holds. Claims an earlier review removed must not come back.
- **New numbers need backing.** If the course backs each number with a script and a provenance
  row, every new tiny example needs one too.
- **One owner per question.** A question appears inline in the module that owns its concept. Other
  modules link to it.
- **Follow-up: tutor it.** After the pass, the `coursework-tutor` skill tests the result against a
  closed-book weak learner, module by module.
