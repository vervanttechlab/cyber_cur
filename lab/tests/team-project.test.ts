// Day 11-15 as a team project (sync/Code.gs): one member submits, every member gets the verdict, each needs one task of their own.
import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
// @ts-expect-error plain JS helper
import { loadGas } from '../sync/gas-fake.mjs';

const T = (n: number) => `d11-act11.${n}`;
function world(on = true) {
  const g = loadGas(resolve(import.meta.dirname, '../sync/Code.gs')); g.ctx.setup();
  g.setSetting('Trainer Emails', 'boss@x.com'); g.setSetting('Assessment Active', 'YES');
  const ro = g.ss.getSheetByName('Roster');
  [['ana', 'Team 1'], ['ben', 'Team 1'], ['cara', 'Team 1'], ['dan', 'Team 2'], ['eve', '']].forEach(([n, t], i) => ro.appendRow([`${n}@x.com`, n[0].toUpperCase() + n.slice(1), i + 1, 'YES', t]));
  const tok: Record<string, string> = {};
  for (const n of ['boss', 'ana', 'ben', 'cara', 'dan', 'eve']) { const email = `${n}@x.com`; g.post({ action: 'requestCode', email, name: 'Test Person' }); tok[n] = g.post({ action: 'verify', email, name: 'Test Person', code: g.lastCode(email) }).token; }
  const boss = (action: string, x: object = {}) => g.post({ action, token: tok.boss, ...x });
  const submit = (n: string, t: number, score = 5) => g.post({ action: 'submit', token: tok[n], day: 11, act: T(t), title: `Task ${t} · x`, score, max: 8, payload: { ws: { a: n } } });
  const mine = (n: string) => g.post({ action: 'mine', token: tok[n] }).subs;
  const grade = (n: string, t: number, verdict: string, feedback = '') => boss('grade', { email: `${n}@x.com`, act: T(t), verdict, feedback });
  if (on) expect(boss('teamProject', { on: true })).toMatchObject({ ok: true, teamProject: true });
  return { g, tok, boss, submit, mine, grade };
}

