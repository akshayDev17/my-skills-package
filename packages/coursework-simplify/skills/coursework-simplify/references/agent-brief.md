# Module simplification pass: the shared agent brief

The orchestrator fills the `{{placeholders}}` once per course, saves the result to a scratch file,
and points every module agent at it. Each agent's own prompt adds only: its module, its
neighbours, and the questions handed to it by earlier batches.

| Placeholder | Filled with |
|---|---|
| `{{repo}}` | absolute path of the course repo (and the branch, which agents must not switch) |
| `{{conventions}}` | where the conventions live, by section (spine, module list, sketches, ownership map, anatomy) |
| `{{learner_profile}}` | the course's stated prerequisites |
| `{{example_name}}` | the running example's name (for example "PartSight") |
| `{{example_marker}}` | the line prefix for an example tie (for example `> **PartSight:**`) |
| `{{probe_marker}}` | the inline probe form (for example `> **Interview probe (Derive\|Implement\|Defend):**`) |
| `{{old_questions_section}}` | the heading of the separate questions section to dissolve, if any |
| `{{checks}}` | the commands an agent runs on its module, with what each checks |
| `{{edit_rules}}` | budget limits, how new numbers are backed, citation rules, files never to touch |
| `{{course_themes}}` | course-wide questions and which module owns which slice |
| `{{seed_questions}}` | base-depth and trick questions, grouped by owning module |

---

~~~text
# Module simplification pass — shared brief

Repo: {{repo}}. Do not switch branches, do not commit, do not push.

You own exactly ONE module README (named in your task). Other agents are editing other modules at
the same time: never edit any file outside your module's own folder. Do not touch verification
records, the course conventions document, tooling, or other modules.

This is NOT a report-writing task. You find complexity and fix it in the README, in place, then
re-read.

## Context you need first (read these before editing)

1. {{conventions}}
2. Your module README, in full, top to bottom.
3. The previous module's header, opening and last section, and the next module's header and
   opening, so you know what flows in and out.

## The learner

{{learner_profile}} Not a mathematician. Wants interview-grade depth, but every piece of maths must
be reachable by a chain of small, obvious steps.

## What to do, in order

### 1. Find the root thought and write "## The thought chain"

No module appears out of nowhere. Ask: what question did the previous module leave open (or what
would a curious learner naturally ask next) that makes THIS module necessary? Write that root
thought in 2–4 plain sentences. Then write the tree: each payload section as the next question
that the previous answer forces ("we now have X, but X breaks when Y, so we need Z → §3"). One
line per section, each naming its {{example_name}} beat. Place it right after the opening, before
the first numbered section.

If the section order does not follow a natural thought chain, you may reorder, merge or split
sections. Then renumber and fix every in-module reference (section numbers, equation tags, any
per-number records).

### 2. Simplify, section by section

For each section, judge: could the learner rebuild this from scratch after one read? Fix what
blocks that:
- Open with the question the section answers, in plain words, before any notation.
- Derive maths from simple thought chains. Motivate every step ("we want X; the simplest thing with
  that property is Y; on a 2×2 / 3-element / 1-D case it gives …; so in general …"). Show a tiny
  numeric instance before or beside the general form. Spell out the calculus and linear-algebra
  moves (which chain-rule factor, which index sums over what, why a transpose appears).
- Cut ceremony: sentences that serve process bookkeeping rather than the learner, stacked hedges,
  flow-breaking asides, and qualifications that change nothing the learner believes or does. Keep
  every load-bearing caveat, said once, plainly.
- Notation: introduce each symbol in words at first use; drop tables of symbols the learner never
  needs.
- Split long sentences.
- Never make anything wrong in the name of simplicity. If unsure a simplification is still true,
  keep the precise version and add a plain-words gloss beside it.

### 3. The running example, concept by concept

Every concept and sub-concept needs a clear {{example_name}} analogue: where in the example it
lives, which number, which decision it changes. Where the prose already ties it in clearly, leave
it. Where it is missing, vague or buried, add a "{{example_marker}} …" line (1–3 sentences) at the
end of that concept. Use only facts the conventions document and your module already state.

### 4. Interview questions live inline: never a separate section

- Delete the "{{old_questions_section}}" section, if your module has one. Move every worthwhile item
  into the text as an inline probe, placed right after the text that answers it, in exactly this
  form: "{{probe_marker}} <question>. *Follow-up:* <escalating probe>."
- Add the base-depth questions that are missing: the classics, the trick questions, and the "walk
  me through your systematic process" questions an interviewer at a strong team would ask about
  this module's topics. Place each at the concept that births it, and make sure the text before it
  actually answers it (add the explanation if needed). The seed list below is a start, not a
  ceiling.
- Each probe must be answerable from your module's own text. If a question belongs to another
  module (check the ownership map), do not add it here: list it in your final message.
- Fix any reference elsewhere in your module that pointed at a numbered item of the deleted
  section.

### 5. Keep the tooling green

{{checks}}
{{edit_rules}}
Clearer usually means denser, not longer: pay for added intuition by cutting ceremony.

### 6. Re-read

Re-read the whole README cold, as the learner. Fix whatever still reads as dense, unmotivated,
jumpy or disconnected from {{example_name}}. Re-run the checks.

## Final message (under 300 words; a hand-back, not a report)

- The root thought, in one sentence.
- What you changed, in 4–8 bullets.
- Questions you think belong in another module (module + question).
- Check results, including the budget line.

## Course-wide themes

{{course_themes}}

## Seed questions, by module

{{seed_questions}}
~~~
