// Day 11-15, Institutional Assessment (one block, day 11 inside the code): every seat gets its own evidence for the seven tasks,
// in ~/assessment and assessment\ (both seat hosts). Tasks 1-6: day11Seat; Task 7 (alert reporting): reportSeat.
// The answers are worked out together with the evidence (facts.day11), so there is no answer key in the source.
// Own random stream: earlier days never change. Company, people and data are fictional; addresses are documentation ranges.
import type { Host } from '../shell/types';
import { sha256 } from '../shell/sha256';

export const TIER: Record<string, number> = { 'CORE-01': 1, 'WEB-01': 1, 'FS-01': 1, 'TELLER-PC-02': 2, 'LOAN-PC-04': 2, 'HR-LT-03': 2, 'MKT-PC-05': 2, 'TEST-PC-01': 3 };
export const OWNER: Record<string, string> = { 'CORE-01': 'Elena Cruz', 'WEB-01': 'Paolo Garcia', 'FS-01': 'Elena Cruz', 'TELLER-PC-02': 'Joy Ramos', 'LOAN-PC-04': 'Mark Santos', 'HR-LT-03': 'Liza Aquino', 'MKT-PC-05': 'Dennis Tan' };
export const PCS = ['TELLER-PC-02', 'LOAN-PC-04', 'HR-LT-03', 'MKT-PC-05'];
export const ALERTS2 = ['B-1', 'B-2', 'B-3'], SAMPLES = ['S-1', 'S-2', 'S-3'], CASES = ['C-1', 'C-2', 'C-3'], REPORTS = ['R-1', 'R-2'];
/** Answer words used in the worksheets. */
export const W = {
  intake: { link: 'Link it to the red flag alert and act on it', verify: 'Do not comply; call the directory number' },
  det: { c: 'Confirmed', b: 'Blocked', f: 'False positive' },
  na: 'Not applicable',
  hash: { bad: 'Verified malicious', good: 'False positive', mismatch: 'Hash mismatch', unknown: 'Unknown' },
  act: { ok: 'Action verified', no: 'Not verified', fail: 'Action failed' },
  next: { close: 'Close the case', reopen: 'Re-open and re-check the computer', again: 'Call again after 2 hours', boss: "Email the stakeholder's supervisor" },
  auth: { E1: 'Chief Information Security Officer (CISO)', E2: 'Information Security Manager', E3: 'Security solution vendor', E4: 'IT Department Manager' } as Record<string, string>,
};

export const THREATS = ['T-1', 'T-2', 'T-3', 'T-4'];
export const W11 = {
  noone: 'No one',
  entry: { mail: 'Harmful email attachment', web: 'Weakness in a web application', fake: 'Fake software update' } as Record<string, string>,
  inst: { task: 'Scheduled task', run: 'Registry Run key', svc: 'New Windows service' } as Record<string, string>,
  move: { rdp: 'Remote Desktop (RDP)', smb: 'Shared folder (SMB)', winrm: 'Remote PowerShell (WinRM)' } as Record<string, string>,
};

export interface Day11Facts {
  /** Task 7: the threat activity report */
  t7: { notify: Record<string, string>; first: string; last: string; affected: string[]; count: number; move: string; ingress: string; egress: string; mb: number; entry: string; inst: string };
  t1: { red: string; redHost: string; late: string; lateMin: number; waiting: number; reports: Record<string, string> };
  t2: { alerts: Record<string, { det: string; threat: string; pri: string; ticket: string }>; id: string; host: string; evidence: RegExp[]; show: string };
  t3: Record<string, { inst: string; op: string; clean: string; report: string; why: string }>;
  t4: { hash: Record<string, string>; act: Record<string, string> };
  t5: { next: Record<string, string>; msg: { id: string; who: string; file: string }; events: number[] };
  t6: { rows: { host: string; event: number; rule: string }[]; top: { host: string; rule: string; minutes: number; called: string; follow: string; what: RegExp; show: string } };
}

