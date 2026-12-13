// Top trainees: one screenshot-sized summary of a day (or all days) for the trainer, ranked by a WORK SCORE built only
// from the evidence of real lab work: steps done, correct answers, pinned evidence. Grades (C/NYC) and the board's
// "✓ Day N C" are shown but never raise the rank. A "Manual submission · Verified" (work sent outside the lab whose
// evidence the trainer checked) counts as a full activity, flagged ✉. Built from the classLog action (sync/Code.gs). Unit-tested in tests/top.test.ts.
import { dayNo } from '../missions/day-no';
import type { Mission, ScenarioPack } from '../missions/types';
import type { ClassLog, LogTrainee } from './activity';
import { timeline, timeOf, stampOf } from './activity';
import { MANUAL_LABEL } from './submit';

/** Points per activity (100 in all). An activity without auto-checked answers gives the answer points to the steps. */
export const POINTS = { steps: 40, answers: 40, evidence: 20 };
/** Correct answers out of every answer the lab can check (empty = wrong), re-checked on the trainee's own seat. */
export type Answers = (t: LogTrainee, m: Mission) => { auto: number; max: number } | null;

export interface ActScore { steps: number; answers: number; evidence: number; score: number; ok: number; max: number }
export interface TopRow {
  t: LogTrainee;
  score: number;            // 0-100: the average work score of the activities
  stepsPts: number; answersPts: number; evidencePts: number;   // the three parts, each averaged over the activities
  ok: number; max: number;  // correct answers / answers the lab can check, all activities together
  done: number;             // activities finished by the trainee (every step done, answers checked)
  submitted: number; c: number; total: number;
  manual: number;           // activities recorded as Manual submission · Verified (full credit)
  checks: number;           // "Check my answers" used
  commands: number; evidence: number; videos: number;
  first: number; last: number;    // first and last dated event of the day (ms)
  latest: string;           // the last thing they did
}

const num = (v: unknown) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };   // the saved state comes from the trainee's browser

/** The work score of one activity: steps done, correct answers, at least one piece of evidence pinned. */
export function actScore(t: LogTrainee, m: Mission, answers: { auto: number; max: number } | null): ActScore {
  const s = t.state ?? {};
  const stepsDone = (s.done?.[m.id] ?? []).filter((id) => m.steps.some((x) => x.id === id)).length;
  const max = answers ? num(answers.max) : 0, ok = max ? Math.min(num(answers!.auto), max) : 0;
  // only an activity with nothing to check gives its answer points to the steps; unanswered answers score 0
  const stepW = m.worksheet?.grade ? POINTS.steps : POINTS.steps + POINTS.answers;
  const steps = m.steps.length ? (stepsDone / m.steps.length) * stepW : 0;
  const ans = max ? (ok / max) * POINTS.answers : 0;
  const evidence = (s.evidence ?? []).some((e) => e.mission === m.title) ? POINTS.evidence : 0;
  return { steps, answers: ans, evidence, score: steps + ans + evidence, ok, max };
}

/** Answers from what the trainee turned in: the latest real submission's auto score (trainer-made rows have max 0). */
export const submittedAnswers = (data: ClassLog): Answers => (t, m) => {
  const sub = data.subs.filter((x) => x.email === t.email && x.act === m.id && num(x.max)).sort((a, b) => a.attempt - b.attempt).pop();
  return sub ? { auto: num(sub.score), max: num(sub.max) } : null;
};

