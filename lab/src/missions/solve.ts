// The answer key of a worksheet for one seat, as worksheet values. Used ONLY to print a "Manual submission · Verified"
// record: the trainee sent their work outside the lab, the trainer checked it against the key, and the record shows the
// key, labelled as such (never written into the trainee's own saved work). Every value is proven by the grader itself:
// tests/solve.test.ts requires a full auto score on every activity for seats 1-40.
//
// How: the free-text answers come from the SOPs and data files (written out below, from the Student Handouts and the
// day tests); the rest (drop-downs, seat facts, values from the answer tables) is found by trying candidates against
// the grader, one answer box at a time.
import type { GradeCtx, Mission, Worksheet } from './types';
import { DAY4_FILES } from '../hosts/files';
import * as D5 from './day05';
import * as D6 from './day06';
import * as D7 from './day07';
import * as D8 from './day08';
import * as D9 from './day09';

type Values = Record<string, string>;

/** Answers that cannot be found by trying candidates: written text, from the data files and SOP rules. */
function fixed(id: string, ctx: GradeCtx): Values {
  const f = ctx.facts;
  switch (id) {
    case 'd2-act2.1': return {
      't.ip.wc': 'ipconfig', 't.ip.wr': f.win.ip, 't.ip.lc': 'ip a', 't.ip.lr': `${f.linux.ip}/24`,
      't.gw.wc': 'ipconfig', 't.gw.wr': f.win.gateway, 't.gw.lc': 'ip route', 't.gw.lr': f.linux.gateway,
      't.ports.wc': 'netstat -ano', 't.ports.wr': String(f.win.listening), 't.ports.lc': 'sudo ss -tunap', 't.ports.lr': `${f.linux.listening} ports`,
      't.procs.wc': 'tasklist', 't.procs.wr': 'explorer.exe, msedge.exe, lsass.exe', 't.procs.lc': 'ps aux', 't.procs.lr': 'sshd, apache2, cron',
      't.os.wc': 'systeminfo', 't.os.wr': f.win.os, 't.os.lc': 'hostnamectl', 't.os.lr': f.linux.os,
      't.user.wc': 'query user', 't.user.wr': f.win.user, 't.user.lc': 'last', 't.user.lr': f.linux.user,
      analysis: `Windows: port ${f.win.unexpected.port} (${f.win.unexpected.proc}). Linux: port ${f.linux.unexpected.port} (${f.linux.unexpected.proc}).`,
    };
    case 'd2-act2.2': return {
      'z.1.zone': 'DMZ', 'z.1.range': '172.16.10.0/24', 'z.1.dev': 'WEB-01, MAIL-01',
      'z.2.zone': 'Internal LAN', 'z.2.range': '10.10.0.0/16', 'z.2.dev': 'DC-01, FILE-01, DB-01, SIEM-01, users, branch VPN',
      'z.3.zone': 'Internet (WAN)', 'z.3.range': '203.0.113.0/24', 'z.3.dev': 'ISP router 203.0.113.1, firewall outside 203.0.113.10',
      'r.1.why': 'HTTPS website in the DMZ', 'r.2.why': 'HTTP redirect to HTTPS, in the DMZ', 'r.3.why': 'Inbound email to the mail gateway in the DMZ',
      'r.4.why': 'Exposes RDP on the Domain Controller to the whole internet: an attack target',
      'r.5.why': 'Exposes the core banking database to the public internet: an attack target',
    };
    case 'd2-act2.3': {
      const v: Values = { urgent: 'The web shell at 198.51.100.200 returned 200, so it worked.' };
      [['198.51.100.23', '403', 'No'], ['203.0.113.77', '404', 'No'], ['192.0.2.90', '400', 'No'], ['198.51.100.200', '200', 'Yes']]
        .forEach(([ip, st, ok], i) => { v[`s.${i + 1}.ip`] = ip; v[`s.${i + 1}.st`] = st; v[`s.${i + 1}.ok`] = ok; });
      return v;
    }
    case 'd2-act2.4': return { 'top.1.ip': '203.0.113.77', 'top.2.ip': '198.51.100.23', 'top.3.ip': '198.51.100.200', changes: 'Nothing; it only prints' };
    case 'd3-act3.1': {
      const key: Record<string, [string, string, string]> = { 1: ['Ransomware', 'Impact', 'vssadmin delete shadows'], 2: ['Fileless malware', 'Execution', 'EncodedCommand from winword'], 3: ['Worm', 'Lateral Movement', '245 hosts on 445'], 4: ['Cryptominer', 'Impact', 'mining pool 3333'], 5: ['Backdoor / RAT', 'Command and Control', 'every 60 seconds'], 6: ['Trojan', 'Persistence', 'scheduled task at logon'], 7: ['Spyware / Infostealer', 'Credential Access', 'Chrome Login Data'], 8: ['Rootkit', 'Defense Evasion', 'Event 1102 logs cleared'] };
      const v: Values = { 'c.1.urg': 'Critical' };
      for (const [n, [t, ta, c]] of Object.entries(key)) { v[`c.${n}.type`] = t; v[`c.${n}.tac`] = ta; v[`c.${n}.clue`] = c; }
      return v;
    }
    case 'd3-act3.2': return { 'k.recon.ev': '1', 'k.deliv.ev': '3', 'k.actions.ev': '7, 8, 9', 'k.exploit.src': 'EDR log', stop: 'At delivery: the email gateway should block the .xlsm attachment.' };
    case 'd3-act3.3': return { 'a.b1.id': 'T1566.001', 'a.b2.id': 'T1059.001', 'a.b3.id': 'T1547.001', 'a.b4.id': 'T1003.001', 'a.b5.id': 'T1021.001', 'a.b6.id': 'T1486' };
    case 'd4-act4.2': {
      const rows = DAY4_FILES['multi_source_alerts.csv'].trim().split(/\r?\n/).slice(1).map((l) => l.split(','));
      return Object.fromEntries(rows.map((r) => [`a.${r[0]}.asset`, r[5]]));
    }
    case 'd4-act4.3': return { ip: '198.51.100.150', fails: '12', accts: 'administrator, admin, vendor', success: '2026-11-04 02:03:41 vendor', after: 'cmd, whoami, created helpdesk2 and added it to Administrators, downloaded t.exe', kc: 'Installation, Command & Control', verdict: 'Yes, compromised' };
    case 'd4-act4.4': {
      const d = f.day4;
      return { ...(d.threat ? { 'n.history.f': `${d.threat.name} quarantined` } : {}), 'n.sec.f': `${d.logon4624} ${f.win.user}`, 'n.wazuh.f': 'Running' };
    }
    case 'd5-act5.1': return { newCount: '8', late: 'Q-5005 (Critical, 24 minutes)', first: 'Q-5011: Critical ransomware red flag, 3 minutes left', red: 'Q-5005 R1, Q-5011 R3, Q-5007 V1, Q-5008 V2' };
    case 'd5-act5.2': return { 'r.IR-05.asset': '3rd floor printer', 'r.IR-06.asset': 'LOAN-PC-08', match: 'IR-01 = Q-5005/Q-5011 (FIN-PC-03); IR-02 = Q-5007/Q-5008', advice: 'Unplug the network cable or turn off Wi-Fi, do not shut down, never pay.' };
    case 'd5-act5.3': return { 'h.FIN-PC-03.codes': 'R1, R2, R3', 'h.ENG-PC-11.codes': 'V1', 'h.QA-PC-05.codes': 'V2, V3', 'h.FS-02.codes': 'none', 'h.HR-LT-07.codes': 'none',
      renamed: '24', ext: '.lockd, README_RESTORE_FILES.txt', firstR: '08:24:51 svcupd.exe', modified: '9 files', source: 'ENG-PC-11, pdfreader_setup.exe', why: 'Both are approved signed software: SafeCopy backup and Windows Update (TiWorker).' };
    case 'd5-act5.4': {
      const d = f.day5;
      return { verdict: d.kind === 'ransomware' ? 'Ransomware red flag' : d.kind === 'pe' ? 'PE infection red flag' : 'No red flag', codes: d.kind === 'ransomware' ? 'R1, R2' : d.kind === 'pe' ? 'V1, V2' : 'none',
        count: String(d.count), first: d.first, process: d.process, detail: d.kind === 'ransomware' ? `${d.ext} ${d.note}` : d.kind === 'pe' ? d.detection! : 'SafeCopy backup (scbackup.exe)',
        action: d.kind === 'none' ? 'Record in the shift log; no escalation' : 'Escalate immediately to the Shift Lead (local 4401)' };
    }
    case 'd6-act6.1': return { count: '4 tickets', linked: 'Q-5005 and Q-5011', q5012: 'RT3: approved vendor scan from 198.51.100.23 on Thursday 09:24 (CHG-1142)' };
    case 'd6-act6.2': return { b04: 'Linked to Q-5001: the same svc_backup account', chg: 'CHG-2209 is still pending (not approved) and is for 2026-11-06', b06: 'P2',
      'b.B-01.ev': 'RT5 CHG-2201', 'b.B-02.ev': 'RT5 CHG-2203', 'b.B-03.ev': '203.0.113.20 is VPN-GW-01', 'b.B-04.ev': 'No approved change for svc_backup', 'b.B-05.ev': 'RT2 SCAN-01 (10.10.1.60)',
      'b.B-06.ev': 'Restored from quarantine and ran; beaconing every 60 seconds', 'b.B-07.ev': 'Loan account numbers; none passes the Luhn check', 'b.B-08.ev': 'Normal search for "select committee"; 200, no SQL syntax' };
    case 'd6-act6.3': return { title: 'Ransomware activity on FIN-PC-03', linked: 'Q-5005, Q-5011, IR-01', asset: 'FIN-PC-03, accounting workstation, Tier 2', cat: 'Ransomware', prio: 'P1',
      evidence: '24 files renamed to .lockd by svcupd.exe; README_RESTORE_FILES.txt; vssadmin delete shadows blocked', actions: 'Told Liza to unplug the network cable; called the Shift Lead (local 4401)', assign: 'Shift Lead', status: 'New' };
    case 'd7-act7.1': return { count: '4', siem: 'CORE-DB-01: no Wazuh agent, so the SIEM sees nothing from the core banking database', dev: 'Tier 3 test PC: EDR not required' };
    case 'd7-act7.2': return { count: '6', why07: 'H-07 FIN-PC-03: the user unplugged the network cable after the ransomware' };
    case 'd8-act8.1': return { changed: 'V-03 payslip_viewer: the file changed after the detection', fp: 'V-02 putty: hash is in the vendor known-good list' };
    case 'd8-act8.3': return { event: '2000' };
    case 'd9-act9.1': return { 'c.C-01.who': 'Maria Reyes', 'c.C-02.who': 'Carlo Diaz', 'c.C-03.who': 'Leo Uy (Dev team)', 'c.C-04.who': 'Rosa Mendoza', 'c.C-05.who': 'Alvin Jimenez',
      msg: 'We found a trojan in payslip_viewer.exe; the antivirus quarantined it and it is gone. Please restart your laptop and tell us if anything looks unusual.' };
    case 'd9-act9.2': return { count: '6', why1117: '1117 means the action was taken successfully' };
    case 'd9-act9.4': {
      const d = f.day9;
      return { count: String(d.failures.length), events: d.failures.map((x) => x.event).join(', '), it: d.failures.some((x) => x.rule === 'E4') ? 'Yes' : 'No', vendor: d.vendorCase ? 'Yes' : 'No' };
    }
    case 'd9-act9.3': return { to: D9.AUTH[1], impact: 'The FS-01 Finance share is still encrypted by the ransomware', need: 'A decision to isolate FS-01 and restore the share from backup', target: '15 minutes', follow: '11:35' };
    // Day 11-15 (assessment): every value comes from the seat's own evidence (facts.day10)
    case 'd11-act11.1': return { advice: 'Please unplug the network cable or turn off Wi-Fi. Do not shut down the computer.' };
    case 'd11-act11.2': return { ev: f.day11.t2.show, do: 'Disconnect the computer from the network and tell the Shift Lead' };
    case 'd11-act11.3': return { why: Object.entries(f.day11.t3).filter(([, x]) => x.report === 'Yes').map(([h, x]) => `${h}: ${x.why}`).join('; ') };
    case 'd11-act11.4': return { ver: f.day8.sigAfter, file: f.day8.path.split('\\').pop()! };
    case 'd11-act11.5': return { who: f.day11.t5.msg.who, n: String(f.day11.t5.events.length), ev: f.day11.t5.events.join(', '),
      msg: `Good morning. We found a harmful file (${f.day11.t5.msg.file}) on your computer. The antivirus quarantined it. Please restart your computer and tell us if you see a warning again.` };
    case 'd11-act11.6': return { host: f.day11.t6.top.host, imp: f.day11.t6.top.show, min: String(f.day11.t6.top.minutes), fu: f.day11.t6.top.follow,
      need: 'Your decision to disconnect the computer and help to clean or restore it' };
    case 'd11-act11.7': { const t = f.day11.t7; return { count: String(t.count), mb: String(t.mb),
      rep: `This morning a harmful program got into ${t.affected.join(', then ')}. ${t.mb} MB of data went out to ${t.egress}. Please disconnect the computer from the network and do not restart it.` }; }
    default: return {};
  }
}