function rng(seed: number) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const D = '2026-11-05';
const hm = (min: number) => `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;
const csv = (head: string, rows: (string | number)[][]) => [head, ...rows.map((r) => r.join(','))].join('\n') + '\n';

export function day11Seat(win: Host, linux: Host, seat: number): Day11Facts {
  const r = rng(seat * 9173 + 101);
  const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)];
  const mix = <T,>(xs: T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const files: Record<string, string> = {};

  // ---------------------------------------------------------------- task 1: alert queue and two reports (now = 09:00 = 540)
  const [redPc, pcB, pcC] = mix(PCS);
  const ransom = r() < 0.5;
  type Al = { sev: string; rule: string; host: string; rec: number; ack: number | null; red?: boolean; late?: boolean };
  // an acknowledged alert: late = it waited longer than its limit
  const limit: Record<string, number> = { Critical: 15, High: 30, Medium: 120, Low: 480 };
  const acked = (sev: string, rule: string, host: string, late = false): Al => {
    const wait = late ? limit[sev] + int(6, 25) : int(3, Math.min(25, limit[sev] - 4));
    const ack = 540 - int(5, 40);
    return { sev, rule, host, rec: ack - wait, ack, late };
  };
  const lateOne = pick(['High', 'Medium']);
  const q: Al[] = [
    { sev: ransom ? 'Critical' : 'High', rule: ransom ? 'Mass file rename to .locked and ransom note' : 'Virus:Win32/Neshta.A in program files', host: redPc, rec: 540 - int(3, 9), ack: null, red: true },
    acked('High', 'Many failed logons on one account', 'CORE-01', lateOne === 'High'),
    acked('Medium', 'Harmful attachment quarantined on download', pcB, lateOne === 'Medium'),
    acked('Low', 'Adware installer blocked', pcC),
  ];
  const extraNew = r() < 0.5;
  q.push(extraNew ? { sev: 'Low', rule: 'Connection from the internet denied', host: 'WEB-01', rec: 540 - int(10, 60), ack: null } : acked('Low', 'Connection from the internet denied', 'WEB-01'));
  const queue = mix(q).map((a, i) => ({ ...a, id: `A-${i + 1}` })); // the queue is not sorted: the trainee must look for the red flag
  files['alert_queue.csv'] = csv('alert_id,received,severity,rule_name,host,status,acknowledged', queue.map((a) => [a.id, hm(a.rec), a.sev, a.rule, a.host, a.ack === null ? 'New' : 'Acknowledged', a.ack === null ? '-' : hm(a.ack)]));
  const red = queue.find((a) => a.red)!, late = queue.find((a) => a.late)!;
  const real = { key: W.intake.link, txt: (id: string) => `REPORT ${id}\nChannel ...: Phone call from ${OWNER[redPc]} (directory number checked)\nComputer ..: ${redPc}\nSaid ......: "${ransom ? 'My files will not open. The names now end in .locked and there is a note on my desktop.' : 'Several programs stopped working and the antivirus keeps showing a virus warning.'}"\n` };
  const fake = { key: W.intake.verify, txt: (id: string) => `REPORT ${id}\nChannel ...: SMS from an unknown number\nComputer ..: not given\nSaid ......: "${pick(['This is IT. Reply with your OTP now so we can keep your account open.', 'Manager here. I am in a meeting. Text me the SOC password, urgent.', 'BSC Helpdesk: send your password and OTP to finish the system update.'])}"\n` };
  const reps = mix([real, fake]);
  files['incident_reports.txt'] = reps.map((x, i) => x.txt(REPORTS[i])).join('\n');
  const t1 = { red: red.id, redHost: redPc, late: late.id, lateMin: late.ack! - late.rec, waiting: queue.filter((a) => a.ack === null).length, reports: Object.fromEntries(reps.map((x, i) => [REPORTS[i], x.key])) };

  // ---------------------------------------------------------------- task 2: one confirmed, one blocked, one false positive
  const ext = pick(['203.0.113.45', '203.0.113.88', '198.51.100.77', '198.51.100.31']), n = int(14, 38), mb = int(120, 880), mins = int(3, 9);
  const conf = pick([
    { hosts: ['CORE-01', 'FS-01'], txt: `${n} failed logons then a SUCCESSFUL logon by user lcruz from ${ext}; the owner says it was not her`, ev: [/success|logged (on|in)|log-?in|logon/i, new RegExp(`${ext.replace(/\./g, '\\.')}|${n}|lcruz`)], show: `successful logon by lcruz after ${n} failures from ${ext}` },
    { hosts: ['FS-01', 'HR-LT-03', 'LOAN-PC-04'], txt: `${mb} MB of member records uploaded to ${ext}; the upload FINISHED and nobody approved it`, ev: [/upload|sent|left|transfer|exfil/i, new RegExp(`${ext.replace(/\./g, '\\.')}|${mb}`)], show: `${mb} MB of member records uploaded to ${ext}` },
    { hosts: ['TELLER-PC-02', 'MKT-PC-05', 'LOAN-PC-04'], txt: `sync_tool.exe RAN and stayed connected to ${ext} for ${mins} minutes; it was not stopped`, ev: [/ran|run|connect|execut/i, new RegExp(`${ext.replace(/\./g, '\\.')}|sync_tool|${mins} min`)], show: `sync_tool.exe ran and connected to ${ext} for ${mins} minutes` },
  ]);
  const blk = pick([
    { hosts: ['WEB-01'], threat: 'Medium', txt: 'SQL injection attempt on the login page; the WAF answered 403 and no data was returned' },
    { hosts: ['HR-LT-03', 'TELLER-PC-02'], threat: 'Medium', txt: 'payslip_view.exe quarantined on download; the file never ran' },
    { hosts: ['MKT-PC-05', 'LOAN-PC-04'], threat: 'Low', txt: 'Free Coupon Toolbar (adware) blocked before it was installed' },
  ]);
  const fp = pick([
    { hosts: ['TELLER-PC-02', 'HR-LT-03'], txt: 'The rule matched the word "virus" in the file name virus_awareness_training.pdf; the PDF is the official HR handout and no program ran' },
    { hosts: ['FS-01', 'CORE-01'], txt: 'Backup tool flagged as suspicious; its hash matches the official vendor release and the backup is approved' },
    { hosts: ['MKT-PC-05', 'LOAN-PC-04'], txt: 'Logon from a new city; the address is the company VPN gateway and the user confirmed the logon' },
  ]);
  const pri = (th: string, tier: number) => (th === 'High' ? (tier === 1 ? 'P1' : 'P2') : th === 'Medium' ? (tier === 1 ? 'P2' : 'P3') : tier === 1 ? 'P3' : 'P4');
  const ch = pick(conf.hosts), free = (xs: string[]) => pick(xs.filter((h) => h !== ch).length ? xs.filter((h) => h !== ch) : xs);
  const bh = free(blk.hosts), fh = free(fp.hosts);
  const three = mix([
    { host: ch, txt: conf.txt, k: { det: W.det.c, threat: 'High', pri: pri('High', TIER[ch]), ticket: 'Yes' }, c: true },
    { host: bh, txt: blk.txt, k: { det: W.det.b, threat: blk.threat, pri: pri(blk.threat, TIER[bh]), ticket: 'No' }, c: false },
    { host: fh, txt: fp.txt, k: { det: W.det.f, threat: 'None', pri: 'None', ticket: 'No' }, c: false },
  ]);
  files['alert_details.csv'] = csv('alert_id,host,details', three.map((a, i) => [ALERTS2[i], a.host, a.txt]));
  const t2 = { alerts: Object.fromEntries(three.map((a, i) => [ALERTS2[i], a.k])), id: ALERTS2[three.findIndex((a) => a.c)], host: ch, evidence: conf.ev, show: conf.show };

  // ---------------------------------------------------------------- task 3: one good, one not installed, one not operational, one bad policy
  const kinds = mix(['good', 'missing', 'health', 'policy']);
  const t3: Day11Facts['t3'] = {}, cov: string[][] = [], hea: string[][] = [], pol: string[][] = [];
  PCS.forEach((h, i) => {
    const kind = kinds[i];
    cov.push([h, kind === 'missing' ? 'Not installed' : 'Installed']);
    if (kind === 'missing') { t3[h] = { inst: 'No', op: W.na, clean: W.na, report: 'Yes', why: 'not installed' }; return; }
    const row = [h, 'Running', 'On', hm(540 - int(4, 40)), pick(['2026-11-05', '2026-11-04'])], p = [h, String(pick([2, 3])), 'none'];
    let why = 'all checks pass';
    if (kind === 'health') {
      const f = int(0, 3);
      if (f === 0) { row[1] = 'Stopped'; why = 'service stopped'; } else if (f === 1) { row[2] = 'Off'; why = 'real-time protection off'; }
      else if (f === 2) { row[3] = hm(540 - int(75, 170)); why = `last check-in ${row[3]}`; } else { row[4] = pick(['2026-10-21', '2026-10-27']); why = `old signatures ${row[4]}`; }
    }
    if (kind === 'policy') {
      const f = int(0, 2);
      if (f === 2) { p[2] = `C:\\Users\\${OWNER[h].split(' ')[0].toLowerCase()}\\${pick(['Downloads', 'Desktop'])}`; why = `excluded folder ${p[2]}`; } else { p[1] = f ? '9' : '6'; why = `high action ${p[1]}`; }
    }
    hea.push(row); pol.push(p);
    t3[h] = { inst: 'Yes', op: kind === 'health' ? 'No' : 'Yes', clean: kind === 'policy' ? 'No' : 'Yes', report: kind === 'good' ? 'No' : 'Yes', why };
  });
  files['coverage.csv'] = csv('host,antivirus', cov);
  files['health.csv'] = csv('host,service,realtime,last_checkin,signature_date', hea);
  files['policy.csv'] = csv('host,high_action,excluded_folder', pol);

  // ---------------------------------------------------------------- task 4: three samples (harmless text) and their actions
  const names = mix(['invoice_view.exe', 'photo_tool.exe', 'update_helper.exe', 'pdf_reader.exe', 'chat_setup.exe']).slice(0, 3);
  const verdicts = mix([W.hash.bad, ...mix([W.hash.good, W.hash.mismatch, W.hash.unknown]).slice(0, 2)]);
  const acts = mix([W.act.ok, W.act.no, W.act.fail]);
  const intel: string[] = [], good: string[] = [], det: string[][] = [], ac: (string | number)[][] = [];
  SAMPLES.forEach((id, i) => {
    const text = `CTM VIRTUAL LAB - HARMLESS TEXT PLACEHOLDER, NOT MALWARE\nsample ${id} seat ${seat} ${names[i]}\n`;
    files[`samples/${id}.sample`] = text;
    const h = sha256(text), shown = verdicts[i] === W.hash.mismatch ? sha256(text + 'before') : h;
    det.push([id, names[i], shown]);
    if (verdicts[i] === W.hash.bad) intel.push(`${h}  Trojan (${names[i]})`);
    if (verdicts[i] === W.hash.mismatch) intel.push(`${shown}  Trojan (${names[i]})`);
    if (verdicts[i] === W.hash.good) good.push(`${h}  ${names[i]} (official vendor release)`);
    ac.push([id, acts[i] === W.act.fail ? pick([1118, 1119]) : 1117, acts[i] === W.act.ok ? 'No' : 'Yes']);
  });
  intel.push(`${sha256(`other-bad-${seat}`)}  Worm (old_game.exe)`); good.push(`${sha256(`other-good-${seat}`)}  calculator.exe (official vendor release)`);
  files['detections.csv'] = csv('sample_id,file_name,console_sha256', det);
  files['threat_intel.txt'] = 'KNOWN MALICIOUS SHA-256 HASHES\n' + intel.sort().join('\n') + '\n';
  files['known_good.txt'] = 'KNOWN GOOD SHA-256 HASHES (published by vendors)\n' + good.sort().join('\n') + '\n';
  files['actions.csv'] = csv('sample_id,event_id,file_still_present', ac);
  const t4 = { hash: Object.fromEntries(SAMPLES.map((id, i) => [id, verdicts[i]])), act: Object.fromEntries(SAMPLES.map((id, i) => [id, acts[i]])) };

  // ---------------------------------------------------------------- task 5: three cases and a scan log
  const cpc = mix(PCS).slice(0, 3), cf = mix(['payslip_view.exe', 'free_movie.exe', 'invoice_view.exe']);
  const outs = mix([W.next.close, W.next.reopen, pick([W.next.again, W.next.boss])]);
  files['cases.csv'] = csv('case_id,host,found,action', CASES.map((id, i) => [id, cpc[i], `Trojan in ${cf[i]}`, 'Quarantined']));
  files['replies.txt'] = CASES.map((id, i) => `CASE ${id}  ${cpc[i]}  ${OWNER[cpc[i]]}\n  ` + ({
    [W.next.close]: pick(['08:20 "I restarted it. Everything works and the warning is gone."', '08:25 "All good now. No more pop-ups since the clean-up."']),
    [W.next.reopen]: pick(['08:22 "The same warning came back when I opened my folder."', '08:31 "It is still very slow and the pop-up is still there."']),
    [W.next.again]: '08:30 First call. No answer.', [W.next.boss]: '06:15 First call. No answer.\n  08:30 Second call. No answer.',
  } as Record<string, string>)[outs[i]] + '\n').join('\n');
  // failed actions: always one red-hot (E1 or E2) plus two of the others, so the order of the rules matters
  const srv = mix(['CORE-01', 'WEB-01', 'FS-01']), wpc = mix(PCS);
  type F = { host: string; event: number; rule: string; txt: string; what: RegExp; show: string };
  const e1: F = { host: srv[0], event: 1119, rule: 'E1', txt: 'Ransom:Win32/Lockd: removal failed (access denied); shared files are encrypted', what: /ransom|encrypt|locked|shared? files?/i, show: 'ransomware still on the server, shared files encrypted' };
  const e2: F = { host: srv[1], ...pick([{ event: 1118, txt: 'Trojan:Win32/Phonzy: quarantine failed (file in use)', what: /trojan|phonzy|infect|malware|still/i, show: 'a trojan is still on a Tier 1 server' }, { event: 2001, txt: 'Security update failed (connection timed out)', what: /update|signature|protect|old|new threat/i, show: 'a Tier 1 server has old signatures' }]), rule: 'E2' };
  const e3: F = { host: wpc[0], ...pick([{ event: 1005, txt: 'Scan failed: engine error' }, { event: 2001, txt: 'Security update failed (error 0x80072ee2)' }]), rule: 'E3', what: /./, show: '' };
  const e4: F = { host: wpc[1], ...pick([{ event: 1002, txt: 'Scan stopped: the user restarted the PC' }, { event: 1118, txt: 'Adware: removal failed (file in use)' }]), rule: 'E4', what: /./, show: '' };
  const fails = pick([[e1, e2, e3], [e1, e3, e4], [e2, e3, e4], [e1, e2, e4]]);
  const okRows: [string, number, string][] = [[wpc[2], 1001, 'Scan finished; 0 threats remaining'], [wpc[3], 1117, 'Action taken: file quarantined'], [pick(['FS-01', 'WEB-01']), 2000, 'Security update succeeded']];
  let t = 480 + int(0, 8);
  const log = mix([...fails.map((f) => ({ host: f.host, event: f.event, txt: f.txt, f })), ...okRows.map(([host, event, txt]) => ({ host, event, txt, f: null as F | null }))]).map((x) => ({ ...x, at: hm((t += int(3, 8))) }));
  files['scan_log.csv'] = csv('time,host,event_id,detail', log.map((x) => [x.at, x.host, x.event, x.txt]));
  const rows = log.filter((x) => x.f).map((x) => ({ host: x.host, event: x.event, rule: x.f!.rule }));
  const ci = outs.indexOf(W.next.close);
  const t5 = { next: Object.fromEntries(CASES.map((id, i) => [id, outs[i]])), msg: { id: CASES[ci], who: OWNER[cpc[ci]], file: cf[ci] }, events: rows.map((x) => x.event) };

  // ---------------------------------------------------------------- task 6: the failure to call first (strictest response time)
  const top = fails[0], called = 540 + int(1, 8) * 5, minutes = top.rule === 'E1' ? 15 : 30;
  files['call_log.txt'] = `CALL LOG\nYou phoned the authority for ${top.host} at ${hm(called)}. No answer yet.\n`;
  const t6 = { rows, top: { host: top.host, rule: top.rule, minutes, called: hm(called), follow: hm(called + minutes), what: top.what, show: top.show } };

  for (const [f, c] of Object.entries(files)) {
    linux.files = { ...linux.files, [`/home/${linux.user}/assessment/${f}`]: c };
    win.files = { ...win.files, [`C:\\Users\\${win.user}\\assessment\\${f.replace(/\//g, '\\')}`]: c };
  }
  return { t1, t2, t3, t4, t5, t6, t7: reportSeat(win, linux, seat) };
}