/** Every trainee with real work on the activities (day 0 = all days), best work first. */
export function topRows(data: ClassLog, packs: ScenarioPack[], day: number, answers: Answers = submittedAnswers(data)): TopRow[] {
  const acts = packs.filter((p) => p.day > 0 && (!day || p.day === day)).flatMap((p) => p.missions.filter((m) => m.kind === 'activity'));
  const ids = new Set(acts.map((m) => m.id)), titles = new Set(acts.map((m) => m.title));
  const inDay = (d: number) => !day || d === day;
  const fromSub = submittedAnswers(data);
  const avg = (xs: number[]) => (acts.length ? xs.reduce((a, b) => a + b, 0) / acts.length : 0);
  const rows = data.trainees.map((t): TopRow => {
    const s = t.state ?? {};
    const sub = (m: Mission) => data.subs.filter((x) => x.email === t.email && x.act === m.id).sort((a, b) => a.attempt - b.attempt).pop();
    const per = acts.map((m) => {
      // the live answers, re-checked; when they are not available (or score lower than what was turned in), the submission
      const live = answers(t, m), turned = fromSub(t, m);
      const a = !live || !live.max ? turned : turned && turned.auto / turned.max > live.auto / live.max ? turned : live;
      const sb = sub(m), w = actScore(t, m, a);
      // checked by the trainer outside the lab: full credit (the lab work, if any, is still shown in the counts)
      return { m, sub: sb, w: sb?.manual ? { ...w, steps: m.worksheet?.grade ? POINTS.steps : POINTS.steps + POINTS.answers, answers: m.worksheet?.grade ? POINTS.answers : 0, evidence: POINTS.evidence, score: 100 } : w };
    });
    const ev = timeline(t, packs).filter((e) => e.kind !== 'signin' && inDay(e.day));
    const last = ev[ev.length - 1];
    const fin = (m: Mission) => m.steps.every((x) => (s.done?.[m.id] ?? []).includes(x.id)) && (!m.worksheet || !!s.checked?.[m.worksheet.id]);
    return {
      t, score: Math.round(avg(per.map((x) => x.w.score))),
      stepsPts: Math.round(avg(per.map((x) => x.w.steps))), answersPts: Math.round(avg(per.map((x) => x.w.answers))), evidencePts: Math.round(avg(per.map((x) => x.w.evidence))),
      ok: per.reduce((n, x) => n + x.w.ok, 0), max: per.reduce((n, x) => n + x.w.max, 0),
      done: acts.filter(fin).length, manual: per.filter((x) => x.sub?.manual).length, submitted: per.filter((x) => x.sub && (num(x.sub.max) || x.sub.manual)).length, c: per.filter((x) => x.sub?.verdict === 'C').length, total: acts.length,
      checks: (s.checks ?? []).filter((c) => ids.has(c.mission)).length,
      commands: (s.log ?? []).filter((l) => titles.has(l.mission)).length, evidence: (s.evidence ?? []).filter((e) => titles.has(e.mission)).length,
      videos: Object.keys(s.watchedAt ?? {}).filter((id) => ids.has(id) && s.watched?.[id] !== 'skipped').length,
      first: ev[0]?.at ?? 0, last: last?.at ?? 0,
      latest: last ? `${last.mission && !/(Activity|Task) \d/.test(last.text) ? `${last.mission.replace(/ · .*/, '')}: ` : ''}${last.text}` : '',
    };
  });
  // the best work first; then more evidence, more commands; then who got there first. Verdicts do not count.
  return rows.filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || b.evidence - a.evidence || b.commands - a.commands || (a.last || Infinity) - (b.last || Infinity) || a.t.name.localeCompare(b.t.name));
}

const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const sameDate = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();
const span = (a: number, b: number, allDays: boolean) => (!a ? '' : allDays || !sameDate(a, b) ? `${stampOf(a)} – ${stampOf(b)}` : `${timeOf(a).replace(/:\d\d (?=[AP]M)/, ' ')} – ${timeOf(b).replace(/:\d\d (?=[AP]M)/, ' ')}`);

