// Day 11-15, Task 7 (alert reporting): every seat's answers are worked out again here from the FILES and the SOP only.
import { describe, it, expect } from 'vitest';
import { DAY11 } from '../src/missions/day11';
import { W11 } from '../src/hosts/day11seat';
import { seatHosts } from '../src/hosts/hosts';
import { newSession, run } from '../src/shell/shell';
import { parseCsv } from '../src/shell/windows2';
import { autoScore, fieldKeys } from '../src/ui/submit';
import type { HostId } from '../src/missions/types';

const ws1 = DAY11.missions[6].worksheet!;
function solve1(n: number) {
  const s = seatHosts(n), ctx = { facts: s.facts, hosts: { 'seat-win': s.win, 'seat-linux': s.linux } as Record<HostId, typeof s.win> }, lin = newSession(s.linux);
  const csv = (f: string) => { const o = run(lin, `cat ~/assessment/${f}`); expect(o.stderr).toBe(''); return parseCsv(o.stdout).slice(1).filter((r) => r.length > 1); };
  const inv = csv('asset_inventory.csv'), v: Record<string, string> = {};
  for (const [id, h, , sev, st] of csv('threats.csv')) v[`n.${id}.who`] = st === 'Confirmed' && /High|Critical/.test(sev) ? inv.find((r) => r[0] === h)![4] : W11.noone;
  const tl = csv('timeline.csv'), change = tl.find((r) => r[2] === 'Change')!, moves = tl.filter((r) => r[2] === 'Logon' && /succeeded/.test(r[3]) && !/approved change/.test(r[3]));
  const entry = tl.find((r) => r[2] === 'Process')!, all = [change[1], ...moves.map((r) => r[1])];
  v.entry = /email/.test(entry[3]) ? W11.entry.mail : /web application/.test(entry[3]) ? W11.entry.web : W11.entry.fake;
  v.inst = /Scheduled/.test(change[3]) ? W11.inst.task : /Registry/.test(change[3]) ? W11.inst.run : W11.inst.svc;
  v.move = /Remote Desktop/.test(moves[0][3]) ? W11.move.rdp : /shared folder/.test(moves[0][3]) ? W11.move.smb : W11.move.winrm;
  Object.assign(v, { first: all[0], last: all[all.length - 1], count: String(new Set(all).size) });
  moves.forEach((m, i) => expect(m[3]).toContain(`from ${all[i]} `)); // the chain is continuous
  const ok = run(lin, 'cat ~/assessment/approved_addresses.txt').stdout, flow = csv('traffic_log.csv').filter((r) => r[4] === 'Allowed' && !ok.includes(r[2]));
  const isIp = (x: string) => /^\d+\./.test(x), out = flow.filter((r) => isIp(r[2])), inn = flow.filter((r) => isIp(r[1]));
  expect([inn.length, new Set(out.map((r) => r[2])).size]).toEqual([1, 1]);
  expect(inn[0][2]).toBe(all[0]); expect(out.every((r) => r[1] === v.last)).toBe(true);
  expect(inn[0][0] < entry[0] && change[0] < moves[0][0] && moves[moves.length - 1][0] < out[0][0]).toBe(true); // the story is in order of time
  const mb = out.reduce((a, r) => a + Number(r[3]), 0);
  Object.assign(v, { in: inn[0][1], out: out[0][2], mb: String(mb), rep: `A harmful program reached ${all.join(', ')}. ${mb} MB went out. Please disconnect the computer.` });
  return { ctx, v };
}
const all = Array.from({ length: 40 }, (_, i) => solve1(i + 1));
describe('Task 7', () => {
  it('every seat can be solved from its own files; every answer box is checked', () => {
    all.forEach(({ ctx, v }, i) => { const s = autoScore(ws1, v, ctx); expect(Object.entries(s.verdicts).filter(([, ok]) => !ok), `seat ${i + 1}`).toEqual([]); expect(s.max).toBe(fieldKeys(ws1).length); });
  });
  it("a neighbour's answers never pass", () => { for (let i = 0; i < 39; i++) { const s = autoScore(ws1, all[i].v, all[i + 1].ctx); expect(s.auto).toBeLessThan(s.max - 2); } });
  it('all ways in, installations and movements occur; 2 and 3 affected computers', () => {
    for (const [k, n] of [['entry', 3], ['inst', 3], ['move', 3], ['count', 2]] as const) expect(new Set(all.map((x) => x.v[k])).size).toBe(n);
  });
  it('common mistakes are wrong: blocked MB added, a list of computers, a report that asks for a password', () => {
    const { ctx, v } = all[4], g = (x: Record<string, string>) => ws1.grade!(x, ctx);
    expect(g({ mb: String(Number(v.mb) + 400) }).mb.ok).toBe(false); expect(g({ first: 'WEB-01, FS-01, CORE-01' }).first.ok).toBe(false);
    expect(g({ rep: `${v.rep} Send us your password.` }).rep.ok).toBe(false); expect(g({ rep: 'Your computer has a virus. Please restart.' }).rep.ok).toBe(false);
  });
});
