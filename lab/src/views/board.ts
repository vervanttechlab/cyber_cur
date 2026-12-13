// Trainer board (after the DAL3 Virtual Lab board): trainees x activities of one day, then one submission in detail
// with the answers re-checked against the trainee's own seat, the evidence and commands, a verdict and feedback.
import { dayNo } from '../missions/day-no';
import type { Mission, ScenarioPack, Worksheet } from '../missions/types';
import type { ReportTrainee } from '../ui/report';
import type { BoardSub, Payload, SubResult } from '../ui/submit';
import { verdictLabel, when, MANUAL_LABEL } from '../ui/submit';
import { esc, dayTitle } from './pages';
import { stampOf } from '../ui/activity';
import type { ExamInfo } from '../ui/assess';

export interface Presence { mission: string; ago: number }   // ago: seconds since the trainee's lab last checked in
/** A trainee copied a teammate's shared answers into their worksheet (Copies tab). */
export interface CopyRec { email: string; act: string; day: number; from: string; fromName: string; at: number; n: number }
export interface BoardData {
  trainees: ReportTrainee[]; openDays: number[]; generated: number; subs: BoardSub[]; redo: { email: string; act: string; note: string; at: number }[]; presence?: Record<string, Presence>;
  shareDays?: number[]; copies?: CopyRec[];
  teamProject?: boolean; own?: string[];   // Day 11-15 as a team project; own = emails with at least one task of their own
}
/** Team project: this linked result waits because the member has not submitted a task of their own. */
export const needsOwn = (d: BoardData, s: BoardSub) => !!s.by && !s.set && !(d.own ?? []).includes(s.email);
/** "Copied 4 answers from Ana Reyes (Nov 17, 2:14 PM)", one per copy. */
export const copyText = (list: CopyRec[]) => list.map((c) => `Copied ${c.n} answer${c.n === 1 ? '' : 's'} from ${c.fromName || c.from} (${when(c.at)})`).join('; ');
const copyTag = (list: CopyRec[]) => (list.length ? `<span class="tag copy" title="${esc(copyText(list))}">⧉ COPIED</span>` : '');
/** Online = the lab checked in within the last 2.5 minutes (it checks in every minute). */
export const isOnline = (p?: Presence | null) => !!p && p.ago < 150;
/** "just now", "12 min ago", "3 h ago", else the date and time. */
export function ago(ms: number, now = Date.now()): string {
  if (!ms) return '';
  const s = Math.max(0, Math.round((now - ms) / 1000));
  return s < 90 ? 'just now' : s < 3600 ? `${Math.round(s / 60)} min ago` : s < 6 * 3600 ? `${Math.round(s / 3600)} h ago` : when(ms);
}
/** When the trainee last did something: their last save or sync, or their lab's last check-in. */
export function lastActive(d: Pick<BoardData, 'generated' | 'presence'>, t: Pick<ReportTrainee, 'email' | 'updated' | 'lastSync'>): number {
  const p = d.presence?.[t.email];
  return Math.max(t.updated || 0, t.lastSync || 0, p ? d.generated - p.ago * 1000 : 0);
}
export const traineeHref = (email: string, act?: string) => `#/trainee/${encodeURIComponent(email)}${act ? `/${act}` : ''}`;
export interface Detail {
  history: Omit<SubResult, 'act' | 'day' | 'title' | 'attempts'>[]; attempt: number; latest: boolean;
  email: string; name: string; seat: number; day: number; act: string; title: string; payload: Payload | null; redo: { note: string; at: number } | null; copies?: CopyRec[];
  by?: string; byName?: string; set?: boolean; mates?: string[];   // team project
}

const actNo = (m: Mission) => (m.title.match(/^(?:Activity|Task) (\d+(?:\.\d+)?)/) ?? [])[1] ?? m.id;
export const subKey = (email: string, act: string) => `${email}|${act}`;

