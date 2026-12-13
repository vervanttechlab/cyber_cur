// Class report for trainer accounts: who has signed in to the lab, who is following the demo videos and
// practice missions, and who has started or finished each activity. The raw data comes from the sync
// server (report action in sync/Code.gs); everything here is plain functions so it can be unit-tested.
import { dayNo } from '../missions/day-no';
import type { Mission, ScenarioPack } from '../missions/types';
import { stampOf } from './activity';
import type { ExamInfo } from './assess';

export interface ReportTrainee {
  email: string; name: string; seat: number; team?: string;
  signedIn: boolean;            // has signed in at least once (has a Progress row)
  firstSignIn: number; lastSync: number; updated: number;   // ms (0 = unknown)
  done: Record<string, string[]>;        // missionId -> completed step ids
  checked: Record<string, boolean>;      // worksheetId -> "Check my answers" used
  videos: Record<string, number>;        // video file -> first opened (ms)
  started: Record<string, number>;       // missionId -> first worked on (ms)
  filled: Record<string, number>;        // worksheetId -> number of fields with an answer
  exam?: ExamResult;                     // Day 10 Post-Test, from the Post-Test Sheet
}
export interface ExamResult { state: 'NONE' | 'PROGRESS' | 'SUBMITTED'; at: number; score: number; pct: number; result: string; flag: string; status: string; past: { at: number; score: number }[] }
export const EXAM_DAY = 10, EXAM_ITEMS = 50;
export type ExamStatus = 'Not yet taken' | 'In progress' | 'Passed' | 'Not yet passed';
export function examStatus(t: ReportTrainee): ExamStatus {
  const x = t.exam;
  return x?.state === 'SUBMITTED' ? (/^PASSED/i.test(x.result) ? 'Passed' : 'Not yet passed') : x?.state === 'PROGRESS' ? 'In progress' : 'Not yet taken';
}
export interface ReportData { trainees: ReportTrainee[]; openDays: number[]; generated: number; exam?: ExamInfo | null }

export const STATUS = ['Not signed in', 'Signed in, not started', 'Following the demos', 'Doing activities', 'Day finished'] as const;
export type Status = typeof STATUS[number];
export interface Count { n: number; total: number; names: string[] }
export interface DayProgress { videos: Count; practiceStarted: Count; practiceDone: Count; actsStarted: Count; actsDone: Count; status: Status }

const count = (list: Mission[], ok: (m: Mission) => boolean): Count => {
  const hit = list.filter(ok);
  return { n: hit.length, total: list.length, names: hit.map((m) => m.title.replace(/^Practice: /, '')) };
};
const steps = (t: ReportTrainee, m: Mission) => (t.done[m.id] ?? []).filter((id) => m.steps.some((s) => s.id === id)).length;

export function dayProgress(t: ReportTrainee, pack: ScenarioPack): DayProgress {
  const practice = pack.missions.filter((m) => m.kind === 'practice');
  const acts = pack.missions.filter((m) => m.kind === 'activity');
  const videos = count(practice.filter((m) => m.video), (m) => !!t.videos[m.video!]);
  const practiceStarted = count(practice, (m) => !!t.started[m.id] || steps(t, m) > 0);
  const practiceDone = count(practice, (m) => m.steps.length > 0 && steps(t, m) === m.steps.length);
  const actsStarted = count(acts, (m) => !!t.started[m.id] || steps(t, m) > 0 || !!(m.worksheet && t.filled[m.worksheet.id]));
  const actsDone = count(acts, (m) => steps(t, m) === m.steps.length && (!m.worksheet || !!t.checked[m.worksheet.id]));
  const status: Status = !t.signedIn ? 'Not signed in'
    : acts.length && actsDone.n === acts.length ? 'Day finished'
    : actsStarted.n ? 'Doing activities'
    : videos.n || practiceStarted.n ? 'Following the demos'
    : 'Signed in, not started';
  return { videos, practiceStarted, practiceDone, actsStarted, actsDone, status };
}

/** The day the report opens on: the newest day the trainer opened, else the newest day anyone worked on. */
export function defaultDay(data: ReportData, packs: ScenarioPack[]): number {
  const days = packs.filter((p) => p.day > 0).map((p) => p.day);
  const open = data.openDays.filter((d) => days.includes(d));
  if (open.length) return Math.max(...open);
  const used = days.filter((d) => data.trainees.some((t) => dayProgress(t, packs.find((p) => p.day === d)!).status !== 'Signed in, not started' && t.signedIn));
  return used.length ? Math.max(...used) : Math.min(...days);
}

