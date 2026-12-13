// Post-Test and Institutional Assessment: who is active, the links, and the post for the group chat.
import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import cfg from '../src/sync.config.json';
import { batchList } from '../src/ui/batch';
import { assessLink, examState, isActive, postTestLink, postText } from '../src/ui/assess';
import { DAY9 } from '../src/missions/day09';
import { DAY11 } from '../src/missions/day11';
import { examStatus, reportCsv, reportHtml } from '../src/ui/report';
// @ts-expect-error plain JS helper
import { loadGas } from '../sync/gas-fake.mjs';

const [b1, b2] = batchList(cfg), PACKS = [DAY9, DAY11];
describe('per batch', () => {
  it('Batch 1 is active and Batch 2 is locked until the trainer decides; the Sheet always wins', () => {
    expect([isActive(b1, null), isActive(b2, null)]).toEqual([true, false]);
    expect([isActive(b1, false), isActive(b2, true)]).toEqual([false, true]);
    expect(isActive({ id: 'b3', name: 'Batch 3', url: 'x' }, null)).toBe(false);
  });
  it('links open the right batch; the post names the post-test only when its server is connected', () => {
    expect(assessLink(b2)).toBe('https://vervanttechlab.github.io/ctm-virtual-lab/?batch=b2#/day/11');
    const no = { ...b1, posttest: undefined }, yes = { ...b1, posttest: 'https://example.com/exec' };
    expect(postTestLink(no)).toBe(''); expect(postText(no)).not.toMatch(/post-test/i); expect(postText(no)).toContain(assessLink(b1));
    const p = postText(yes);
    expect(p).toContain('https://vervanttechlab.github.io/ctm-virtual-lab/posttest/?batch=b1'); expect(p).toContain(assessLink(b1));
    expect(p).toContain('Work alone'); const tp = postText(yes, true); expect(tp).not.toContain('Work alone'); expect(tp).toContain('Each member must submit at least one task');
    expect(p).not.toContain('example.com'); expect(p).not.toMatch(/Day 11(?!–15)|capstone/i);
  });
});
describe('server', () => {
  const g = loadGas(resolve(import.meta.dirname, '../sync/Code.gs')); g.ctx.setup();
  g.setSetting('Trainer Emails', 'boss@example.com');
  const sign = (email: string) => { g.post({ action: 'requestCode', email, name: 'Test Person' }); const r = g.post({ action: 'verify', email, name: 'Test Person', code: g.lastCode(email) }); expect(r.error).toBeUndefined(); return r.token; };
  it('only a trainer can activate; trainees are told by status; work sent while active is not late', () => {
    const boss = sign('boss@example.com'), ana = sign('ana@example.com');
    expect(g.post({ action: 'status', token: ana }).assess).toBe(null);
    expect(g.post({ action: 'assessSet', token: ana, on: true }).ok).toBe(false);
    expect(g.post({ action: 'assessSet', token: boss, on: true }).assess).toBe(true);
    expect(g.post({ action: 'status', token: ana }).assess).toBe(true);
    const send = () => g.post({ action: 'submit', token: ana, day: 11, act: 'd11-act11.1', title: 'Task 1', score: 0, max: 8, payload: {} });
    expect(send().late).toBe(false);
    expect(g.post({ action: 'assessSet', token: boss, on: false }).assess).toBe(false);
    expect(g.post({ action: 'status', token: ana }).assess).toBe(false); expect(send().late).toBe(true);
  });
});