/** Submitted and not graded yet (latest attempts), oldest first: the "Grade next" queue. */
export function waiting(d: BoardData): BoardSub[] {
  return d.subs.filter((s) => !s.verdict && !s.by).sort((a, b) => a.ts - b.ts);
}

function cell(d: BoardData, t: ReportTrainee, m: Mission): string {
  const s = d.subs.find((x) => x.email === t.email && x.act === m.id);
  const redo = d.redo.find((x) => x.email === t.email && x.act === m.id);
  const steps = (t.done[m.id] ?? []).filter((id) => m.steps.some((x) => x.id === id)).length;
  const cp = copyTag((d.copies ?? []).filter((c) => c.email === t.email && c.act === m.id));
  const started = !!t.started[m.id] || steps > 0;
  if (!s) {
    if (!started && !redo && !cp) return '<td class="bc empty"><span class="muted">–</span></td>';
    // not submitted yet: the live work (steps done, answers typed), green dot = working on it right now
    const p = d.presence?.[t.email], now = isOnline(p) && p!.mission === m.title;
    const filled = m.worksheet ? t.filled[m.worksheet.id] ?? 0 : 0;
    return `<td class="bc"><button class="bcell live" data-email="${esc(t.email)}" data-act="${m.id}" title="${esc(`${t.name || t.email} · ${m.title} · not submitted yet${now ? ' · working on it now' : ''} · click to watch the live work`)}">
      ${now ? '<span class="dot on" aria-label="working now"></span>' : ''}${redo ? '<span class="tag warn">REDO</span>' : ''}${cp}<span class="small">${steps}/${m.steps.length} steps${filled ? ` · ${filled} ans` : ''}</span></button></td>`;
  }
  const tag = redo ? '<span class="tag warn">REDO</span>' : s.verdict === 'C' ? '<span class="tag good">C</span>' : s.verdict === 'NYC' ? '<span class="tag bad">NYC</span>' : s.by ? `<span class="tag${needsOwn(d, s) ? ' warn' : ''}">${needsOwn(d, s) ? 'NEEDS OWN TASK' : 'TEAM'}</span>` : '<span class="tag info">NEW</span>';
  return `<td class="bc"><button class="bcell" data-email="${esc(t.email)}" data-act="${m.id}" title="${esc(`${t.name || t.email} · ${m.title} · attempt ${s.attempts} · ${when(s.ts)}`)}">
    <span class="mono">${s.max ? `${s.score}/${s.max}` : "—"}</span>${tag}${s.manual ? `<span class="tag manual" title="${MANUAL_LABEL}">✉ Manual · Verified</span>` : ''}${s.by ? `<span class="small muted">by ${esc(s.byName ?? '')}</span>` : ''}${s.attempts > 1 ? `<span class="small muted">×${s.attempts}</span>` : ''}${s.late ? '<span class="tag">LATE</span>' : ''}${cp}</button></td>`;
}

/** Activities of the day this trainee does not have a C on yet (latest attempt). */
export const notC = (d: BoardData, email: string, acts: Mission[]) => acts.filter((m) => d.subs.find((s) => s.email === email && s.act === m.id)?.verdict !== 'C');
/** "✓ Day 5": every activity of the day Competent in one click (asks once more first); "Day 5 ✓" once they all are. */
function dayBtn(d: BoardData, t: ReportTrainee, acts: Mission[], day: number): string {
  if (!acts.length) return '';
  const left = notC(d, t.email, acts).length;
  return left
    ? `<button class="btn small bd-day" data-email="${esc(t.email)}" title="${esc(`Mark all ${acts.length} Day ${dayNo(day)} activities Competent for ${t.name || t.email} (${left} not C yet)`)}">✓ Day ${dayNo(day)} C</button>`
    : `<span class="tag good daydone" title="Every Day ${dayNo(day)} activity is Competent">Day ${dayNo(day)} ✓</span>`;
}

