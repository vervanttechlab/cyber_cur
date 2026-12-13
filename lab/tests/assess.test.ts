// Post-Test and Institutional Assessment: who is active, the links, and the post for the group chat.
import { describe, it, expect } from 'vitest';
import { resolve } from 'node:path';
import cfg from '../src/sync.config.json';
import { batchList } from '../src/ui/batch';
import { assessLink, isActive, postTestLink, postText } from '../src/ui/assess';
// @ts-expect-error plain JS helper
import { loadGas } from '../sync/gas-fake.mjs';

const [b1, b2] = batchList(cfg);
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