/** Every answer box of a worksheet with its drop-down options ([] for free text). */
function boxes(ws: Worksheet): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const t of ws.tables ?? []) for (const r of t.rows) for (const c of t.columns) out[`${t.id}.${r.id}.${c.id}`] = (c.options ?? []).filter(Boolean);
  for (const fl of ws.fields ?? []) out[fl.id] = (fl.options ?? []).filter(Boolean);
  return out;
}
const leaves = (o: unknown, out: Set<string>, depth = 0): void => {
  if (depth > 6 || o == null || o instanceof RegExp || typeof o === 'function') return;
  if (typeof o === 'string' || typeof o === 'number') { if (String(o).length <= 200) out.add(String(o)); return; }
  if (typeof o === 'object') for (const v of Object.values(o as object)) leaves(v, out, depth + 1);
};
let tables: Set<string> | null = null;
/** Values from the answer tables of Days 5-9 (shared by every seat). */
function tableValues(): Set<string> {
  if (tables) return tables;
  tables = new Set<string>();
  for (const mod of [D5, D6, D7, D8, D9] as Record<string, unknown>[]) for (const [k, v] of Object.entries(mod)) if (/^(KEY|Q5|IR5|H5)/.test(k)) leaves(v, tables);
  return tables;
}

/** The seat's answer key for this activity's worksheet: values the grader marks all correct, or null (nothing to check). */
export function solve(m: Mission, ctx: GradeCtx): Values | null {
  const ws = m.worksheet;
  if (!ws?.grade) return null;
  const all = boxes(ws);
  const gradable = Object.keys(ws.grade(Object.fromEntries(Object.keys(all).map((k) => [k, 'x'])), ctx)).filter((k) => !k.startsWith('_'));
  const v: Values = { ...fixed(m.id, ctx) };
  const seat = new Set<string>(); leaves(ctx.facts, seat);
  const pool = [...seat, ...tableValues()];
  for (let pass = 0; pass < 3; pass++) {
    let changed = false;
    for (const k of gradable) {
      if (ws.grade(v, ctx)[k]?.ok) continue;
      const before = v[k];
      for (const c of [...(all[k] ?? []), ...pool]) { v[k] = c; if (ws.grade(v, ctx)[k]?.ok) { changed = true; break; } }
      if (!ws.grade(v, ctx)[k]?.ok) { if (before === undefined) delete v[k]; else v[k] = before; }
    }
    if (!changed) break;
  }
  return v;
}