export interface AssessCard { batch: string; on: boolean; exam: boolean; info: ExamInfo | null; text: string; team: boolean }
/** Trainer board: the state of the exam itself, which is opened in the Post-Test Sheet (not with Activate). */
function examLine(x: ExamInfo | null): string {
  if (!x) return '<b>Post-Test:</b> not linked to the lab yet. Paste the Post-Test Sheet link in <b>Settings › Post-Test Sheet URL</b> of the lab Sheet, so trainees see SUBMITTED after the exam.';
  if (x.state === 'ERROR') return `<b>Post-Test:</b> the lab cannot read the Post-Test Sheet. ${esc(x.error ?? '')}`;
  return `<b>Post-Test exam: ${x.state}</b> · ${x.submitted ?? 0} submitted · ${x.progress ?? 0} in progress. To ${x.state === 'OPEN' ? 'close' : 'open'} it: Post-Test Sheet › Settings › Exam Status. <button class="btn small" id="as-results">See scores</button>`;
}
function assessCard(a: AssessCard): string {
  return `<section class="ascard" aria-label="Post-Test and Institutional Assessment"><div class="ashead"><div><b>Post-Test and Institutional Assessment · ${esc(a.batch)}</b> <span class="tag ${a.on ? 'good' : ''}" id="as-state">${a.on ? 'ACTIVE' : 'LOCKED'}</span>
      <div class="small muted">${a.on ? 'Trainees of this batch can open them now.' : 'Trainees of this batch see a lock. Activate to open them and get the post to share.'}</div></div><span class="grow"></span>
      <button class="btn${a.on ? ' quiet' : ' primary'}" id="as-toggle">${a.on ? 'Lock for this batch' : 'Activate'}</button>
      <button class="btn primary" id="as-copy" ${a.on ? '' : 'disabled'}>📋 Copy post and links</button><button class="btn" id="as-share" ${a.on ? '' : 'disabled'}>Share…</button></div>
    ${a.exam ? '' : '<p class="note">The Post-Test has no server for this batch yet, so its link is not in the post. It is added when the server is connected.</p>'}
    ${a.exam ? `<p class="small" id="as-exam">${examLine(a.info)}</p>` : ''}
    <p class="small" id="as-team"><b>Institutional Assessment: ${a.team ? 'TEAM PROJECT' : 'INDIVIDUAL'}</b> · ${a.team ? 'One member submits a task for the team and your verdict goes to every member who submitted at least one task. See who submitted on the <a href="#/teams">Teams page</a>.' : 'Every trainee submits all seven tasks.'}
      <button class="btn small" id="as-teambtn">${a.team ? 'Change to individual' : 'Make it a team project'}</button></p>
    <details><summary>Read or edit the post</summary><textarea id="as-text" rows="14" aria-label="Post for the group chat">${esc(a.text)}</textarea></details></section>`;
}

