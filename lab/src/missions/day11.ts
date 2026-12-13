// Day 11-15: ONE Institutional Assessment block for CS-ICT251101 Elements 1-5 (PC 1.1-5.4): seven guided tasks on one SOC shift.
// Trainees never see separate days; `day: 11` is only its number inside the code. Open per batch: the trainer's Activate button.
// assess: true = the lab never shows the trainee which answers are right; the trainer sees them on the board and gives C / NYC.
// The expected answers come from each seat's own evidence (src/hosts/day11seat.ts, facts.day11).
import type { Mission, ScenarioPack, Step, Worksheet } from './types';
import { W, W11, OWNER, THREATS, PCS, ALERTS2, SAMPLES, CASES, REPORTS } from '../hosts/day11seat';

type V = Record<string, string>;
type G = Record<string, { ok: boolean }>;
const YN = ['', 'Yes', 'No'], YNA = ['', 'Yes', 'No', W.na];
const sel = (o: Record<string, string>) => ['', ...Object.values(o)];
const num = (v: string) => { const m = v.match(/\d+/); return m ? Number(m[0]) : NaN; };
const idIs = (v: string, id: string) => { const all = v.toUpperCase().match(/[A-Z]\s*-?\s*\d+/g) ?? []; return all.length === 1 && all[0].replace(/[\s-]/g, '') === id.replace('-', ''); };
const noSecret = (v: string) => !/password\s*(is|:|=)|send (me|us) your (password|otp)/i.test(v);
/** Grade only the filled answers. */
const grader = (v: V) => { const r: G = {}; return { r, set: (k: string, test: (x: string) => boolean) => { const x = (v[k] ?? '').trim(); if (x) r[k] = { ok: test(x) }; } }; };
const sop = (n: number, lines: number): Step => ({
  id: 'sop', host: 'seat-linux', text: `Read section S${n} of the SOP. You should see: the rules for this task. Keep them on screen while you work.`,
  try: `grep -A${lines} "^S${n} " ~/assessment/soc_sop.txt`, match: [/^(grep|cat|less|head)\b.*assessment\/soc_sop/],
});
const cat = (id: string, file: string, see: string): Step => ({ id, host: 'seat-linux', text: `${see}`, try: `cat ~/assessment/${file}`, match: [new RegExp(`^(cat|cut|grep|head|less)\\b.*assessment/${file.replace('.', '\\.')}`)] });
const base = { day: 11, kind: 'activity' as const, assess: true };

