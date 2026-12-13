// "Manual submission · Verified": a trainee sent their work outside the lab (for example the exported notebook on
// Messenger) and the trainer checked the evidence there. The trainer records it per activity with the date received
// (submitFor in sync/Code.gs). Nothing is filled in for the trainee: when they saved lab work for an activity, that
// work (built with the same buildPayload as their Submit button) is attached as it is; otherwise only the record is kept.
import { dayNo } from '../missions/day-no';
import type { GradeCtx, Mission } from '../missions/types';
import type { LabState } from './store';
import type { BoardSub, Payload } from './submit';
import { buildPayload, MANUAL_LABEL } from './submit';

export interface TurnInRow {
  m: Mission; payload: Payload;
  answers: number; evidence: number; commands: number; steps: number;
  hasWork: boolean;               // anything saved for this activity
  sub?: BoardSub;                 // already submitted (latest attempt)
  pick: boolean;                  // ticked by default: not submitted yet (or only marked C on the board, without work)
}

/** The trainee's saved state with every list the payload builder reads (an old or partial state has gaps). */
export function asLabState(s: Partial<LabState> | null, seat: number): LabState {
  const x = (s ?? {}) as Partial<LabState>;
  return { ...x, seat: x.seat || seat, ws: x.ws ?? {}, done: x.done ?? {}, log: x.log ?? [], evidence: x.evidence ?? [], watched: x.watched ?? {}, started: x.started ?? {} } as LabState;
}

export function turnInRows(state: LabState, acts: Mission[], subs: BoardSub[], ctx: GradeCtx): TurnInRow[] {
  return acts.map((m) => {
    const payload = buildPayload(state, m, ctx);
    const answers = Object.values(payload.ws).filter((v) => String(v ?? '').trim() !== '').length;
    const steps = payload.steps.filter((id) => m.steps.some((s) => s.id === id)).length;
    const hasWork = answers > 0 || steps > 0 || payload.evidence.length > 0 || payload.log.length > 0;
    const sub = subs.filter((s) => s.act === m.id).sort((a, b) => a.attempt - b.attempt).pop();
    return { m, payload, answers, evidence: payload.evidence.length, commands: payload.log.length, steps, hasWork, sub, pick: !sub || (!sub.max && !sub.manual) };
  });
}

const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const pad = (n: number) => String(n).padStart(2, '0');
/** "2026-12-05T09:30" for a datetime-local input (local time). */
export const localInput = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`; };

export function turnInHtml(name: string, day: number, rows: TurnInRow[], now = Date.now()): string {
  const body = rows.map((r, i) => {
    const prev = r.sub ? (r.sub.manual ? `already recorded: ${MANUAL_LABEL}` : r.sub.max > 0 ? `already submitted in the lab (attempt ${r.sub.attempts}${r.sub.verdict ? `, ${r.sub.verdict}` : ''})` : `marked ${r.sub.verdict || 'by the trainer'} on the board`) : '';
    return `<tr><td><input type="checkbox" data-ti="${i}" ${r.pick ? 'checked' : ''} aria-label="${esc(r.m.title)}"></td>
      <td><b>${esc(r.m.title.replace(/ · .*/, ''))}</b> <span class="small muted">${esc(r.m.title.replace(/^(?:Activity|Task) [\d.]+ · /, ''))}</span>${prev ? `<div class="small muted">${esc(prev)}</div>` : ''}</td>
      ${r.hasWork ? `<td class="center">${r.payload.max ? `${r.payload.auto}/${r.payload.max}` : `${r.answers}`}</td><td class="center">${r.steps}/${r.m.steps.length}</td><td class="center">${r.evidence}</td><td class="center">${r.commands}</td>`
        : '<td colspan="4" class="center small muted">no lab work saved: the record only</td>'}</tr>`;
  }).join('');
  return `<div class="dhead"><div><div class="kicker">Trainer board · work sent outside the lab</div><h2>✉ ${MANUAL_LABEL} · ${esc(name)} · Day ${dayNo(day)}</h2></div><button class="btn quiet" id="ti-close">Close</button></div>
    <form class="dbody" id="ti-form">
      <p class="small muted">For a trainee who sent their work outside the lab (for example the exported notebook on Messenger). Check their evidence there first. Each activity you tick is recorded as <b>${MANUAL_LABEL}</b>, dated when you received it. Nothing is filled in: lab work the trainee saved is attached as it is.</p>
      <div class="ti-fields"><label class="small">Date received <input type="datetime-local" id="ti-at" value="${localInput(now)}" max="${localInput(now + 86400000)}" required></label>
        <label class="small">Sent through <input type="text" id="ti-note" value="Messenger" maxlength="300"></label>
        <label class="small"><input type="checkbox" id="ti-c" checked> Mark Competent (C)</label></div>
      <table class="rp-table ti-table"><thead><tr><th></th><th>Activity</th><th>Correct answers (lab)</th><th>Steps</th><th>Evidence</th><th>Commands</th></tr></thead><tbody>${body}</tbody></table>
      <label class="ti-verify"><input type="checkbox" id="ti-v"> <b>I checked the evidence in the trainee's submission for every ticked activity (Verified).</b></label>
      <div class="btnrow"><button class="btn primary" type="submit" id="ti-go">Record</button></div>
      <p class="err small" id="ti-err"></p>
    </form>`;
}