/** Task 7: one intrusion on the same shift. Its own random stream. */
function reportSeat(win: Host, linux: Host, seat: number): Day11Facts['t7'] {
  const r = rng(seat * 7451 + 1115);
  const int = (lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1));
  const pick = <T,>(xs: T[]) => xs[Math.floor(r() * xs.length)];
  const mix = <T,>(xs: T[]) => { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const files: Record<string, string> = {};

  // ---------------------------------------------------------------- task 7: one intrusion, from the way in to the data going out
  const ek = pick(['mail', 'web', 'fake']), ik = pick(['task', 'run', 'svc']), mk = pick(['rdp', 'smb', 'winrm']);
  const pcs = mix(PCS), first = ek === 'web' ? 'WEB-01' : pcs[0], target = pick(['FS-01', 'CORE-01']);
  const path = r() < 0.5 ? [first, target] : [first, pcs[1], target];      // 2 or 3 affected computers
  const spare = pcs[2], itPc = pcs[3];
  const [inIp, outIp, noise] = mix(['203.0.113.45', '203.0.113.88', '198.51.100.77', '198.51.100.31']);
  const prog = pick(['sync_tool.exe', 'helper_svc.exe', 'doc_viewer.exe']);
  let t = 360 + int(0, 25);
  const next = (lo = 3, hi = 9) => hm((t += int(lo, hi)));
  const line: string[][] = [[next(), itPc, 'Logon', `Remote Desktop logon from IT-ADMIN-01 succeeded; approved change CHG-${int(3100, 3199)}`]];
  const inAt = next();
  const how: Record<string, string> = {
    mail: 'The user opened loan_form.docm from an email; its macro started PowerShell', web: 'The upload page of an old web application accepted page.php; the web server then started a command shell',
    fake: 'The user ran browser_update.exe from a pop-up page; the file is not from the vendor' };
  line.push([next(1, 3), first, 'Process', how[ek]], [next(1, 3), first, 'Process', `${prog} started`]);
  const keep: Record<string, string> = { task: `Scheduled task "Daily Sync" created; it starts ${prog} every day`, run: `Registry Run key "Sync" added; it starts ${prog} at logon`, svc: `New service "Sync Service" created; it starts ${prog} at boot` };
  line.push([next(1, 4), first, 'Change', keep[ik]]);
  const via: Record<string, string> = { rdp: 'Remote Desktop logon', smb: `${prog} copied to the shared folder`, winrm: 'Remote PowerShell session' };
  const deniedAt = int(1, path.length - 1);
  path.slice(1).forEach((h, i) => {
    if (i + 1 === deniedAt) line.push([next(), spare, 'Logon', `${via[mk]} from ${path[i]} DENIED`]);
    line.push([next(), h, 'Logon', `${via[mk]} from ${path[i]} succeeded; ${prog} started`]);
  });
  files['timeline.csv'] = csv('time,computer,type,details', line);
  const a = int(40, 290), b = int(40, 290), last = path[path.length - 1];
  const flow: (string | number)[][] = [['05:30', 'FS-01', '192.0.2.10', int(1200, 2600), 'Allowed'], [inAt, inIp, first, 1, 'Allowed'], [next(), last, outIp, a, 'Allowed'], [next(), noise, first === 'WEB-01' ? 'CORE-01' : 'WEB-01', 0, 'Blocked'], [next(), last, outIp, b, 'Allowed'], [next(), last, outIp, int(300, 500), 'Blocked']];
  files['traffic_log.csv'] = csv('time,from,to,mb,action', flow.sort((x, y) => String(x[0]).localeCompare(String(y[0]))));
  const th = mix([
    { h: first, txt: `${prog} running and connected to the internet`, sev: 'High', st: 'Confirmed', yes: true },
    { h: last, txt: 'Large data transfer to an unknown address', sev: 'Critical', st: 'Confirmed', yes: true },
    { h: spare, txt: 'Approved scanner reported as an attack tool', sev: pick(['High', 'Critical']), st: 'False positive', yes: false },
    { h: itPc, txt: 'Adware toolbar found in a browser', sev: pick(['Low', 'Medium']), st: 'Confirmed', yes: false },
  ]);
  files['threats.csv'] = csv('threat_id,computer,threat,severity,status', th.map((x, i) => [THREATS[i], x.h, x.txt, x.sev, x.st]));
  const t7 = { notify: Object.fromEntries(th.map((x, i) => [THREATS[i], x.yes ? OWNER[x.h] : W11.noone])), first, last, affected: path, count: path.length, move: W11.move[mk], ingress: inIp, egress: outIp, mb: a + b, entry: W11.entry[ek], inst: W11.inst[ik] };

  for (const [f, c] of Object.entries(files)) {
    linux.files = { ...linux.files, [`/home/${linux.user}/assessment/${f}`]: c };
    win.files = { ...win.files, [`C:\\Users\\${win.user}\\assessment\\${f}`]: c };
  }
  return t7;
}