describe('team project', () => {
  it('only the trainer turns it on; off = individual, as before', () => {
    const w = world(false);
    expect(w.g.post({ action: 'teamProject', token: w.tok.ana, on: true }).ok).toBe(false);
    expect(w.submit('ana', 1).ok).toBe(true);
    expect(w.mine('ben').latest).toEqual({}); expect(w.submit('eve', 1).ok).toBe(true);
    expect(w.g.post({ action: 'status', token: w.tok.ana }).teamProject).toBe(false);
  });
  it('one submits, one verdict goes to every member who has a task of their own; other teams are not touched', () => {
    const w = world();
    expect(w.g.post({ action: 'status', token: w.tok.ana }).teamProject).toBe(true);
    expect(w.submit('ana', 1)).toMatchObject({ ok: true, team: 'Team 1', mates: 2 });
    expect(w.submit('ben', 2).ok).toBe(true);
    expect(w.mine('ben').latest[T(1)]).toMatchObject({ by: 'ana@x.com', byName: 'Ana', verdict: '' });
    expect(w.mine('dan').latest).toEqual({});
    expect(w.submit('ben', 1).error).toContain('Already submitted by Ana for Team 1');
    expect(w.grade('ana', 1, 'C', 'Good work').ok).toBe(true);
    expect(w.mine('ana').latest[T(1)].verdict).toBe('C');
    expect(w.mine('ben').latest[T(1)]).toMatchObject({ verdict: 'C', feedback: 'Good work' });
    // Cara has no task of her own: no result yet; after one, the waiting results arrive
    expect(w.mine('cara')).toMatchObject({ own: false }); expect(w.mine('cara').latest[T(1)].verdict).toBe('');
    expect(w.boss('board').own.sort()).toEqual(['ana@x.com', 'ben@x.com']);
    expect(w.submit('cara', 3).ok).toBe(true);
    expect(w.mine('cara')).toMatchObject({ own: true }); expect(w.mine('cara').latest[T(1)].verdict).toBe('C');
    expect(w.submit('ana', 1).error).toContain('already marked');
    expect(w.submit('eve', 1).error).toContain('not in a team');
    // taking the verdict back takes it back for all
    w.grade('ana', 1, ''); expect(w.mine('ben').latest[T(1)].verdict).toBe('');
  });
  it('when every task is taken, a member can still submit one of their own; it does not replace the team work', () => {
    const w = world();
    for (let t = 1; t <= 7; t++) expect(w.submit('ana', t).ok).toBe(true);
    for (let t = 1; t <= 7; t++) w.grade('ana', t, 'C');
    expect(Object.values(w.mine('ben').latest).every((x: any) => x.verdict === '')).toBe(true);
    expect(w.submit('ben', 4)).toMatchObject({ ok: true, mates: 0 });
    const b = w.mine('ben').latest;
    expect(b[T(4)]).toMatchObject({ verdict: '' }); expect(b[T(4)].by).toBeUndefined(); expect(b[T(1)].verdict).toBe('C');
    expect(w.mine('cara').latest[T(4)].by).toBe('ana@x.com'); expect(w.mine('ana').latest[T(4)].verdict).toBe('C');
    w.grade('ben', 4, 'NYC'); expect(w.mine('ana').latest[T(4)].verdict).toBe('C'); expect(w.submit('ben', 4)).toMatchObject({ ok: true, mates: 0 });
  });
  it('return for redo reopens it for the team; any member answers it', () => {
    const w = world();
    w.submit('ana', 1); w.submit('ben', 2); w.submit('cara', 3);
    w.boss('redo', { email: 'ben@x.com', act: T(1), note: 'Check rule S1' }); // returned from a teammate's row
    for (const n of ['ana', 'ben', 'cara']) expect(w.mine(n).redo[T(1)].note).toBe('Check rule S1');
    w.boss('redo', { email: 'ana@x.com', act: T(1), cancel: true }); expect(w.mine('cara').redo).toEqual({});
    w.boss('redo', { email: 'ana@x.com', act: T(1), note: 'Again' });
    expect(w.submit('ben', 1, 8)).toMatchObject({ ok: true, mates: 2 });
    for (const n of ['ana', 'ben', 'cara']) expect(w.mine(n).redo).toEqual({});
    expect(w.mine('ana').latest[T(1)]).toMatchObject({ by: 'ben@x.com', score: 8 });
    w.grade('ben', 1, 'C'); for (const n of ['ana', 'cara']) expect(w.mine(n).latest[T(1)].verdict).toBe('C');
    // Not Yet Competent: any member may try again
    w.grade('ana', 1, ''); w.grade('cara', 3, 'NYC'); expect(w.submit('ana', 3)).toMatchObject({ ok: true, mates: 2 });
  });
  it('one member can get another result; the detail shows the submitted work on the right seat', () => {
    const w = world();
    w.submit('ana', 1); w.submit('ben', 2); w.submit('cara', 3); w.grade('ana', 1, 'C');
    expect(w.grade('ben', 1, 'NYC', 'Did not help').ok).toBe(true);
    expect(w.mine('ben').latest[T(1)]).toMatchObject({ verdict: 'NYC', set: true }); expect(w.mine('cara').latest[T(1)].verdict).toBe('C');
    w.grade('ana', 1, 'C', 'Nice'); expect(w.mine('ben').latest[T(1)].verdict).toBe('NYC');
    w.grade('ben', 1, ''); expect(w.mine('ben').latest[T(1)]).toMatchObject({ verdict: 'C', feedback: 'Nice' });
    const d = w.boss('submission', { email: 'ben@x.com', act: T(1) });
    expect(d).toMatchObject({ name: 'Ben', seat: 1, byName: 'Ana', payload: { ws: { a: 'ana' } } });
    expect(w.boss('submission', { email: 'ana@x.com', act: T(1) }).mates.sort()).toEqual(['Ben', 'Cara']);
  });
  it('work submitted before it was turned on is kept and shared; a new member gets it too', () => {
    const w = world(false);
    w.submit('ana', 1); w.submit('ben', 1); w.grade('ben', 1, 'C');
    w.boss('teamProject', { on: true });
    expect(w.mine('ana').latest[T(1)].by).toBeUndefined(); expect(w.mine('cara').latest[T(1)].by).toBe('ben@x.com');
    w.boss('teamSet', { changes: [{ email: 'eve@x.com', team: 'Team 1' }] });
    expect(w.mine('eve').latest[T(1)].by).toBe('ben@x.com');
    const n = w.g.ss.getSheetByName('Submissions').getLastRow(); w.boss('teamProject', { on: true }); expect(w.g.ss.getSheetByName('Submissions').getLastRow()).toBe(n);
    // one click for a member who has no task of their own is the trainer's own decision
    expect(w.boss('gradeDay', { email: 'eve@x.com', day: 11, acts: [{ act: T(1), title: 'Task 1' }] }).marked).toBe(1); expect(w.mine('eve').latest[T(1)]).toMatchObject({ verdict: 'C', set: true });
  });
  it('other days stay individual', () => {
    const w = world(); w.g.setSetting('Open Days', '5');
    w.g.post({ action: 'submit', token: w.tok.ana, day: 5, act: 'd5-act5.1', title: 'Activity 5.1', score: 1, max: 2, payload: {} });
    expect(w.mine('ben').latest).toEqual({});
  });
});
