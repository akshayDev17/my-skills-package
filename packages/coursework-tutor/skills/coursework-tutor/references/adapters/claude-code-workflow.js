export const meta = {
  name: 'coursework-tutoring',
  description: 'A closed-book student model learns a course module by module; a teacher model resolves each doubt by editing the module',
  whenToUse: 'Stress-test a module-based course: every doubt a weak, closed-book learner raises becomes a text fix, and every interview probe is graded for depth.',
  phases: [
    { title: 'Tutoring', detail: 'per module: student reads and raises doubts, teacher triages and edits, repeat until clean; student keeps a notebook' },
  ],
}

// Claude Code adapter for the coursework-tutor protocol (SKILL.md). It holds no prompt text and
// no schema: both arrive in args, read from references/prompts.md and references/schemas.json, so
// every host runs the same protocol.
//
// args: the run arguments of SKILL.md ("Run arguments"), plus
//   prompts: { student, student_followup, probe_with_marker, probe_without_marker, teacher,
//              teacher_rules_edit, teacher_rules_readonly, notebook }   (the blocks of prompts.md)
//   schemas: the parsed contents of schemas.json
//   student_model: a Claude model alias for the student (default 'haiku'); the teacher runs on
//                  the session's model.

const A = args
const P = A.prompts
const MAX_ROUNDS = A.max_rounds || 3
const NOTE_WORDS = A.notebook_words || 700
const STUDENT_MODEL = A.student_model || 'haiku'
const READ_ONLY = new Set(A.read_only || [])

function fill(template, values) {
  return template.replace(/\{\{(\w+)\}\}/g, (whole, key) => (key in values ? String(values[key]) : whole))
}

function moduleValues(mod) {
  const commands = (A.checks || []).map(c => '"' + c.split('{path}').join(mod.path).split('{dir}').join(mod.dir).split('{num}').join(String(mod.num)) + '"')
  return {
    module_label: mod.label,
    module_num: mod.num,
    module_path: A.repo + '/' + mod.path,
    edit_dir: A.repo + '/' + mod.dir,
    notebook: A.notebook,
    learner_profile: A.learner_profile,
    interview_bar: A.interview_bar,
    course_guide: A.course_guide,
    edit_rules: A.edit_rules || 'Follow the course conventions named in the course guide.',
    skip_sections: A.skip_sections || 'nothing',
    probe_marker: A.probe_marker || '',
    checks: commands.length ? commands.join(' and ') : 'the course checks, if any',
    notebook_words: NOTE_WORDS,
  }
}

function feedbackText(teacher) {
  const lines = []
  for (const r of teacher.resolutions || []) lines.push('- doubt ' + r.doubt_index + ' [' + r.verdict + ']: ' + r.explanation_for_student + (r.edit_summary ? ' (edit: ' + r.edit_summary + ')' : ''))
  for (const g of teacher.probe_grades || []) if (g.grade !== 'interview-pass') lines.push('- probe "' + g.probe + '" graded ' + g.grade + ': ' + g.note)
  return lines.join('\n')
}

phase('Tutoring')
const report = []
for (const mod of A.modules) {
  const v = moduleValues(mod)
  const readOnly = READ_ONLY.has(mod.num)
  const probeInstruction = fill(A.probe_marker ? P.probe_with_marker : P.probe_without_marker, v)
  const rounds = []
  let student = null
  let teacher = null
  let feedback = ''
  const maxRounds = readOnly ? 1 : MAX_ROUNDS
  for (let round = 1; round <= maxRounds; round++) {
    const rv = Object.assign({}, v, { round, feedback, probe_instruction: probeInstruction })
    const studentText = fill(P.student, rv) + (round > 1 ? '\n\n' + fill(P.student_followup, rv) : '')
    student = await agent(studentText, {
      label: 'student M' + mod.num + ' r' + round, phase: 'Tutoring', model: STUDENT_MODEL, schema: A.schemas.student_report, agentType: 'general-purpose',
    })
    if (!student) { log('M' + mod.num + ' r' + round + ': student agent failed; moving on'); break }
    const unsure = student.probe_attempts.filter(p => !p.confident).length
    log('M' + mod.num + ' r' + round + ': ' + student.doubts.length + ' doubts, ' + unsure + '/' + student.probe_attempts.length + ' probes unsure')
    if (round > 1 && student.doubts.length === 0 && unsure === 0) { rounds.push({ round, doubts: 0, unsure: 0 }); teacher = null; break }
    const tv = Object.assign({}, rv, {
      student_report: JSON.stringify(student, null, 1),
      teacher_rules: fill(readOnly ? P.teacher_rules_readonly : P.teacher_rules_edit, rv),
    })
    teacher = await agent(fill(P.teacher, tv), {
      label: 'teacher M' + mod.num + ' r' + round, phase: 'Tutoring', schema: A.schemas.teacher_result, agentType: 'general-purpose',
    })
    if (!teacher) { log('M' + mod.num + ' r' + round + ': teacher agent failed; moving on'); break }
    const edited = teacher.resolutions.filter(r => r.verdict === 'edited').length
    const gaps = teacher.probe_grades.filter(g => g.cause === 'text-gap').length
    rounds.push({
      round, doubts: student.doubts.length, unsure, edited, text_gap_probes: gaps,
      verdicts: teacher.resolutions.map(r => r.verdict),
      weak_or_fail: teacher.probe_grades.filter(g => g.grade !== 'interview-pass').map(g => g.grade + ' (' + g.cause + '): ' + g.probe),
      cross_module_notes: teacher.cross_module_notes, checks: teacher.checks,
    })
    log('M' + mod.num + ' r' + round + ': teacher edited ' + edited + ', ' + gaps + ' probe text-gaps')
    if (!teacher.edits_made) break
    feedback = feedbackText(teacher)
  }
  if (student) {
    const nv = Object.assign({}, v, {
      teacher_resolutions: JSON.stringify((teacher && teacher.resolutions) || [], null, 1),
      takeaway: student.one_line_takeaway,
    })
    await agent(fill(P.notebook, nv), { label: 'notebook M' + mod.num, phase: 'Tutoring', model: STUDENT_MODEL, agentType: 'general-purpose' })
  }
  report.push({ module: mod.label, rounds })
}
return report