export function boardHtml(d: BoardData, packs: ScenarioPack[], day: number, assess?: AssessCard): string {
  const p = packs.find((x) => x.day === day)!;
  const acts = p.missions.filter((m) => m.kind === 'activity');
  const q = waiting(d);
  const qDay = q.filter((s) => s.day === day).length;
  const subsDay = d.subs.filter((s) => s.day === day && !s.by);
  const rows = d.trainees.map((t) => {
    const p = d.presence?.[t.email], last = lastActive(d, t);
    const state = isOnline(p) ? `<span class="dot on"></span>Online · ${esc(p!.mission || 'in the lab')}` : !t.signedIn ? 'never signed in' : last ? `Active ${esc(ago(last, d.generated))}` : '';
    return `<tr><td class="tcell"><a class="tname" href="${traineeHref(t.email)}" title="Open ${esc(t.name || t.email)}: live work and activity log"><b>${esc(t.name || t.email)}</b></a>
      <div class="small muted">Seat ${String(t.seat || 0).padStart(2, '0')}${t.team ? ` · ${esc(t.team)}` : ''}</div><div class="small tstate">${state}</div><div class="tbtns">${dayBtn(d, t, acts, day)}${t.email ? `<button class="btn small bd-turnin" data-email="${esc(t.email)}" title="${esc(`${t.name || t.email} sent Day ${dayNo(day)} work outside the lab (e.g. Messenger): record it as ${MANUAL_LABEL}`)}">✉ Manual…</button>` : ''}</div></td>${acts.map((m) => cell(d, t, m)).join('')}</tr>`;
  }).join('');
  const online = d.trainees.filter((t) => isOnline(d.presence?.[t.email])).length;
  return `<div class="pagehead"><div class="kicker">Trainer board · updated ${esc(when(d.generated))}</div><h2>Submissions</h2>
      <div class="meta">Click a score to open the work: answers re-checked on the trainee's seat, evidence, commands. Give a verdict and feedback, or return it for redo.
        "✓ Day N C" marks all of a trainee's activities for the day Competent at once.
        Click a name, or a cell with steps, to watch a trainee's live work and activity log. The board updates every minute.</div></div>
    ${assess ? assessCard(assess) : ''}
    <div class="boardbar"><label class="small muted">Day <select id="bd-day">${packs.filter((x) => x.day > 0).map((x) => `<option value="${x.day}" ${x.day === day ? 'selected' : ''}>Day ${dayNo(x.day)} · ${esc(dayTitle(x))}${d.openDays.includes(x.day) ? ' (open today)' : ''}</option>`).join('')}</select></label>
      <span class="grow"></span>
      <button class="btn primary" id="bd-next" ${q.length ? '' : 'disabled'}>Grade next (${q.length} waiting${qDay !== q.length ? `, ${qDay} on this day` : ''})</button>
      <button class="btn" id="bd-top" title="Ranking of the trainees: progress and activity log in one page">🏆 Top 15</button><a class="btn" href="#/teams" title="Rearrange the teams">👥 Teams</a><button class="btn" id="bd-refresh">Refresh</button><button class="btn" id="bd-csv">Download grades (CSV)</button><button class="btn" id="bd-log">Activity log (CSV)…</button><button class="btn quiet" id="bd-report">Class report</button></div>
    <div class="bstats"><span><b>${online}</b> online now</span><span><b>${new Set(d.subs.filter((s) => s.day === day).map((s) => s.email)).size}</b> of ${d.trainees.length} trainees submitted</span><span><b>${subsDay.length}</b> submissions</span>
      <span><b>${subsDay.filter((s) => s.verdict === 'C').length}</b> competent</span><span><b>${subsDay.filter((s) => !s.verdict).length}</b> to grade</span>
      <span><b>${d.redo.filter((r) => r.act.startsWith(`d${day}-`)).length}</b> returned for redo</span></div>
    <div class="bscroll"><table class="btable"><thead><tr><th>Trainee</th>${acts.map((m) => `<th title="${esc(m.title)}">${actNo(m)}<div class="small">${esc(m.title.replace(/^(?:Activity|Task) [\d.]+ · /, ''))}</div></th>`).join('')}</tr></thead>
      <tbody>${rows || `<tr><td colspan="${acts.length + 1}" class="muted">No trainees yet: add them to the Roster tab of the Google Sheet.</td></tr>`}</tbody></table></div>
    <p class="small muted"><span class="dot on"></span> working on it now · "3/5 steps · 4 ans" = not submitted yet: steps done and answers typed so far · Score = answers the lab checks automatically. <span class="tag info">NEW</span> waiting for your verdict · <span class="tag good">C</span> Competent · <span class="tag bad">NYC</span> Not Yet Competent · <span class="tag warn">REDO</span> returned to the trainee · ×2 = attempts (the latest counts) · LATE = submitted while the day's Activities were closed · <span class="tag copy">⧉ COPIED</span> copied a teammate's shared answers (hover for from whom) · <span class="tag manual">✉ Manual · Verified</span> ${MANUAL_LABEL}: sent outside the lab (e.g. Messenger) and checked by you.</p>`;
}

