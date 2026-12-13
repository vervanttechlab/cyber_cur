// Day 11-15 (one Institutional Assessment block), Tasks 1-6 (Task 7: assess-report.test.ts): for all 40 seats the expected answers are worked out again here from the evidence FILES and the
// SOP rules only, then graded. Also: wrong answers fail, seats differ, earlier days did not change.
import { describe, it, expect } from 'vitest';
import { DAY11 } from '../src/missions/day11';
import { W, PCS } from '../src/hosts/day11seat';
import { seatHosts } from '../src/hosts/hosts';
import { newSession, run } from '../src/shell/shell';
import { parseCsv } from '../src/shell/windows2';
import { autoScore, fieldKeys } from '../src/ui/submit';
import type { HostId } from '../src/missions/types';

const m = (n: number) => DAY11.missions.find((x) => x.id === `d11-act11.${n}`)!;
const world = (n: number) => { const s = seatHosts(n); return { facts: s.facts, hosts: { 'seat-win': s.win, 'seat-linux': s.linux } as Record<HostId, typeof s.win> }; };
const mins = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3));
const hm = (x: number) => `${String(Math.floor(x / 60)).padStart(2, '0')}:${String(x % 60).padStart(2, '0')}`;
const FAILED = ['1118', '1119', '1002', '1005', '2001'];