describe('Post-Test status', () => {
  it('locked, opens soon, open, in progress, submitted', () => {
    const u = 'https://example.com';
    expect(examState(false, u, null)).toBe('LOCKED'); expect(examState(false, u, { state: 'OPEN' })).toBe('LOCKED');
    expect(examState(true, u, { state: 'CLOSED' })).toBe('SOON'); expect(examState(true, '', { state: 'OPEN' })).toBe('SOON');
    expect(examState(true, u, { state: 'OPEN' })).toBe('OPEN');
    expect(examState(true, u, null)).toBe('OPEN'); expect(examState(true, u, { state: 'ERROR' })).toBe('OPEN'); // cannot tell: the exam server decides
    for (const active of [true, false]) { expect(examState(active, u, { state: 'PROGRESS' })).toBe('PROGRESS'); expect(examState(active, u, { state: 'SUBMITTED' })).toBe('SUBMITTED'); }
  });
  it('the server reads it from the Post-Test Sheet, each trainee sees only their own, never a score', () => {
    const g = loadGas(resolve(import.meta.dirname, '../sync/Code.gs')); g.ctx.setup();
    g.setSetting('Trainer Emails', 'boss@example.com');
    const id = 'POSTTEST_SHEET_0123456789', now = Date.now(), min = 60000;
    const sign = (email: string) => { g.post({ action: 'requestCode', email, name: 'Test Person' }); return g.post({ action: 'verify', email, name: 'Test Person', code: g.lastCode(email) }); };
    expect(sign('ana@example.com').exam).toBe(null); // not linked yet
    const x = g.addSheet(id, {
      Settings: [['Setting', 'Value'], ['Exam Status', 'OPEN'], ['Duration (minutes)', 75], ['Grace period (minutes)', 2]],
      'Results by Area': [['Timestamp', 'Email', 'Full Name', 'Total Score'], [new Date(now - 5 * min), 'Ana@example.com', 'Ana', 41]],
      'Attempt Log': [['Time', 'Email', 'Name', 'Event', 'Detail'], [new Date(now - 60 * min), 'ana@example.com', 'Ana', 'Started', ''],
        [new Date(now - 30 * min), 'ben@example.com', 'Ben', 'Started', ''], [new Date(now - 300 * min), 'old@example.com', 'Old', 'Started', ''], [new Date(now), 'cara@example.com', 'Cara', 'Email verified', '']],
    });
    const link = `https://docs.google.com/spreadsheets/d/${id}/edit#gid=0`;
    g.setSetting('Post-Test Sheet URL', link);
    const of = (email: string) => { g.cache.delete('EXAM_' + link); return sign(email).exam; };
    expect(of('ana@example.com')).toEqual({ state: 'SUBMITTED', at: now - 5 * min });
    expect(of('ben@example.com')).toEqual({ state: 'PROGRESS' });
    expect(of('cara@example.com')).toEqual({ state: 'OPEN' });
    expect(of('old@example.com')).toEqual({ state: 'OPEN' });
    expect(of('boss@example.com')).toEqual({ state: 'OPEN', submitted: 1, progress: 1 });
    x.getSheetByName('Settings').rows[1][1] = 'CLOSED';
    const cara = sign('dan@example.com').token; g.cache.delete('EXAM_' + link);
    expect(g.post({ action: 'status', token: cara }).exam).toEqual({ state: 'CLOSED' });
    expect(g.post({ action: 'load', token: cara }).exam).toEqual({ state: 'CLOSED' });
    expect(of('eve@example.com')).toEqual({ state: 'CLOSED' }); 
    // a wrong link never stops the lab: trainees see nothing, the trainer sees the reason
    for (const bad of ['hello', 'https://docs.google.com/spreadsheets/d/SOMEBODY_ELSES_SHEET_01/edit', 'https://docs.google.com/spreadsheets/d/EMPTY_SHEET_0123456789/edit']) {
      g.addSheet('EMPTY_SHEET_0123456789', { Sheet1: [] });
      g.setSetting('Post-Test Sheet URL', bad);
      const r = g.post({ action: 'status', token: cara }); expect(r.ok).toBe(true); expect(r.exam).toBe(null);
    }
    const t = sign('tess@example.com').token; g.setSetting('Trainer Emails', 'tess@example.com');
    expect(g.post({ action: 'status', token: t }).exam).toMatchObject({ state: 'ERROR' });
  });
});

