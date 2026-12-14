---
name: coursework-tutor
description: Stress-test and repair a module-based self-study course with a student–teacher loop. A small closed-book student model learns the course module by module and raises every doubt; a strong teacher model resolves each doubt by editing the module, and grades the student's interview-probe answers for depth. Use when asked to check whether a course is simple enough for a weak learner yet dense enough for hard interviews, to run a "dumb student / smart teacher" pass, a tutoring pass, or a learnability review of a coursework built with coursework-author or any course with one README per module.
---

# Tutor a coursework: closed-book student, editing teacher

A course written by experts fails quietly: the author never notices the step they skipped, the term
they never defined, or the interview question the text cannot actually support. This skill finds
those failures the way a real learner would. A deliberately weak, closed-book **student** reads the
course in order and writes down every place it gets stuck. A strong **teacher** who knows the whole
course decides, doubt by doubt, whether the text has a gap (and fixes it in place) or the student
misread. They take turns, module by module, until the student has no doubts left.

The bar is two-sided, and the teacher holds both:
- **Simple enough:** a 2.0-GPA student who knows only the stated prerequisites can learn every
  module fully, from the text alone.
- **Dense enough:** after the module, that student can answer the course's interview probes at the
  level of a hard interview. A probe the text can only support weakly is a gap, even with no doubt
  raised.

Use it on a course that is already written: modules exist, in order, one README each. On a
half-written course the teacher's edits are wasted.

## What the host must provide

The protocol is host-neutral. It needs three things from whatever agent harness runs it:

1. **Fresh agents.** Every role call runs in a new context that has no memory of the earlier calls.
   This is what makes the student closed-book. Any of these work: a subagent tool, a workflow or
   orchestration tool, or one headless CLI run per call. Never play both roles in your own
   context: you already know the whole course, so your "student" would never get stuck.
2. **A choice of model per call.** The **student model** is the smallest instruction-following
   model the host can start, such as a "mini", "flash", "haiku" or "lite" tier. The **teacher
   model** is the strongest one available. If the host cannot choose a model per call, run the
   student on the same model under the closed-book prompt. Its doubts get fewer, but the protocol
   still holds. Tell the user that this is a weaker test.
3. **File access** for both roles. Both read the course, the teacher edits it and runs its checks,
   and the student keeps a notebook.

The role prompts are in `references/prompts.md` and the JSON each role returns is defined in
`references/schemas.json`, both beside this file. Every host uses those two files unchanged. An
adapter only drives the loop.

## Why closed-book beats a dumber model

The user may ask for "an even dumber model" as the student. The smallest capable tier is the right
floor. The lever is not raw weakness. A weaker model mostly misreads and invents, and the teacher
would then edit the course to cure the model's errors instead of the text's gaps, bloating modules.
What makes the student a faithful probe is discipline:
- **Closed book:** it may use only the module, earlier modules and its own notebook. Anything it
  "knows" that the course has not taught is reported as a `needs-outside-knowledge` doubt. That is
  the single most valuable doubt kind, because it exposes silent assumptions.
- **Literal reading:** it loses the thread when a step is skipped or a symbol is not re-defined
  nearby, and it does not fill gaps with clever guesses.
- **Answers with receipts:** every probe answer must quote the module lines it rests on, and say
  whether it was a guess.

The teacher's `misread` verdict absorbs the student's own mistakes, so they cost no edits.

## Before launching: scout, then ask

Scout the course yourself first:
1. **List the modules in order**, with each README path and the folder the teacher may edit.
2. **Find the conventions document** the teacher must follow: the syllabus or blueprint (module
   anatomy, running example, which module owns which topic). For a coursework-author course this
   is `syllabus.md` (§2 the spine, §4–§6 the module list, sketches and ownership map, §11 the
   anatomy).
3. **Find the checks** a module edit must pass, such as a tree or anatomy checker, a provenance or
   number checker, or tests. These become `checks`.
4. **Find the probe marker**, the line prefix of the course's inline interview questions (for
   example `> **Interview probe`). If questions live in a separate section instead, leave it unset
   and the student answers whatever review questions it finds.
5. **Measure the budget headroom.** If modules sit at a word ceiling, the teacher's edits will
   collide with it.

Then ask the user, in a single question round, only what changes the run:
- **Frozen modules:** which modules the teacher must not edit (`read_only`). The student still
  learns from them. The teacher explains instead of editing and logs each real gap for the owner.
- **Budget rule:** keep the ceilings (every addition paid for by a cut), raise them, or ignore them
  for now. If raised, change the checker's limits before launching, not inside the run.
- **Commit first:** commit pending work so the tutoring edits land as their own reviewable diff.
- **Cost:** say it plainly. Each module takes 2–3 rounds. The student is cheap. The teacher reads the
  course and edits, at roughly 150–250k tokens per round. A 20-module course runs several hours and
  several million tokens.

## The loop

Modules run strictly in order, because each module builds on the student's notebook from the ones
before, and the teacher's edits change what the next round reads. Never parallelise modules. For
each module:

1. **Student** (student model, `student` prompt, plus `student_followup` from round 2). It reads
   its notebook, then the module. It returns a `student_report`: its doubts (section, exact quote,
   kind, question) and a closed-book answer to every probe, with supporting quotes and a
   confidence flag.