/** Answer the whole assessment the way a competent trainee does: read the files, apply the SOP. */
function solve(n: number) {
  const { facts, hosts } = world(n), lin = newSession(hosts['seat-linux']), win = newSession(hosts['seat-win']);
  const sh = (c: string) => { const o = run(lin, c); expect(o.stderr).toBe(''); return o.stdout; };
  const csv = (f: string) => parseCsv(sh(`cat ~/assessment/${f}`)).slice(1).filter((r) => r.length > 1);
  const inv = csv('asset_inventory.csv'), tier = (h: string) => Number(inv.find((r) => r[0] === h)![3]), owner = (h: string) => inv.find((r) => r[0] === h)![4];
  // 1
  const q = csv('alert_queue.csv'), lim: Record<string, number> = { Critical: 15, High: 30, Medium: 120, Low: 480 };
  const red = q.filter((r) => /ransom|^Virus:/.test(r[3])), late = q.filter((r) => r[5] === 'Acknowledged' && mins(r[6]) - mins(r[1]) > lim[r[2]]);
  expect([red.length, late.length]).toEqual([1, 1]);
  const rep = sh('cat ~/assessment/incident_reports.txt').split('REPORT ').slice(1);
  const a1: Record<string, string> = { red: red[0][0], host: red[0][4], late: late[0][0], min: String(mins(late[0][6]) - mins(late[0][1])), new: String(q.filter((r) => r[5] === 'New').length),
    advice: 'Please unplug the network cable or turn off Wi-Fi. Do not shut down the computer.' };
  for (const x of rep) a1[`r.${x.slice(0, 3)}.n`] = /password|OTP/i.test(x) ? W.intake.verify : W.intake.link;
  // 2
  const a2: Record<string, string> = { do: 'Disconnect the computer and tell the Shift Lead' };
  const al = csv('alert_details.csv'); expect(al).toHaveLength(3);
  for (const [id, h, txt] of al) {
    const det = /SUCCESSFUL|FINISHED|RAN and/.test(txt) ? 'Confirmed' : /403|never ran|before it was installed/.test(txt) ? 'Blocked' : 'False positive';
    const th = det === 'Confirmed' ? 'High' : det === 'False positive' ? 'None' : /adware/.test(txt) ? 'Low' : 'Medium';
    const p = th === 'None' ? 'None' : 'P' + ({ High: [1, 2, 2], Medium: [2, 3, 3], Low: [3, 4, 4] } as Record<string, number[]>)[th][tier(h) - 1];
    Object.assign(a2, { [`a.${id}.d`]: det, [`a.${id}.t`]: th, [`a.${id}.p`]: p, [`a.${id}.k`]: det === 'Confirmed' ? 'Yes' : 'No' });
    if (det === 'Confirmed') Object.assign(a2, { id, host: h, pri: p, ev: txt });
  }
  // 3
  const a3: Record<string, string> = {}, reported: string[] = [];
  for (const [h, av] of csv('coverage.csv')) {
    const he = csv('health.csv').find((r) => r[0] === h), po = csv('policy.csv').find((r) => r[0] === h), inst = av === 'Installed';
    const op = he && he[1] === 'Running' && he[2] === 'On' && 540 - mins(he[3]) <= 60 && he[4] >= '2026-11-02', cl = po && ['1', '2', '3', '10'].includes(po[1]) && po[2] === 'none';
    Object.assign(a3, { [`s.${h}.i`]: inst ? 'Yes' : 'No', [`s.${h}.o`]: inst ? (op ? 'Yes' : 'No') : W.na, [`s.${h}.c`]: inst ? (cl ? 'Yes' : 'No') : W.na, [`s.${h}.r`]: inst && op && cl ? 'No' : 'Yes' });
    if (!(inst && op && cl)) reported.push(h);
  }
  expect(reported).toHaveLength(3); a3.why = `${reported.join(', ')} failed a check`;
  // 4
  const a4: Record<string, string> = { type: 'Full scan' };
  const real = Object.fromEntries(sh('sha256sum ~/assessment/samples/*').trim().split('\n').map((l) => [l.match(/(S-\d)\.sample/)![1], l.slice(0, 64)]));
  const intel = sh('cat ~/assessment/threat_intel.txt'), good = sh('cat ~/assessment/known_good.txt');
  for (const [id, , h] of csv('detections.csv')) a4[`s.${id}.v`] = h !== real[id] ? W.hash.mismatch : intel.includes(h) ? W.hash.bad : good.includes(h) ? W.hash.good : W.hash.unknown;
  for (const [id, ev, there] of csv('actions.csv')) a4[`s.${id}.a`] = ev !== '1117' ? W.act.fail : there === 'No' ? W.act.ok : W.act.no;
  for (const s of m(4).steps.filter((x) => x.host === 'seat-win')) { const o = run(win, s.try!); expect(o.stderr).toBe(''); if (s.id === 'found') { a4.file = o.stdout.match(/([\w]+\.exe)/)![1]; a4.res = /ActionSuccess\s*:\s*True/.test(o.stdout) ? 'Yes' : 'No'; } if (s.id === 'version') a4.ver = o.stdout.match(/\d+\.\d+\.\d+\.\d+/)![0]; }
  // 5
  const a5: Record<string, string> = {}, cases = csv('cases.csv');
  for (const x of sh('cat ~/assessment/replies.txt').split('CASE ').slice(1)) {
    const id = x.slice(0, 3), calls = (x.match(/No answer/g) ?? []).length;
    a5[`c.${id}.n`] = calls === 2 ? W.next.boss : calls === 1 ? W.next.again : /same warning|still/.test(x) ? W.next.reopen : W.next.close;
    if (a5[`c.${id}.n`] === W.next.close) { const c = cases.find((r) => r[0] === id)!; a5.who = owner(c[1]); a5.msg = `Good morning. We found a ${c[2]}. The antivirus quarantined it. Please restart your computer and tell us if you see a warning again.`; }
  }
  const bad = csv('scan_log.csv').filter((r) => FAILED.includes(r[2]));
  a5.n = String(bad.length); a5.ev = bad.map((r) => r[2]).join(', ');
  // 6
  const a6: Record<string, string> = { need: 'A decision to disconnect the server and restore it from backup' };
  const rule = ([, h, ev, txt]: string[]) => (/Ransom/.test(txt) && tier(h) === 1 ? 'E1' : tier(h) === 1 ? 'E2' : ['1005', '2001'].includes(ev) ? 'E3' : 'E4');
  bad.forEach((r, i) => Object.assign(a6, { [`e.${i + 1}.h`]: r[1], [`e.${i + 1}.r`]: rule(r), [`e.${i + 1}.a`]: W.auth[rule(r)] }));
  const top = [...bad].sort((x, y) => rule(x).localeCompare(rule(y)))[0], call = sh('cat ~/assessment/call_log.txt'), min = rule(top) === 'E1' ? 15 : 30;
  expect(call).toContain(top[1]); expect(bad.map(rule).filter((x) => x === rule(top))).toHaveLength(1);
  Object.assign(a6, { host: top[1], to: W.auth[rule(top)], imp: top[3], min: String(min), fu: hm(mins(call.match(/\d\d:\d\d/)![0]) + min) });
  return { facts, hosts, a: [a1, a2, a3, a4, a5, a6] };
}