/** Readable label of each answer key of a worksheet. */
function labels(ws: Worksheet): Record<string, string> {
  const out: Record<string, string> = {};
  for (const t of ws.tables ?? []) for (const r of t.rows) for (const c of t.columns) out[`${t.id}.${r.id}.${c.id}`] = [t.title, r.label ?? r.id, c.label].filter(Boolean).join(' · ');
  for (const f of ws.fields ?? []) out[f.id] = f.label;
  return out;
}

type Recheck = { auto: number; max: number; verdicts: Record<string, boolean> } | null;
/** Worksheet answers with ✓/✗ from the re-check on the trainee's seat. */
export function answersHtml(m: Mission | undefined, values: Record<string, string>, recheck: Recheck, onlyFilled = false): string {
  const lab = m?.worksheet ? labels(m.worksheet) : {};
  const keys = m?.worksheet ? Object.keys(lab) : Object.keys(values);
  const mark = (k: string) => (recheck && k in recheck.verdicts ? (recheck.verdicts[k] ? '<span class="ok">✓</span>' : '<span class="no">✗</span>') : '<span class="muted">·</span>');
  const filled = (k: string) => String(values[k] ?? '').trim() !== '';
  const empty = onlyFilled ? keys.filter((k) => !filled(k)).length : 0;
  const rows = keys.filter((k) => onlyFilled ? filled(k) : (values[k] ?? '') !== '' || (recheck && k in recheck.verdicts)).map((k) => `<tr><td class="small">${esc(lab[k] ?? k)}</td><td>${esc(values[k] ?? '') || '<span class="muted">(empty)</span>'}</td><td class="center">${mark(k)}</td></tr>`).join('');
  const more = empty ? `<p class="small muted">${empty} more ${empty === 1 ? 'answer' : 'answers'} not filled in yet.</p>` : '';
  return (rows ? `<table class="ptable"><thead><tr><th>Question</th><th>Answer</th><th>Check</th></tr></thead><tbody>${rows}</tbody></table>` : '<p class="muted">No answers yet.</p>') + more;
}
/** Steps with a tick, and (when known) the time each one was done. */
export function stepsHtml(m: Mission, done: string[], at?: (stepId: string) => string): string {
  return `<ul class="dsteps">${m.steps.map((s) => { const d = done.includes(s.id); const t = d && at ? at(s.id) : ''; return `<li class="${d ? 'done' : ''}">${d ? '✓' : '○'} ${esc(s.text)}${t ? ` <span class="small muted">· ${esc(t)}</span>` : ''}</li>`; }).join('')}</ul>`;
}
export function evidenceHtml(list: { time: string; host: string; cmd: string; text?: string; note: string }[]): string {
  return list.map((e, i) => `<div class="ev"><div class="ev-head"><b>E${i + 1}</b> · ${esc(e.host)} · ${esc(e.time)}</div><div><code>${esc(e.cmd)}</code></div>${e.text !== undefined ? `<pre>${esc(e.text)}</pre>` : ''}<div class="small"><b>Note:</b> ${esc(e.note) || '<span class="muted">(no note)</span>'}</div></div>`).join('') || '<p class="muted">No pinned evidence.</p>';
}
export function logHtml(list: { time: string; host: string; line: string; out?: string }[]): string {
  const rows = list.map((l) => `<tr><td class="small">${esc(l.time)}</td><td class="small">${esc(l.host)}</td><td>${l.out ? `<details><summary><code>${esc(l.line)}</code></summary><pre class="log-out">${esc(l.out)}</pre></details>` : `<code>${esc(l.line)}</code>`}</td></tr>`).join('');
  return rows ? `<table class="log">${rows}</table>` : '<p class="muted">No commands recorded.</p>';
}

/**
 * key = for a Manual submission · Verified: the seat's answer key (src/missions/solve.ts), which the trainer checked the
 * trainee's outside submission against. It is shown under its own label, never as the trainee's lab answers.
 */