2. **Stop check.** From round 2 on, stop when the report has no doubts and no unsure probes.
3. **Teacher** (teacher model, `teacher` prompt with `teacher_rules_edit`, or
   `teacher_rules_readonly` for a frozen module). It triages each doubt as `edited`, `pointer`,
   `misread` or `out-of-scope`, and grades every probe (`interview-pass` / `weak` / `fail`, cause
   `text-gap` / `student-error`). It fixes every gap in place, runs the checks, and returns a
   `teacher_result` with an explanation to the student for every doubt.
4. **Repeat** with `feedback` built from that result (`feedback_line`), up to `max_rounds`. Stop
   early if the teacher made no edits. A frozen module gets one round.
5. **Notebook** (student model, `notebook` prompt). The student appends a short section, in its own
   words, to its notebook outside the repo. That file is its only memory of the module later.

Validate each role's JSON against its schema. On a mismatch, re-ask the same fresh agent once,
and if it still fails, log the module and move on. Keep each module's reports: they are the run's
record.

### Run arguments

| Key | Meaning |
|---|---|
| `repo` | Absolute path to the course repo. |
| `notebook` | Absolute path of the student's notebook. Keep it outside the repo, in a scratch directory. |
| `modules` | `[{num, label, path, dir}]` in course order: `path` is the README relative to `repo`; `dir` is the only folder the teacher may edit for that module. |
| `read_only` | Module numbers the teacher must not edit. Each gets one round. |
| `learner_profile` | What the student knew before the course. Copy the course's stated prerequisites. |
| `interview_bar` | The competence the course promises, such as "pass the hardest CNN-focused MLE and data-scientist interviews". |
| `course_guide` | What the teacher reads first for conventions, such as "syllabus.md §2, §4–§6 and §11". |
| `edit_rules` | Course-specific rules in one string: the anatomy to keep, budget limits, how new numbers are backed (for example scripts plus provenance rows), citation rules, and files never to touch (verification records, other modules). |
| `checks` | Shell commands run from the repo root after editing; `{path}`, `{dir}`, `{num}` are substituted. |
| `probe_marker` | Optional. The prefix of inline interview-question lines. |
| `skip_sections` | Optional. Sections the student does not study, such as "Where the literature disagrees, Sources, verification records". |
| `max_rounds` | Default 3. |
| `notebook_words` | Default 700 words per module. |

## Adapters: running the loop on your host

**Claude Code: the Workflow tool.** Use `references/adapters/claude-code-workflow.js`. Read it and
pass its full text unchanged as the Workflow tool's `script`. Its `args` are:
- the run arguments above;
- `prompts`, an object mapping each block name in `prompts.md` (`student`, `student_followup`,
  `probe_with_marker`, `probe_without_marker`, `teacher`, `teacher_rules_edit`,
  `teacher_rules_readonly`, `notebook`) to that block's text;
- `schemas`, the parsed `schemas.json`;
- optionally `student_model`, which defaults to `haiku`. The teacher runs on the session's model.

Invoking this skill is the user's opt-in to that orchestration. If `/workflows` is unavailable,
read the run's `journal.jsonl` (the launch result prints its directory) to report progress.

**Any host with a subagent tool and per-call model choice** (for example Claude Code's Agent tool,
or a harness's own subagent or task tool). Drive the loop yourself, one module at a time:
1. Start a fresh student agent on the student model with the filled `student` prompt. Parse its
   JSON.
2. Start a fresh teacher agent on the teacher model with the filled `teacher` prompt.
3. Pass the feedback to the next fresh student round.

Keep only the parsed reports in your own context, never the module text.

**Any host with a headless CLI.** Run one non-interactive invocation per role call, each a new
process with the model flag set and the filled prompt as input. Ask for JSON on standard output,
and save each report to a file in the scratch directory, named like `M07-r2-student.json`. A
small driver script, in any language, can run the loop from those files. Check your CLI's
documentation for its model and non-interactive flags. Do not guess them.

Whatever the adapter, the prompts, schemas, stop rules and order are the ones above.

## Watching progress

Report from the saved reports, never from memory: the doubts per round, the verdicts, weak or
failed probes, and the gaps logged for frozen modules. On Claude Code's Workflow adapter the
reports live in the run's `journal.jsonl`:

```python
import json, collections
lab = None
for line in open("journal.jsonl"):
    e = json.loads(line)
    if e.get("type") == "started": lab = e["label"]
    r = e.get("result") if e.get("type") == "result" else None
    if isinstance(r, dict) and "doubts" in r:
        print(lab, len(r["doubts"]), "doubts;", sum(not p["confident"] for p in r["probe_attempts"]), "unsure")
    elif isinstance(r, dict) and "resolutions" in r:
        print(lab, collections.Counter(x["verdict"] for x in r["resolutions"]),
              collections.Counter(g["grade"] for g in r["probe_grades"]))
```

## After the run

1. Run every course check across the whole tree, not only per module.
2. Report per module: rounds taken, doubts and their verdicts, probes still weak, growth in size,
   and the cross-module notes. Name the frozen modules' logged gaps separately: the owner decides
   on those.
3. Cross-module notes that point to modules already tutored are not fixed by this run. List them
   and offer a follow-up pass.
4. Status labels such as "verified" now describe text that changed. Say so, and leave the
   decision to the owner.
5. Commit only when the user says so.