describe('every seat can be solved from its own files and the SOP', () => {
  for (let n = 1; n <= 40; n++) it(`seat ${n}`, () => {
    const { facts, hosts, a } = solve(n);
    a.forEach((v, i) => {
      const ws = m(i + 1).worksheet!, s = autoScore(ws, v, { facts, hosts });
      expect(Object.entries(s.verdicts).filter(([, ok]) => !ok).map(([k]) => `${i + 1}:${k}`)).toEqual([]);
      expect(s.max).toBe(fieldKeys(ws).length); // every box in the worksheet is checked
    });
  });
});

describe('copying a seatmate does not work', () => {
  const all = Array.from({ length: 40 }, (_, i) => solve(i + 1));
  it('answers of the next seat never pass any two tasks in a row', () => {
    for (let i = 0; i < 39; i++) {
      const pass = all[i].a.map((v, t) => { const s = autoScore(m(t + 1).worksheet!, v, { facts: all[i + 1].facts, hosts: all[i + 1].hosts }); return s.auto === s.max; });
      expect(pass.filter(Boolean).length, `seat ${i + 1} -> ${i + 2}`).toBeLessThanOrEqual(1);
    }
  });
  it('all four escalation rules, both red flags and all four hash verdicts occur', () => {
    expect(new Set(all.flatMap((x) => x.facts.day11.t6.rows.map((r) => r.rule))).size).toBe(4);
    expect(new Set(all.flatMap((x) => Object.values(x.facts.day11.t4.hash))).size).toBe(4);
    expect(new Set(all.flatMap((x) => PCS.map((h) => x.facts.day11.t3[h].why.replace(/[\d:].*/, '')))).size).toBeGreaterThanOrEqual(6);
  });
});

describe('graders', () => {
  const { facts, hosts } = world(5), g = (n: number, v: Record<string, string>) => m(n).worksheet!.grade!(v, { facts, hosts });
  it('first advice: isolate, never shut down; Taglish is fine', () => {
    const ok = (advice: string) => g(1, { advice }).advice.ok;
    expect(ok('Pakitanggal po ang network cable, huwag i-shut down ang PC')).toBe(true);
    expect(ok('Disconnect from Wi-Fi and do not shut down')).toBe(true);
    expect(ok('Shut down the computer')).toBe(false);
    expect(ok('Unplug the cable then shut down the PC')).toBe(false);
  });
  it('a message without the three facts, a list of every ID and every event are not accepted', () => {
    expect(g(5, { msg: 'Your case is closed.' }).msg.ok).toBe(false);
    expect(g(5, { ev: '1118 1119 1002 1005 2001' }).ev.ok).toBe(false);
    expect(g(1, { red: 'A-1 A-2 A-3 A-4 A-5' }).red.ok).toBe(false);
    expect(g(3, { why: PCS.join(', ') }).why.ok).toBe(false);
  });
  it('assessment mode is on for all seven tasks, and graders give no hints', () => {
    expect(DAY11.missions.every((x) => x.assess)).toBe(true);
    for (let i = 1; i <= 7; i++) expect(JSON.stringify(g(i, Object.fromEntries(fieldKeys(m(i).worksheet!).map((k) => [k, 'x']))))).not.toContain('hint');
  });
});
