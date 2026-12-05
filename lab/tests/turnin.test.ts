// "Manual submission · Verified": work sent outside the lab, checked by the trainer. Each activity can be recorded; lab work
// the trainee saved is attached as it is (nothing filled in); ticked by default when nothing was submitted yet.
import { describe, it, expect } from 'vitest';
import { DAY5 } from '../src/missions/day05';
import { seatHosts } from '../src/hosts/hosts';
import type { HostId } from '../src/missions/types';
import { asLabState, turnInRows, turnInHtml, localInput } from '../src/ui/turnin';
import { detailHtml, type Detail } from '../src/views/board';

const acts = DAY5.missions.filter((m) => m.kind === 'activity');
const [A1, A2, A3] = acts;
const s = seatHosts(7);
const ctx = { facts: s.facts, hosts: { 'seat-win': s.win, 'seat-linux': s.linux } as Record<HostId, typeof s.win> };
const sub = (act: string, max: number, verdict: '' | 'C' | 'NYC' = '', manual = false) =>
  ({ email: 'kim@example.com', act, day: 5, title: act, attempt: 1, attempts: 1, ts: 1, score: 0, max, verdict, feedback: '', gradedAt: 0, late: false, manual });

describe('Manual submission · Verified', () => {
  // the state the server returns: partial (an older lab saved fewer lists), answers for 5.1, commands and evidence for 5.2
  const state = asLabState({
    ws: { [A1.worksheet!.id]: { anything: 'x', blank: '  ' } }, done: { [A1.id]: [A1.steps[0].id] },
    log: [{ time: 't', host: 'ubuntu-lab-07', line: 'grep A2 sop', mission: A2.title, day: 5, out: 'A2 …' }],
    evidence: [{ id: 'e', time: 't', host: 'h', cmd: 'grep', text: 'pinned', note: 'n', mission: A2.title, day: 5 }],
  } as never, 7);

  it('fills the lists an older saved state lacks', () => {
    expect(asLabState(null, 7)).toMatchObject({ seat: 7, ws: {}, done: {}, log: [], evidence: [] });
  });

  it('lab work attached as it is; every activity can be recorded; ticked unless already submitted', () => {
    const rows = turnInRows(state, acts, [sub(A2.id, 0, 'C')], ctx);   // 5.2 was only marked C on the board (no work)
    expect(rows.map((r) => [r.m.id, r.hasWork, r.pick])).toEqual([[A1.id, true, true], [A2.id, true, true], [A3.id, false, true], [acts[3].id, false, true]]);
    expect(rows[0]).toMatchObject({ answers: 1, steps: 1, evidence: 0, commands: 0 });   // the blank answer does not count
    expect(rows[0].payload.ws).toEqual({ anything: 'x', blank: '  ' });                // exactly what they typed: nothing added
    expect(rows[0].payload.max).toBeGreaterThan(0);                                     // re-checked on their seat
    expect(rows[1]).toMatchObject({ evidence: 1, commands: 1, answers: 0 });
    expect(rows[1].payload.evidence[0]).toMatchObject({ cmd: 'grep', text: 'pinned' });
    expect(rows[1].payload.log[0]).toMatchObject({ line: 'grep A2 sop', out: 'A2 …' });
    expect(rows[3].payload.ws).toEqual({});
    // already submitted in the lab, or already recorded: shown, not ticked
    expect(turnInRows(state, acts, [sub(A1.id, 20, 'NYC')], ctx)[0].pick).toBe(false);
    expect(turnInRows(state, acts, [sub(A3.id, 0, 'C', true)], ctx)[2].pick).toBe(false);
  });

  it('the dialog: the label, date received (not in the future), sent through, Competent ticked, the Verified confirmation', () => {
    const now = new Date(2026, 11, 5, 9, 7).getTime();
    expect(localInput(now)).toBe('2026-12-05T09:07');
    const html = turnInHtml('Kim <b>', 5, turnInRows(state, acts, [sub(A2.id, 0, 'C'), sub(acts[3].id, 0, 'C', true)], ctx), now);
    expect(html).toContain('✉ Manual submission · Verified · Kim &lt;b&gt; · Day 5');
    expect(html).toContain('value="2026-12-05T09:07" max="2026-12-06T09:07"');
    expect(html).toContain('id="ti-note" value="Messenger"');
    expect(html).toContain('id="ti-c" checked');
    expect(html).toContain('<input type="checkbox" id="ti-v">');            // not pre-ticked: the trainer confirms
    expect(html).toContain('marked C on the board');
    expect(html).toContain('already recorded: Manual submission · Verified');
    expect(html).toContain('no lab work saved: the record only');
    expect(html).not.toContain('disabled');
  });
  it('the board shows the Verified banner only from the server MANUAL flag, never from the payload', () => {
    const base = { attempt: 1, latest: true, email: 'kim@example.com', name: 'Kim', seat: 7, day: 5, act: A1.id, title: A1.title, redo: null };
    const h = (manual: boolean, payload: unknown) => ({ attempt: 1, ts: 1, score: 0, max: 0, verdict: 'C' as const, feedback: '', gradedAt: 0, late: false, manual, payload });
    const spoof = { ...base, history: [h(false, null)], payload: { manual: true, verified: true, by: 'coach@example.com', steps: [], evidence: [], log: [], ws: {} } } as unknown as Detail;
    expect(detailHtml(spoof, A1, null, 0)).not.toContain('Manual submission · Verified');
    const real = { ...base, history: [h(true, null)], payload: { manual: true, by: 'coach@example.com', note: 'Messenger' } } as unknown as Detail;
    const html = detailHtml(real, A1, null, 0);
    expect(html).toContain('✉ Manual submission · Verified.');
    expect(html).toContain('No lab work was saved for this activity');
    // with the seat's answer key: shown under its own label, every step verified
    const key = { 'r.Q-5001.ack': 'x' };
    const k = detailHtml(real, A1, { auto: 30, max: 30, verdicts: {} }, 0, key);
    expect(k).toContain('Worksheet answers · answer key for seat 7, verified by the trainer against the Messenger submission');
    expect(k).toContain('Steps · verified in the Messenger submission');
    expect(k).toContain(`${A1.steps.length} / ${A1.steps.length}`);
    expect(k).toContain('30 / 30');
    expect(k).not.toContain('○');                                            // no step left open
    // a lab submission never shows a key, even if one is passed
    expect(detailHtml(spoof, A1, null, 0, key)).not.toContain('answer key for seat');
    expect(html).not.toContain('could not be read');
  });
});