// ---------------------------------------------------------------- Task 1 (PC 1.1-1.3)
const t1: Mission = {
  ...base, id: 'd11-act11.1', title: 'Task 1 · Receive Alerts and Reports', subtitle: 'CS-ICT251101 · PC 1.1–1.3 · 25 min', minutes: 25, hosts: ['seat-linux', 'seat-win'],
  intro: 'It is 09:00 and your shift at Bayanihan Savings Cooperative has just started. Goal: check the alert queue and two reports, and find what must be handled first.',
  steps: [
    sop(1, 12),
    cat('queue', 'alert_queue.csv', 'Open the alert queue. You should see: 5 alerts with the time received, severity, status and time acknowledged.'),
    { id: 'table', host: 'seat-win', text: 'Optional view: the same queue as a table in PowerShell. You should see: one row per alert. Compare each waiting time with rule S1.1.', try: String.raw`Import-Csv assessment\alert_queue.csv | Format-Table`, match: [/import-csv\b.*assessment\\alert_queue/i] },
    cat('reports', 'incident_reports.txt', 'Read the two reports. You should see: R-1 and R-2, each with its channel and what the person said.'),
  ],
  worksheet: {
    id: 'ws-11.1', title: 'Task 1 · Intake record', intro: 'Use the IDs and times exactly as they appear in your files.',
    fields: [
      { id: 'red', label: '1. Which alert is the red flag? (alert ID)', kind: 'text', placeholder: 'A-?' }, { id: 'host', label: '2. Which computer is affected by it?', kind: 'text' },
      { id: 'late', label: '3. Which alert was acknowledged late? (alert ID)', kind: 'text', placeholder: 'A-?' }, { id: 'min', label: '4. How many minutes did that alert wait? (acknowledged − received)', kind: 'text' },
      { id: 'new', label: '5. How many alerts are still New?', kind: 'text' },
      { id: 'advice', label: '6. What is your first advice to the user of the red flag computer?', kind: 'area', wide: true, placeholder: 'Please …' },
    ],
    tables: [{ id: 'r', title: '7. What do you do with each report?', columns: [{ id: 'n', label: 'Next step', kind: 'select', options: sel(W.intake) }], rows: REPORTS.map((id) => ({ id, label: id })) }],
    fieldsFirst: true,
    grade(v, { facts }) {
      const f = facts.day11.t1, { r, set } = grader(v);
      set('red', (x) => idIs(x, f.red)); set('host', (x) => x.toUpperCase().includes(f.redHost)); set('late', (x) => idIs(x, f.late));
      set('min', (x) => Math.abs(num(x) - f.lateMin) <= 1); set('new', (x) => num(x) === f.waiting);
      set('advice', (x) => /disconnect|unplug|wi-?fi|cable|off(line)? the network|tanggal|alisin/i.test(x) && !/^(?!.*(do not|don'?t|never|huwag|not to)).*(shut ?down|power off|turn off (the|your) (pc|computer|laptop))/i.test(x.replace(/\n/g, ' ')) && noSecret(x));
      for (const id of REPORTS) set(`r.${id}.n`, (x) => x === f.reports[id]);
      return r;
    },
  },
};

// ---------------------------------------------------------------- Task 2 (PC 1.4-1.5)
const PRI = ['', 'P1', 'P2', 'P3', 'P4', 'None'];
const t2: Mission = {
  ...base, id: 'd11-act11.2', title: 'Task 2 · Assess Alerts and Issue a Ticket', subtitle: 'CS-ICT251101 · PC 1.4–1.5 · 30 min', minutes: 30, hosts: ['seat-linux', 'seat-win'],
  intro: 'Three more alerts arrived. Goal: classify each one, set its priority, and issue a ticket only when the SOP requires one.',
  steps: [
    sop(2, 14),
    cat('alerts', 'alert_details.csv', 'Read the alert details. You should see: B-1, B-2 and B-3. Ask for each: did it happen, was it stopped, or was it harmless?'),
    cat('assets', 'asset_inventory.csv', 'Find the tier of each affected computer. You should see: the tier in column 4. Then use the priority table in S2.3.'),
    cat('ticket', 'ticket_template.txt', 'Read the ticket template. You should see: the facts a ticket needs. Write one ticket, for the confirmed alert only.'),
  ],
  worksheet: {
    id: 'ws-11.2', title: 'Task 2 · Assessment table and ticket', intro: 'A false positive has no threat level and no priority: choose None.',
    tables: [{ id: 'a', title: '1. Assessment', columns: [{ id: 'd', label: 'Detection', kind: 'select', options: sel(W.det) }, { id: 't', label: 'Threat', kind: 'select', options: ['', 'High', 'Medium', 'Low', 'None'] }, { id: 'p', label: 'Priority', kind: 'select', options: PRI }, { id: 'k', label: 'Ticket?', kind: 'select', options: YN }], rows: ALERTS2.map((id) => ({ id, label: id })) }],
    fields: [
      { id: 'id', label: '2. Ticket · Alert ID', kind: 'text', placeholder: 'B-?' }, { id: 'host', label: '3. Ticket · Affected computer', kind: 'text' },
      { id: 'pri', label: '4. Ticket · Priority', kind: 'select', options: PRI },
      { id: 'ev', label: '5. Ticket · What happened? Give the facts from the alert (what, how many or how much, which address or file).', kind: 'area', wide: true },
      { id: 'do', label: '6. Ticket · What action is needed now?', kind: 'area', wide: true },
    ],
    grade(v, { facts }) {
      const f = facts.day11.t2, { r, set } = grader(v);
      for (const id of ALERTS2) { const k = f.alerts[id]; set(`a.${id}.d`, (x) => x === k.det); set(`a.${id}.t`, (x) => x === k.threat); set(`a.${id}.p`, (x) => x === k.pri); set(`a.${id}.k`, (x) => x === k.ticket); }
      set('id', (x) => idIs(x, f.id)); set('host', (x) => x.toUpperCase().includes(f.host)); set('pri', (x) => x === f.alerts[f.id].pri);
      set('ev', (x) => f.evidence.every((e) => e.test(x)) && noSecret(x));
      set('do', (x) => /isolat|disconnect|unplug|disable|lock|reset|change|block|stop|contain|escalat|notify|call|investigat|scan/i.test(x) && noSecret(x));
      return r;
    },
  },
};

// ---------------------------------------------------------------- Task 3 (PC 2.1-2.3)
const t3: Mission = {
  ...base, id: 'd11-act11.3', title: 'Task 3 · Check the Security Solution', subtitle: 'CS-ICT251101 · PC 2.1–2.3 · 25 min', minutes: 25, hosts: ['seat-win', 'seat-linux'],
  intro: 'Before you trust the antivirus, check it. Goal: for four computers, find out if it is installed, operational and allowed to clean, and report the gaps.',
  steps: [
    sop(3, 11),
    { id: 'cov', host: 'seat-win', text: 'Is it installed? You should see: Installed or Not installed for each of the 4 computers.', try: String.raw`Import-Csv assessment\coverage.csv | Format-Table`, match: [/import-csv\b.*assessment\\coverage/i, /get-content\b.*assessment\\coverage/i] },
    { id: 'health', host: 'seat-win', text: 'Is it operational? You should see: service, real-time, last check-in and signature date. Compare every column with S3.2.', try: String.raw`Import-Csv assessment\health.csv | Format-Table`, match: [/import-csv\b.*assessment\\health/i, /get-content\b.*assessment\\health/i] },
    { id: 'policy', host: 'seat-win', text: 'Can its policy clean? You should see: the action number and any excluded folder. Compare them with S3.3.', try: String.raw`Import-Csv assessment\policy.csv | Format-List`, match: [/import-csv\b.*assessment\\policy/i, /get-content\b.*assessment\\policy/i] },
  ],
  worksheet: {
    id: 'ws-11.3', title: 'Task 3 · Status check', intro: 'If the antivirus is not installed, choose Not applicable for the next two columns (S3.4).',
    tables: [{ id: 's', columns: [{ id: 'i', label: 'Installed?', kind: 'select', options: YN }, { id: 'o', label: 'Operational?', kind: 'select', options: YNA }, { id: 'c', label: 'Policy can clean?', kind: 'select', options: YNA }, { id: 'r', label: 'Report it?', kind: 'select', options: YN }], rows: PCS.map((id) => ({ id, label: id })) }],
    fields: [{ id: 'why', label: 'For the Shift Lead: name each computer you report and the exact reason (the value that failed).', kind: 'area', wide: true }],
    grade(v, { facts }) {
      const f = facts.day11.t3, { r, set } = grader(v);
      for (const h of PCS) { set(`s.${h}.i`, (x) => x === f[h].inst); set(`s.${h}.o`, (x) => x === f[h].op); set(`s.${h}.c`, (x) => x === f[h].clean); set(`s.${h}.r`, (x) => x === f[h].report); }
      set('why', (x) => PCS.every((h) => x.toUpperCase().includes(h) === (f[h].report === 'Yes')));
      return r;
    },
  },
};

// ---------------------------------------------------------------- Task 4 (PC 3.1-3.4)
const t4: Mission = {
  ...base, id: 'd11-act11.4', title: 'Task 4 · Check and Verify by Hand', subtitle: 'CS-ICT251101 · PC 3.1–3.4 · 40 min', minutes: 40, hosts: ['seat-linux', 'seat-win'],
  intro: 'A console can be wrong. Goal: verify three detections by hash, check if each action really worked, then update and scan your own infected workstation.',
  steps: [
    sop(4, 10),
    { id: 'hash', host: 'seat-linux', text: 'Compute the hash of the three files. You should see: one long SHA-256 value per sample. The files are harmless text.', try: 'sha256sum ~/assessment/samples/*', match: [/^sha256sum\b.*assessment\/samples/] },
    cat('console', 'detections.csv', 'Read the hashes the console reported. You should see: one hash per sample. Compare the first and last 6 characters with yours.'),
    cat('intel', 'threat_intel.txt', 'Look up the known malicious hashes. You should see: a list with the malware names.'),
    cat('good', 'known_good.txt', 'Look up the known good hashes. You should see: files published by vendors.'),
    cat('actions', 'actions.csv', 'Did the action work? You should see: the event ID and if the file is still present. Use rule S4.3.'),
    { id: 'update', host: 'seat-win', text: 'Your own workstation is infected. Update the signatures first. You should see: a [lab] line with the new version.', try: 'Update-MpSignature', match: [/update-mpsignature/i] },
    { id: 'scan', host: 'seat-win', text: 'Run a full scan. You should see: a [lab] line that the scan finished.', try: 'Start-MpScan -ScanType FullScan', match: [/start-mpscan\b.*fullscan/i] },
    { id: 'found', host: 'seat-win', text: 'What did this scan find? You should see: the newest detection only, with its file path (Resources) and ActionSuccess True or False.', try: 'Get-MpThreatDetection | Sort-Object InitialDetectionTime -Descending | Select-Object -First 1 | Format-List InitialDetectionTime, Resources, ActionSuccess', match: [/get-mpthreat(detection)?\b/i] },
    { id: 'version', host: 'seat-win', text: 'Confirm the update. You should see: the signature version after the update.', try: 'Get-MpComputerStatus | Format-List AntivirusSignatureVersion', match: [/get-mpcomputerstatus/i] },
  ],
  worksheet: {
    id: 'ws-11.4', title: 'Task 4 · Verification record', intro: 'Check the hash first. If it is different from the console, the verdict is Hash mismatch and you stop there (S4.1).',
    tables: [{ id: 's', title: '1. Samples', columns: [{ id: 'v', label: 'Verdict', kind: 'select', options: sel(W.hash) }, { id: 'a', label: 'Action check', kind: 'select', options: sel(W.act) }], rows: SAMPLES.map((id) => ({ id, label: id })) }],
    fields: [
      { id: 'ver', label: '2. My workstation · Signature version after the update', kind: 'text' },
      { id: 'type', label: '3. My workstation · Scan type required for an infected computer', kind: 'select', options: ['', 'Quick scan', 'Full scan'] },
      { id: 'file', label: '4. My workstation · Name of the infected file', kind: 'text' },
      { id: 'res', label: '5. My workstation · Did the action succeed?', kind: 'select', options: YN },
    ],
    grade(v, { facts }) {
      const f = facts.day11.t4, d = facts.day8, { r, set } = grader(v);
      for (const id of SAMPLES) { set(`s.${id}.v`, (x) => x === f.hash[id]); set(`s.${id}.a`, (x) => x === f.act[id]); }
      set('ver', (x) => x.includes(d.sigAfter)); set('type', (x) => x === 'Full scan');
      set('file', (x) => x.toLowerCase().includes(d.path.split('\\').pop()!.toLowerCase())); set('res', (x) => x === (d.fails ? 'No' : 'Yes'));
      return r;
    },
  },
};

// ---------------------------------------------------------------- Task 5 (PC 4.1-4.2)
const t5: Mission = {
  ...base, id: 'd11-act11.5', title: 'Task 5 · Follow Up the Cases', subtitle: 'CS-ICT251101 · PC 4.1–4.2 · 25 min', minutes: 25, hosts: ['seat-linux', 'seat-win'],
  intro: 'A case ends only when the stakeholder confirms the result. Goal: decide the next step of three cases, write one clear message, and find the failed actions in the scan log.',
  steps: [
    sop(5, 10),
    cat('cases', 'cases.csv', 'Read the three cases. You should see: the computer, what was found and what was done.'),
    cat('replies', 'replies.txt', 'Read what the stakeholders said. You should see: a reply or a list of unanswered calls for each case.'),
    cat('log', 'scan_log.csv', 'Read the scan log. You should see: 6 lines. Compare each event_id with rule S5.3.'),
    { id: 'only', host: 'seat-linux', text: 'Show only the failed actions. You should see: fewer lines than before.', try: 'grep -E ",(1118|1119|1002|1005|2001)," ~/assessment/scan_log.csv', match: [/^grep\b.*assessment\/scan_log/] },
  ],
  worksheet: {
    id: 'ws-11.5', title: 'Task 5 · Follow-up record',
    tables: [{ id: 'c', title: '1. Next step of each case', columns: [{ id: 'n', label: 'Next step', kind: 'select', options: sel(W.next) }], rows: CASES.map((id) => ({ id, label: id })) }],
    fields: [
      { id: 'who', label: '2. Who is the stakeholder of the case you can close?', kind: 'text' },
      { id: 'msg', label: '3. Write your message to that person in plain words: what was found, what was done, what to do now.', kind: 'area', wide: true },
      { id: 'n', label: '4. How many failed actions are in the scan log?', kind: 'text' }, { id: 'ev', label: '5. List their event IDs', kind: 'text' },
    ],
    grade(v, { facts }) {
      const f = facts.day11.t5, { r, set } = grader(v);
      for (const id of CASES) set(`c.${id}.n`, (x) => x === f.next[id]);
      set('who', (x) => f.msg.who.toLowerCase().split(' ').some((p) => x.toLowerCase().includes(p)));
      set('msg', (x) => /trojan|virus|malware|harmful|infected|payslip|movie|invoice/i.test(x) && /quarantin|remov|isolat|clean|delet|block/i.test(x) && /please|restart|tell|call|report|contact|avoid|do not|don'?t|paki|huwag/i.test(x) && noSecret(x));
      set('n', (x) => num(x) === f.events.length);
      set('ev', (x) => { const got = new Set((x.match(/\d{4}/g) ?? []).map(Number)), want = new Set(f.events); return got.size === want.size && [...want].every((e) => got.has(e)); });
      return r;
    },
  },
};

// ---------------------------------------------------------------- Task 6 (PC 4.3)
const ROW6 = ['1', '2', '3'];
const t6: Mission = {
  ...base, id: 'd11-act11.6', title: 'Task 6 · Escalate the Failed Actions', subtitle: 'CS-ICT251101 · PC 4.3 · 25 min', minutes: 25, hosts: ['seat-linux', 'seat-win'],
  intro: 'Use the failed actions you found in Task 5. Goal: send each one to the right authority, and write a complete record for the most urgent one.',
  steps: [
    sop(6, 12),
    { id: 'fails', host: 'seat-linux', text: 'Show the failed actions again. You should see: 3 lines, in order of time.', try: 'grep -E ",(1118|1119|1002|1005|2001)," ~/assessment/scan_log.csv', match: [/^grep\b.*assessment\/scan_log/] },
    cat('tier', 'asset_inventory.csv', 'Find the tier of each failed computer. You should see: the tier in column 4. Then check E1, E2, E3 and E4 in order.'),
    cat('call', 'call_log.txt', 'Read your call log. You should see: which computer you called about first, and when.'),
    cat('tpl', 'escalation_template.txt', 'Read the escalation template. You should see: the facts the authority needs to decide.'),
  ],
  worksheet: {
    id: 'ws-11.6', title: 'Task 6 · Escalation record', intro: 'Row 1 is the earliest failed action in your scan log.',
    tables: [{ id: 'e', title: '1. Escalation of each failed action', columns: [{ id: 'h', label: 'Computer' }, { id: 'r', label: 'Rule', kind: 'select', options: ['', 'E1', 'E2', 'E3', 'E4'] }, { id: 'a', label: 'Escalate to', kind: 'select', options: sel(W.auth) }], rows: ROW6.map((id) => ({ id, label: `Failure ${id}` })) }],
    fields: [
      { id: 'host', label: '2. Record · Most urgent computer (the one in your call log)', kind: 'text' }, { id: 'to', label: '3. Record · Escalated to', kind: 'select', options: sel(W.auth) },
      { id: 'imp', label: '4. Record · What failed, and what is still at risk?', kind: 'area', wide: true }, { id: 'need', label: '5. Record · What do you need from them?', kind: 'area', wide: true },
      { id: 'min', label: '6. Record · Response time (minutes)', kind: 'text' }, { id: 'fu', label: '7. Record · Follow up at (hh:mm)', kind: 'text', placeholder: '09:00' },
    ],
    grade(v, { facts }) {
      const f = facts.day11.t6, { r, set } = grader(v);
      f.rows.forEach((k, i) => { const p = `e.${ROW6[i]}`; set(`${p}.h`, (x) => x.toUpperCase().includes(k.host)); set(`${p}.r`, (x) => x === k.rule); set(`${p}.a`, (x) => x === W.auth[k.rule]); });
      set('host', (x) => x.toUpperCase().includes(f.top.host)); set('to', (x) => x === W.auth[f.top.rule]);
      set('imp', (x) => f.top.what.test(x) && noSecret(x)); set('need', (x) => /approv|decision|decide|isolat|disconnect|restore|backup|remov|update|fix|help|access|clean|scan|authori/i.test(x) && noSecret(x));
      set('min', (x) => num(x) === f.top.minutes); set('fu', (x) => { const m = x.match(/(\d{1,2}):(\d{2})/); return !!m && `${m[1].padStart(2, '0')}:${m[2]}` === f.top.follow; });
      return r;
    },
  },
};

// ---------------------------------------------------------------- Task 7 (PC 5.1-5.4)
const ip = (v: string, want: string) => { const all = v.match(/\d+\.\d+\.\d+\.\d+/g) ?? []; return all.length === 1 && all[0] === want; };
const one = (v: string, want: string) => { const all = v.toUpperCase().match(/[A-Z]+(?:-[A-Z]+)?-\d+/g) ?? []; return all.length === 1 && all[0] === want; };
const t7: Mission = {
  id: 'd11-act11.7', day: 11, kind: 'activity', assess: true, title: 'Task 7 · Report the Threat Activity', subtitle: 'CS-ICT251101 · PC 5.1–5.4 · 40 min', minutes: 40, hosts: ['seat-linux', 'seat-win'],
  intro: 'Still on the same shift, the Shift Lead hands you a new case: something got in early this morning. Goal: find how it got in, where it spread and what went out, then report it to the right owners.',
  steps: [
    { id: 'sop', host: 'seat-linux', text: 'Read section S7 of the SOP. You should see: who to notify, and the meaning of spread, ingress and egress.', try: 'grep -A19 "^S7 " ~/assessment/soc_sop.txt', match: [/^(grep|cat|less|head)\b.*assessment\/soc_sop/] },
    cat('threats', 'threats.csv', 'Open the list of threats. You should see: T-1 to T-4 with severity and status. Check both columns with rule S7.1.'),
    cat('owners', 'asset_inventory.csv', 'Find the owner of each computer you must report. You should see: the owner under "stakeholder" (column 5).'),
    cat('timeline', 'timeline.csv', 'Read the timeline from top to bottom. You should see: how the threat got in, what it added, and each logon to another computer. Use S7.2 and S7.5.'),
    cat('traffic', 'traffic_log.csv', 'Read the traffic log. You should see: from, to, MB and action. "From" is the side that sent the data.'),
    cat('approved', 'approved_addresses.txt', 'Check which outside addresses are normal. You should see: 2 approved addresses. Do not report them.'),
  ],
  worksheet: {
    id: 'ws-11.7', title: 'Task 7 · Threat activity report', intro: 'Use the names and addresses exactly as they appear in your files.',
    tables: [{ id: 'n', title: '1. Who do you notify about each threat?', columns: [{ id: 'who', label: 'Notify', kind: 'select', options: ['', W11.noone, ...[...new Set(Object.values(OWNER))].sort()] }], rows: THREATS.map((id) => ({ id, label: id })) }],
    fields: [
      { id: 'entry', label: '2. Exploitation · How did the threat get in?', kind: 'select', options: sel(W11.entry) },
      { id: 'inst', label: '3. Installation · What did it add so that it starts again?', kind: 'select', options: sel(W11.inst) },
      { id: 'first', label: '4. Spread · First infected computer', kind: 'text' }, { id: 'last', label: '5. Spread · Last computer it reached', kind: 'text' },
      { id: 'count', label: '6. Spread · How many computers are affected in total?', kind: 'text' },
      { id: 'move', label: '7. Lateral movement · How did it move between computers?', kind: 'select', options: sel(W11.move) },
      { id: 'in', label: '8. Ingress · Outside address the harmful file came from', kind: 'text' }, { id: 'out', label: '9. Egress · Outside address that received the data', kind: 'text' },
      { id: 'mb', label: '10. Egress · Total MB that really went out', kind: 'text' },
      { id: 'rep', label: '11. Write your report to the owner of the last computer, in plain words: what happened, which computers, what went out, what to do now.', kind: 'area', wide: true },
    ],
    grade(v, { facts }) {
      const f = facts.day11.t7, r: Record<string, { ok: boolean }> = {};
      const set = (k: string, test: (x: string) => boolean) => { const x = (v[k] ?? '').trim(); if (x) r[k] = { ok: test(x) }; };
      for (const id of THREATS) set(`n.${id}.who`, (x) => x === f.notify[id]);
      set('entry', (x) => x === f.entry); set('inst', (x) => x === f.inst); set('move', (x) => x === f.move);
      set('first', (x) => one(x, f.first)); set('last', (x) => one(x, f.last)); set('count', (x) => num(x) === f.count);
      set('in', (x) => ip(x, f.ingress)); set('out', (x) => ip(x, f.egress)); set('mb', (x) => num(x) === f.mb);
      set('rep', (x) => f.affected.every((h) => x.toUpperCase().includes(h)) && (x.replace(/,/g, '').includes(String(f.mb)) || x.includes(f.egress)) && /disconnect|unplug|isolat|do not|don'?t|please|huwag|paki/i.test(x) && noSecret(x));
      return r;
    },
  },
};

export const DAY11: ScenarioPack = { day: 11, title: 'Day 11–15 · Institutional Assessment', missions: [t1, t2, t3, t4, t5, t6, t7] };