export function detailHtml(x: Detail, m: Mission | undefined, recheck: Recheck, nextCount: number, key?: Record<string, string> | null): string {
  const raw = x.payload;
  // a Manual submission · Verified with no saved lab work carries only the record: no steps, evidence or commands
  const p = raw && Array.isArray(raw.steps) ? raw : null;
  const cur = x.history.find((h) => h.attempt === x.attempt)!;
  // trust only the server's MANUAL column (set by submitFor), never flags inside the payload, which a trainee could write
  const manual = cur.manual ? `<p class="note good"><b>✉ ${MANUAL_LABEL}.</b> Sent outside the lab${raw?.note ? ` (${esc(raw.note)})` : ''}, received ${esc(when(cur.ts))}; the evidence was checked by ${esc(raw?.by ?? 'the trainer')}.${p ? " The trainee's saved lab work is attached below." : " No lab work was saved for this activity; below is the answer key the trainee's submission was checked against."}</p>` : '';
  const hist = x.history.slice().reverse().map((h) => `<button class="btn small ${h.attempt === x.attempt ? 'primary' : ''}" data-attempt="${h.attempt}">#${h.attempt}${h.attempt === x.history.length ? ' latest' : ''} · ${h.score}/${h.max}${h.verdict ? ` · ${h.verdict}` : ''}</button>`).join('');
  const mismatch = recheck && p && (recheck.auto !== cur.score || recheck.max !== cur.max);
  return `<div class="dhead"><div><div class="kicker">Seat ${String(x.seat).padStart(2, '0')} · ${esc(x.email)}</div><h2>${esc(x.name)} · ${esc(x.title)}</h2></div><button class="btn quiet" id="dt-close">Close</button></div>
    <div class="dbody">
      <div class="btnrow">${hist}</div>
      <div class="dsum">
        <div><div class="kicker">${cur.manual && key ? 'Answer key score' : 'Auto score (sent)'}</div><b class="big">${cur.manual && key && recheck ? `${recheck.auto} / ${recheck.max}` : `${cur.score} / ${cur.max}`}</b></div>
        <div><div class="kicker">Re-checked on seat ${x.seat}</div><b class="big ${mismatch ? 'no' : ''}">${recheck ? `${recheck.auto} / ${recheck.max}` : '–'}</b>${mismatch ? '<div class="small no">Differs from the score the lab sent. Trust this one.</div>' : ''}</div>
        <div><div class="kicker">Steps</div><b class="big">${cur.manual && key && m ? `${m.steps.length} / ${m.steps.length}` : p ? `${p.steps.length} / ${p.stepsTotal}` : '–'}</b></div>
        <div><div class="kicker">Demo video</div><b>${p?.watched === 'watched' ? 'Watched' : p?.watched === 'skipped' ? 'Skipped' : '–'}</b></div>
        <div><div class="kicker">${cur.manual ? 'Received' : 'Submitted'}</div><b>${esc(when(cur.ts))}</b>${cur.late ? ' <span class="tag">LATE</span>' : ''}${cur.manual ? ' <span class="tag manual">✉ Manual · Verified</span>' : ''}</div>
      </div>
      ${x.latest ? '' : '<p class="note">You are looking at an earlier attempt. Grading saves on this attempt.</p>'}
      ${x.copies?.length ? `<p class="note"><b>⧉ Copied from a teammate.</b> ${esc(copyText(x.copies))}. Check that the trainee understands these answers.</p>` : ''}
      ${x.by ? `<p class="note info"><b>Team submission by ${esc(x.byName ?? '')}.</b> ${cur.set ? `${esc(x.name)} has a result of their own. Choose <b>Not graded</b> to follow the team again.` : `The team result comes from ${esc(x.byName ?? '')}'s submission. A verdict you save here is for <b>${esc(x.name)} only</b>.`}</p>`
        : x.mates?.length ? `<p class="note info"><b>Team submission.</b> Your verdict also goes to ${esc(x.mates.join(', '))}. A member who has not submitted a task of their own gets it after they do.</p>` : ''}
      ${manual}${!p && !cur.manual ? '<p class="note">The submitted work could not be read.</p>' : ''}
      <div class="dcols">
        <section>${cur.manual && key && m
          ? `<div class="label">Worksheet answers · answer key for seat ${x.seat}, verified by the trainer against the ${esc(raw?.note || 'outside')} submission</div>${answersHtml(m, key, recheck)}
             <div class="label">Steps · verified in the ${esc(raw?.note || 'outside')} submission</div>${stepsHtml(m, m.steps.map((st) => st.id))}`
          : `<div class="label">Worksheet answers</div>${answersHtml(m, p?.ws ?? {}, recheck)}
             ${m ? `<div class="label">Steps</div>${stepsHtml(m, p?.steps ?? [])}` : ''}`}</section>
        <section>${cur.manual ? `<div class="label">Evidence · checked in the ${esc(raw?.note || 'outside')} submission</div><p class="note good small">✉ ${MANUAL_LABEL}: the trainee's evidence was checked by ${esc(raw?.by ?? 'the trainer')} in the submission received ${esc(when(cur.ts))}.</p>` : ''}
          <div class="label">${cur.manual ? 'Evidence pinned in the lab' : 'Evidence'} (${p?.evidence.length ?? 0})</div>${evidenceHtml(p?.evidence ?? [])}
          <div class="label">Commands (${p?.log.length ?? 0})</div>${logHtml(p?.log ?? [])}</section>
      </div>
    </div>
    <form class="dgrade" id="dt-form">
      <div class="seg2 verdict">${[['C', 'Competent'], ['NYC', 'Not Yet Competent'], ['', 'Not graded']].map(([v, l]) => `<button type="button" data-v="${v}" class="${cur.verdict === v ? 'on' : ''}">${l}</button>`).join('')}</div>
      <textarea id="dt-fb" rows="2" placeholder="Feedback for the trainee (they see it in the lab)">${esc(cur.feedback)}</textarea>
      <div class="btnrow"><button class="btn primary" type="submit" data-next="0">Save</button><button class="btn" type="submit" data-next="1" ${nextCount ? '' : 'disabled'}>Save &amp; next (${nextCount})</button>
        <span class="grow"></span>
        ${x.redo ? `<span class="small">Returned for redo: ${esc(x.redo.note)}</span><button class="btn" type="button" id="dt-unredo">Cancel redo</button>` : '<button class="btn" type="button" id="dt-redo">Return for redo…</button>'}</div>
      <div id="dt-redo-box" hidden><textarea id="dt-redo-note" rows="2" placeholder="What should the trainee fix? (they see this note)"></textarea><button class="btn" type="button" id="dt-redo-send">Return to the trainee</button></div>
      <p class="err small" id="dt-err"></p>
    </form>`;
}

/** Grades for every trainee and activity (latest attempt), one row per trainee. */
export function gradesCsv(d: BoardData, packs: ScenarioPack[]): string {
  const acts = packs.filter((p) => p.day > 0).flatMap((p) => p.missions.filter((m) => m.kind === 'activity'));
  const q = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const head = ['Email', 'Name', 'Seat', 'Team', ...acts.flatMap((m) => [`${actNo(m)} Score`, `${actNo(m)} Verdict`, `${actNo(m)} Source`, `${actNo(m)} Attempts`, `${actNo(m)} Submitted (date & time)`, `${actNo(m)} Graded (date & time)`])];
  const rows = d.trainees.map((t) => [t.email, t.name, t.seat, t.team, ...acts.flatMap((m) => {
    const s = d.subs.find((x) => x.email === t.email && x.act === m.id);
    return s ? [s.max ? `${s.score}/${s.max}` : '', s.verdict ? verdictLabel(s.verdict) : needsOwn(d, s) ? 'Needs own task' : 'Not graded', s.by ? `Team (submitted by ${s.byName})` : s.manual ? MANUAL_LABEL : s.max ? 'Lab' : 'Marked by the trainer', s.attempts, stampOf(s.ts), stampOf(s.gradedAt)] : ['', '', '', '', '', ''];
  })]);
  return [head, ...rows].map((r) => r.map(q).join(',')).join('\r\n');
}