export function daySummary(data: ReportData, pack: ScenarioPack) {
  const rows = data.trainees.map((t) => ({ t, p: dayProgress(t, pack) }));
  const at = (...s: Status[]) => rows.filter((r) => s.includes(r.p.status)).length;
  return {
    total: rows.length,
    signedIn: rows.filter((r) => r.t.signedIn).length,
    demos: rows.filter((r) => r.p.videos.n || r.p.practiceStarted.n).length,
    activities: at('Doing activities', 'Day finished'),
    finished: at('Day finished'),
    rows,
  };
}

export const when = (ms: number) => (ms ? new Date(ms).toLocaleString('en-PH', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }) : '');
const lastActive = (t: ReportTrainee) => Math.max(t.updated || 0, t.lastSync || 0);
const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const frac = (c: Count) => `${c.n}/${c.total}`;

export function reportHtml(data: ReportData, packs: ScenarioPack[], day: number): string {
  if (day === EXAM_DAY) return examReport(data, packs);
  const pack = packs.find((p) => p.day === day)!;
  const s = daySummary(data, pack);
  const cell = (c: Count, done?: Count) => `<td title="${esc(c.names.join('\n'))}">${frac(c)}${done ? ` <span class="muted">· ${done.n} done</span>` : ''}</td>`;
  const body = s.rows.map(({ t, p }) => `<tr class="st-${STATUS.indexOf(p.status)}">
      <td>${t.seat ? String(t.seat).padStart(2, '0') : '–'}</td><td><b>${esc(t.name || '(no name)')}</b>${t.team ? ` <span class="rp-team">${esc(t.team)}</span>` : ''}<br><span class="muted">${esc(t.email)}</span></td>
      <td>${esc(when(t.firstSignIn)) || '<span class="muted">never</span>'}</td><td>${esc(when(lastActive(t)))}</td>
      ${cell(p.videos)}${cell(p.practiceStarted, p.practiceDone)}${cell(p.actsStarted, p.actsDone)}
      <td><span class="rp-status st-${STATUS.indexOf(p.status)}">${p.status}</span></td></tr>`).join('');
  return `<div class="report">
    ${reportHead(data, packs, day)}
    <div class="rp-chips">${chip(s.signedIn, `of ${s.total} signed in to the lab`, 'c1')}${chip(s.demos, 'following the demos', 'c2')}${chip(s.activities, 'started the activities', 'c3')}${chip(s.finished, `finished all Day ${dayNo(day)} activities`, 'c4')}</div>
    <div class="rp-scroll"><table class="rp-table"><thead><tr><th>Seat</th><th>Trainee</th><th>First sign-in</th><th>Last active</th>
      <th>Videos watched</th><th>Practice started</th><th>Activities started</th><th>Day ${dayNo(day)} status</th></tr></thead><tbody>${body || '<tr><td colspan="8" class="muted">No trainees yet. They appear here after their first sign-in (or when you add them to the Roster tab).</td></tr>'}</tbody></table></div>
    <p class="muted fine">Hover a number to see which videos or missions. "Following the demos" = watched a demo video or worked on a practice mission. An activity is done when every step is done and "Check my answers" was used. Trainer accounts are not listed.</p>
  </div>`;
}

const chip = (n: number, label: string, cls: string) => `<div class="rp-chip ${cls}"><b>${n}</b><span>${label}</span></div>`;
function reportHead(data: ReportData, packs: ScenarioPack[], day: number): string {
  const opt = (d: number, title: string) => `<option value="${d}"${d === day ? ' selected' : ''}>${esc(title)}</option>`;
  const opts = packs.filter((p) => p.day > 0).map((p) => (p.day === EXAM_DAY + 1 ? opt(EXAM_DAY, `Day ${EXAM_DAY} · Post-Test`) : '') + opt(p.day, p.title + (data.openDays.includes(p.day) ? ' (open today)' : ''))).join('');
  return `<div class="rp-head"><h2>Class report</h2><select id="rp-day" aria-label="Day">${opts}</select>
      <span class="muted">Updated ${esc(when(data.generated))}</span><div class="spacer"></div>
      <button class="btn small" id="rp-refresh">↻ Refresh</button><button class="btn small" id="rp-csv">Download CSV (all days)</button><button class="btn small ghost" id="rp-close">Close</button></div>`;
}