export function topHtml(data: ClassLog, packs: ScenarioPack[], day: number, limit: number, answers?: Answers): string {
  const all = topRows(data, packs, day, answers), rows = limit ? all.slice(0, limit) : all;
  const days = packs.filter((p) => p.day > 0);
  const pack = days.find((p) => p.day === day);
  const avg = all.length ? Math.round(all.reduce((n, r) => n + r.score, 0) / all.length) : 0;
  const medal = (i: number) => ['🥇', '🥈', '🥉'][i] ?? String(i + 1);
  const body = rows.map((r, i) => `<tr class="${i < 3 ? 'tp-podium' : ''}">
      <td class="tp-rank">${medal(i)}</td>
      <td class="tp-who"><b>${esc(r.t.name || r.t.email)}</b><div class="small muted">Seat ${String(Number(r.t.seat) || 0).padStart(2, '0')}${r.t.team ? ` · ${esc(r.t.team)}` : ''}</div></td>
      <td class="tp-pct" title="Steps ${r.stepsPts}/${POINTS.steps} · Answers ${r.answersPts}/${POINTS.answers} · Evidence ${r.evidencePts}/${POINTS.evidence} (averaged over the activities)"><div class="tp-line"><div class="tp-bar"><span style="width:${r.score}%" class="${r.score === 100 ? 'full' : ''}"></span></div><b>${r.score}</b></div>
        <div class="small muted">steps ${r.stepsPts} · ans ${r.answersPts} · ev ${r.evidencePts}</div></td>
      <td class="center">${r.max ? `${r.ok}/${r.max}<div class="small muted">${Math.round((100 * r.ok) / r.max)}% correct</div>` : '<span class="muted">–</span>'}</td>
      <td class="center">${r.evidence}</td><td class="center">${r.commands}</td>
      <td class="center">${r.done}/${r.total}</td><td class="center">${r.submitted}/${r.total}</td><td class="center">${r.c ? `<span class="tag good">${r.c} C</span>` : '<span class="muted">–</span>'}${r.manual ? `<div class="small" title="${MANUAL_LABEL}">✉ ${r.manual} manual · verified</div>` : ''}</td>
      <td class="center">${r.checks || '–'}</td><td class="center">${r.videos}</td>
      <td class="small nowrap">${esc(span(r.first, r.last, !day))}</td>
      <td class="small tp-latest" title="${esc(r.latest)}">${esc(r.latest)}</td></tr>`).join('');
  return `<div class="topreport">
    <div class="boardbar tp-bar-top"><label class="small muted">Day <select id="tp-day"><option value="0" ${!day ? 'selected' : ''}>All days</option>${days.map((p) => `<option value="${p.day}" ${p.day === day ? 'selected' : ''}>Day ${dayNo(p.day)}</option>`).join('')}</select></label>
      <label class="small muted">Show <select id="tp-limit">${[10, 15, 20, 0].map((n) => `<option value="${n}" ${n === limit ? 'selected' : ''}>${n ? `Top ${n}` : 'Everyone'}</option>`).join('')}</select></label>
      <span class="grow"></span><button class="btn" id="tp-refresh">Refresh</button></div>
    <div class="tp-card">
      <div class="tp-head"><div><div class="kicker">Cyber Threat Monitoring Level I · CTM Virtual Lab</div>
        <h2>${limit ? `Top ${limit} trainees` : 'All trainees'} · ${pack ? `Day ${dayNo(day)}: ${esc(pack.title.replace(/^Day [\d–]+ · /, ''))}` : 'All days'}</h2></div>
        <div class="tp-stamp small muted">As of ${esc(stampOf(data.generated))}</div></div>
      <div class="bstats"><span><b>${all.length}</b> of ${data.trainees.length} trainees working on the activities</span><span><b>${avg}</b> class average work score</span>
        <span><b>${all.filter((r) => r.score === 100).length}</b> with a full score</span><span><b>${all.reduce((n, r) => n + r.submitted, 0)}</b> submitted</span><span><b>${all.reduce((n, r) => n + r.c, 0)}</b> Competent</span></div>
      <table class="rp-table tp-table"><thead><tr><th>#</th><th>Trainee</th><th>Work score</th><th>Correct answers</th><th>Evidence</th><th>Commands</th><th>Finished</th><th>Submitted</th><th>Verdict</th><th>Checks</th><th>Videos</th><th>Active</th><th>Latest activity</th></tr></thead>
        <tbody>${body || '<tr><td colspan="13" class="muted">No lab work on these activities yet.</td></tr>'}</tbody></table>
      <p class="small muted tp-foot">Work score (0–100) = the average over the activities of: steps done (${POINTS.steps} pts), correct answers re-checked on the trainee's own seat, out of every answer (${POINTS.answers} pts), and evidence pinned (${POINTS.evidence} pts). Only real lab work counts: a Competent verdict or "✓ Day C" does not raise the rank; an activity recorded as ✉ ${MANUAL_LABEL} (evidence checked by the trainer outside the lab) counts in full. Ties: more evidence, more commands, then who got there first.</p>
    </div></div>`;
}