describe('Post-Test in the Class report', () => {
  it('shows who took it with the score; Allow retake keeps the old result and opens a new attempt', () => {
    const g = loadGas(resolve(import.meta.dirname, '../sync/Code.gs')); g.ctx.setup();
    g.setSetting('Trainer Emails', 'boss@example.com');
    const id = 'POSTTEST_SHEET_0123456789', now = Date.now(), link = `https://docs.google.com/spreadsheets/d/${id}/edit`;
    const sign = (email: string) => { g.post({ action: 'requestCode', email, name: 'Test Person' }); return g.post({ action: 'verify', email, name: 'Test Person', code: g.lastCode(email) }).token; };
    const boss = sign('boss@example.com'), ana = sign('ana@example.com'); sign('cara@example.com');
    const row = (email: string, score: number) => [new Date(now), email, 'Name', 'REVIEW: second monitor', score, score * 2, score >= 38 ? 'PASSED' : 'NOT YET PASSED (for review and retake)'];
    const x = g.addSheet(id, {
      Settings: [['Setting', 'Value'], ['Exam Status', 'OPEN']],
      'Results by Area': [['Timestamp', 'Email', 'Full Name', 'Integrity Flag', 'Total Score', 'Total %', 'Result'], row('Ana@example.com', 30), row('ben@example.com', 41), row('boss@example.com', 50)],
      'Attempt Log': [['Time', 'Email', 'Name', 'Event', 'Detail'], [new Date(now - 60000), 'ana@example.com', 'Ana', 'Started', '']],
    });
    const rep = () => { g.cache.delete('EXAM_' + link); return g.post({ action: 'report', token: boss }); };
    const of = (r: any, e: string) => r.trainees.find((t: any) => t.email === e);
    expect(rep().exam).toBe(null); expect(reportHtml(rep(), PACKS, 10)).toContain('not linked');
    g.setSetting('Post-Test Sheet URL', link);
    let r = rep();
    expect(r.exam).toEqual({ state: 'OPEN' });
    expect(of(r, 'ana@example.com').exam).toMatchObject({ state: 'SUBMITTED', score: 30, pct: 60 });
    expect(r.trainees.map((t: any) => [t.email, examStatus(t)]).sort()).toEqual([['ana@example.com', 'Not yet passed'], ['ben@example.com', 'Passed'], ['cara@example.com', 'Not yet taken']]);
    const h = reportHtml(r, PACKS, 10);
    expect(h).toContain('30/50'); expect(h).toContain('41/50'); expect(h.match(/rp-retake/g)).toHaveLength(2); expect(h).toContain('second monitor');
    expect(reportCsv(r, PACKS)).toContain('Not yet passed');
    // trainees can neither read scores nor allow themselves a retake
    expect(g.post({ action: 'report', token: ana }).ok).toBe(false); expect(g.post({ action: 'examRetake', token: ana, email: 'ana@example.com' }).ok).toBe(false);
    expect(g.post({ action: 'status', token: ana }).exam).toEqual({ state: 'SUBMITTED', at: now });
    expect(g.post({ action: 'examRetake', token: boss, email: 'cara@example.com' }).ok).toBe(false);
    expect(g.post({ action: 'examRetake', token: boss, email: 'ana@example.com' }).ok).toBe(true);
    expect(x.getSheetByName('Results by Area').rows.map((q: any) => q[1])).toEqual(['Email', 'ben@example.com', 'boss@example.com']);
    expect(x.getSheetByName('Previous Attempts').rows).toHaveLength(2); expect(x.getSheetByName('Previous Attempts').rows[1][4]).toBe(30);
    expect(g.post({ action: 'status', token: ana }).exam).toEqual({ state: 'OPEN' }); // at once, and not "in progress" from the old start
    r = rep();
    expect(examStatus(of(r, 'ana@example.com'))).toBe('Not yet taken'); expect(reportHtml(r, PACKS, 10)).toContain('Retake allowed');
    x.getSheetByName('Attempt Log').appendRow([new Date(), 'ana@example.com', 'Ana', 'Started', '']);
    expect(examStatus(of(rep(), 'ana@example.com'))).toBe('In progress');
    x.getSheetByName('Results by Area').appendRow(row('ana@example.com', 40));
    r = rep(); expect(examStatus(of(r, 'ana@example.com'))).toBe('Passed'); expect(reportHtml(r, PACKS, 10)).toContain('before: 30/50');
  });
});