/** Day 10: who has taken the Post-Test, who has not, the scores, and Allow retake. */
function examReport(data: ReportData, packs: ScenarioPack[]): string {
  const head = reportHead(data, packs, EXAM_DAY), x = data.exam;
  if (!x || x.state === 'ERROR') return `<div class="report">${head}<p class="note" id="rp-exam-note">${x ? `The lab cannot read the Post-Test Sheet. ${esc(x.error ?? '')}`
    : 'The Post-Test Sheet is not linked to the lab yet. In the lab Sheet of this batch: paste the new Code.gs, run setup, paste the Post-Test Sheet link in <b>Settings › Post-Test Sheet URL</b>, and deploy a new version.'}</p></div>`;
  const n = (s: ExamStatus) => data.trainees.filter((t) => examStatus(t) === s).length;
  const cls = { 'Not yet taken': 0, 'In progress': 2, Passed: 4, 'Not yet passed': 3 };
  const body = data.trainees.map((t) => {
    const s = examStatus(t), e = t.exam, sub = e?.state === 'SUBMITTED', review = !!e?.flag && e.flag !== 'OK';
    return `<tr class="st-${cls[s]}"><td>${t.seat ? String(t.seat).padStart(2, '0') : '–'}</td><td><b>${esc(t.name || '(no name)')}</b>${t.team ? ` <span class="rp-team">${esc(t.team)}</span>` : ''}<br><span class="muted">${esc(t.email)}</span></td>
      <td><span class="rp-status st-${cls[s]}">${s}</span></td><td>${e?.at ? `${sub ? '' : 'started '}${esc(when(e.at))}` : '–'}</td>
      <td>${sub ? `<b>${e.score}/${EXAM_ITEMS}</b> <span class="muted">· ${e.pct}%</span>` : '–'}${e?.past.length ? `<br><span class="muted">before: ${e.past.map((p) => `${p.score}/${EXAM_ITEMS}`).join(', ')}</span>` : ''}</td>
      <td>${sub ? (review ? esc(e.flag.replace(/^REVIEW: /, '')) : 'No problem recorded') : '–'}</td>
      <td>${sub ? `<button class="btn small rp-retake" data-email="${esc(t.email)}">Allow retake</button>` : e?.past.length && s === 'Not yet taken' ? '<span class="tag">Retake allowed</span>' : ''}</td></tr>`;
  }).join('');
  return `<div class="report">${head}
    <div class="rp-chips">${chip(n('Passed'), 'passed (38 or more)', 'c4')}${chip(n('Not yet passed'), 'not yet passed', 'c3')}${chip(n('In progress'), 'taking it now', 'c2')}${chip(n('Not yet taken'), `of ${data.trainees.length} not yet taken`, 'c1')}</div>
    <div class="rp-scroll"><table class="rp-table"><thead><tr><th>Seat</th><th>Trainee</th><th>Status</th><th>Date</th><th>Score</th><th>Exam rules (to review)</th><th></th></tr></thead><tbody>${body || '<tr><td colspan="7" class="muted">No trainees yet.</td></tr>'}</tbody></table></div>
    <p class="muted fine">The exam is <b>${x.state}</b> now. Allow retake gives one new attempt with the same 50 questions in a new order; the old result moves to the "Previous Attempts" tab of the Post-Test Sheet. The trainee can start only while Exam Status is OPEN. Trainees do not see these scores.</p></div>`;
}

export function reportCsv(data: ReportData, packs: ScenarioPack[]): string {
  const days = packs.filter((p) => p.day > 0);
  const q = (v: string | number) => { const x = String(v); return /[",\n]/.test(x) ? `"${x.replace(/"/g, '""')}"` : x; };
  const head = ['Seat', 'Full Name', 'Email', 'Team', 'Signed In', 'First Sign-in (date & time)', 'Last Active (date & time)',
    ...days.flatMap((p) => [...(p.day === EXAM_DAY + 1 ? ['Day 10 Post-Test Status', 'Day 10 Post-Test Submitted (date & time)', 'Day 10 Post-Test Score', 'Day 10 Post-Test %', 'Day 10 Post-Test Review', 'Day 10 Post-Test Previous Scores'] : []), `Day ${p.day} Videos Watched`, `Day ${p.day} Practice Started`, `Day ${p.day} Practice Done`, `Day ${p.day} Activities Started`, `Day ${p.day} Activities Done`, `Day ${p.day} Status`])];
  const rows = data.trainees.map((t) => [t.seat || '', t.name, t.email, t.team ?? '', t.signedIn ? 'Yes' : 'No', stampOf(t.firstSignIn), stampOf(lastActive(t)),
    ...days.flatMap((p) => { const d = dayProgress(t, p); const e = t.exam, sub = e?.state === 'SUBMITTED'; return [...(p.day === EXAM_DAY + 1 ? [data.exam && data.exam.state !== 'ERROR' ? examStatus(t) : '', sub ? stampOf(e!.at) : '', sub ? e!.score : '', sub ? e!.pct : '', sub ? e!.flag : '', (e?.past ?? []).map((x) => x.score).join('; ')] : []), frac(d.videos), frac(d.practiceStarted), frac(d.practiceDone), frac(d.actsStarted), frac(d.actsDone), d.status]; })]);
  return [head, ...rows].map((r) => r.map(q).join(',')).join('\r\n') + '\r\n';
}
