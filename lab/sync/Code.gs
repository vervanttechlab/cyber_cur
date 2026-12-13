/**
 * CTM VIRTUAL LAB — PROGRESS SYNC (Google Apps Script web app)
 * -------------------------------------------------------------
 * Trainees sign in to the CTM Virtual Lab with their email (a 6-digit code is emailed to them).
 * Their lab progress is saved here and restored on any computer. The trainer sees everyone's
 * progress live in the "Progress" tab of the Google Sheet.
 *
 * SETUP (details in lab/sync/README_Sync_Setup.txt)
 *   1. Create a Google Sheet > Extensions > Apps Script. Paste this file as Code.gs.
 *   2. Run  setup  once (approve permissions). It creates the tabs.
 *   3. Deploy > New deployment > Web app > Execute as: Me > Who has access: Anyone.
 *   4. Put the /exec URL in lab/sync.config.json and rebuild the lab.
 *
 * API: POST a JSON body (Content-Type text/plain) with { action, ... }:
 *   info · requestCode {email,name} · verify {email,code,name} · load {token} · save {token,state,summary} · status {token}
 *   report {token}  (trainer accounts only: the Class report in the lab)
 *   status {token,mission} also records who is online and returns the online list, chat versions and the team's shared answers
 *   Team room (the "👥 Team" panel: members, team chat, shared answers, pinned trainer announcements):
 *   room {token,team?,ver?} (polled every 2 s while open; { same: true } + members when nothing changed) · typing {token,team?,stop?}
 *   chatSend {token,channel,text} · chatHide {token,id} (trainer)
 *   share {token,day,act,ws,on} (share my answers of one activity with my team) · shared {token,id,copy?,fields?} (a teammate's
 *   shared answers; copy = the trainee copies them into their worksheet, recorded in the Copies tab and flagged on the board)
 *   teamSet {token,changes:[{email,team}]} (trainer: rearrange the teams; writes Roster column E)
 *   submit {token,day,act,title,score,max,payload} (a trainee turns in an activity; every attempt is kept) · mine {token}
 *   board {token} · submission {token,email,act,attempt?} · grade {token,email,act,verdict,feedback,attempt?} ·
 *   gradeDay {token,email,day,acts:[{act,title}]} (every activity of a day marked C at once) · redo {token,email,act,note,cancel?}
 *   submitFor {token,email,day,at,note,verified,competent,items:[{act,title,score,max,payload}]} (Manual submission · Verified)
 *   (trainer accounts: the Trainer board in the lab)
 *   trainee {token,email} (one trainee's live work and activity log) · classLog {token,day?} (everyone's dated activity log, for the export)
 * The seat comes from the Roster tab (or is assigned automatically); a seat sent by the client is ignored.
 */

const APP = {
  TITLE: 'CTM Virtual Lab',
  OTP_MINUTES: 10, OTP_MAX_TRIES: 5, OTP_MAX_SENDS: 3,
  TOKEN_DAYS: 60,              // a signed-in device stays signed in this long
  CHUNK: 45000,                // characters per cell when storing the saved lab state
  MAX_STATE: 900000,           // reject absurdly large states
  SEATS: 40,                   // seat numbers 1..SEATS (each seat has its own lab hosts)
};
const SHEETS = { SETTINGS: 'Settings', ROSTER: 'Roster', PROGRESS: 'Progress', STATE: 'State', SESSIONS: 'Sessions', LOG: 'Sync Log', CHAT: 'Chat',
  SUBS: 'Submissions', REDO: 'Redo', SHARES: 'Shares', COPIES: 'Copies' };
// Submissions: one row per attempt. Columns 1-14 are light (read for lists); the work itself (JSON) is split over columns 15+.
const SUBS_HEAD = ['Time', 'Email', 'Name', 'Seat', 'Day', 'Activity ID', 'Activity', 'Attempt', 'Auto Score', 'Auto Max',
  'Verdict (C / NYC)', 'Trainer Feedback', 'Graded At', 'Late (YES) / MANUAL (manual submission, verified by the trainer) / TEAM (submitted by this teammate, attempt)', 'Submitted work (JSON, split across cells)'];
const SUBS_LIGHT = 14;
const REDO_HEAD = ['Time', 'Email', 'Day', 'Activity ID', 'Trainer Note', 'Status (OPEN / DONE / CANCELLED)', 'Done At'];
const MAX_PAYLOAD = 600000;
// Who is online and team chat. Teams come from the Roster tab, column E (Team).
const ONLINE_MS = 150000;      // seen in the last 2.5 minutes = online (the lab checks in every minute)
const CHAT = { MAX_LEN: 500, KEEP: 100, MIN_GAP_MS: 1500, ANNOUNCE: 'Announcements' };
const ROSTER_HEAD = ['Email', 'Full Name', 'Seat', 'Allowed (YES/NO)', 'Team'];
const CHAT_HEAD = ['Time', 'Channel', 'Email', 'Name', 'Message', 'ID', 'Hidden (YES = hidden by the trainer)'];
// Team room: typing shows for 5 s; the newest 3 announcements are pinned in every team room.
const ROOM = { TYPING_MS: 5000, PINNED: 3, TEAM_LEN: 40 };
// Answer sharing: one row per trainee and activity (the latest ON/OFF); the answers themselves are read from the owner's saved state.
const SHARE_HEAD = ['ID', 'Time', 'Email', 'Name', 'Seat', 'Day', 'Activity ID', 'Worksheet ID', 'Status (ON / OFF)'];
const COPY_HEAD = ['Time', 'Email', 'Name', 'Team', 'Day', 'Activity ID', 'Copied From (email)', 'Copied From (name)', 'Answers Copied'];
// Days 5–15 are appended after the original columns, so existing columns never move.
const LATER_DAYS = [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15];
const PROGRESS_HEAD = ['Email', 'Full Name', 'Seat', 'Last Sync', 'Highest Day Unlocked', 'Day 2 Activities', 'Day 2 Checked Score',
  'Day 3 Activities', 'Day 3 Checked Score', 'Day 4 Activities', 'Day 4 Checked Score', 'Practice Missions Done', 'Commands Run', 'Current Mission']
  .concat([].concat.apply([], LATER_DAYS.map(function (d) { return ['Day ' + d + ' Activities', 'Day ' + d + ' Checked Score']; })));
const SETTINGS_SPEC = [
  ['Lab Status', 'OPEN', 'OPEN = trainees can sign in and sync. CLOSED = sign-in is refused (saved progress is kept).'],
  ['Open Days', '', 'Days whose Activities trainees can do today, e.g. 2 or 2,3 or ALL. Empty = Activities closed (Practice and Workspace stay open). Trainer Emails always see everything.'],
  ['Require Roster', 'NO', 'YES = only emails listed in the Roster tab (Allowed = YES) can sign in.'],
  ['Trainer Emails', '', 'Comma-separated. These accounts see every day unlocked (for testing and demonstrations).'],
  ['Assessment Active', '', 'YES = trainees can open the Post-Test (Day 10) and the Institutional Assessment (Day 11-15). NO = locked. Empty = the default of the batch. Use the Activate button on the Trainer board.'],
  ['Assessment Team Project', '', 'YES = Day 11-15 is a team project: one member submits a task for the whole team and the verdict goes to every member. NO or empty = individual. Use the Team project button on the Trainer board.'],
  ['Answer Sharing', '', 'Days on which team members may share activity answers and copy them from each other, e.g. 2,3 or ALL. Empty = sharing off. Every copy is listed in the Copies tab and flagged on the Trainer board.'],
  ['Post-Test Sheet URL', '', 'Paste the link of this batch\'s Post-Test Sheet. The lab then shows each trainee: opens soon, open, in progress or submitted (never the score). Empty = the lab cannot tell.'],
];

// ------------------------------------------------------------------ web entry points
function doGet() {
  return json_({ ok: true, app: APP.TITLE, message: 'CTM Virtual Lab progress sync is running.' });
}

function doPost(e) {
  let req;
  try { req = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) { return json_({ ok: false, error: 'Bad request.' }); }
  // room and typing only read and write the cache, so they do not wait for the lock: the team room stays quick for a full class
  const lock = req.action === 'room' || req.action === 'typing' ? null : LockService.getScriptLock();
  try {
    // Inside the try: an uncaught error makes Google answer with an HTML page that has no CORS header, which the
    // browser reports as "blocked by CORS policy" instead of a message the trainee can read.
    if (lock && !lock.tryLock(25000)) return json_({ ok: false, busy: true, error: 'The lab server is busy. Please try again in a few seconds.' });
    const ss = ss_();
    const handlers = { info: info_, requestCode: requestCode_, verify: verify_, load: load_, save: save_, status: status_, report: report_,
      room: room_, typing: typing_, chatSend: chatSend_, chatHide: chatHide_, share: share_, shared: shared_, teamSet: teamSet_,
      submit: submit_, mine: mine_, board: board_, submission: submission_, grade: grade_, gradeDay: gradeDay_, submitFor: submitFor_, redo: redo_,
      trainee: trainee_, classLog: classLog_, assessSet: assessSet_, examRetake: examRetake_, teamProject: teamProject_ };
    const h = handlers[req.action];
    if (!h) throw new Error('Unknown action.');
    return json_(Object.assign({ ok: true }, h(ss, req)));
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    if (lock) { try { lock.releaseLock(); } catch (e) { /* not held */ } }
  }
}

// ------------------------------------------------------------------ actions
function info_(ss) {
  const s = getSettings_(ss);
  return { open: s.open, requireRoster: s.requireRoster, openDays: s.openDays, assess: s.assess };
}

/**
 * Day 10 Post-Test, read from the batch's Post-Test Sheet (Settings > Post-Test Sheet URL). null = no link yet.
 * A trainee gets only their own state: CLOSED, OPEN, PROGRESS or SUBMITTED (with the time). Never a score.
 * The trainer gets OPEN or CLOSED and the counts, or the reason the Sheet cannot be read.
 */
function exam_(s, who) {
  if (!s.examUrl) return null;
  const x = examData_(s.examUrl);
  if (x.error) return who.trainer ? { state: 'ERROR', error: x.error } : null;
  const running = function (e) { return !x.done[e] && x.started[e] > Date.now() - x.limit; };
  const now = x.open ? 'OPEN' : 'CLOSED';
  if (who.trainer) return { state: now, submitted: Object.keys(x.done).length, progress: Object.keys(x.started).filter(running).length };
  if (x.done[who.email]) return { state: 'SUBMITTED', at: x.done[who.email] };
  return { state: running(who.email) ? 'PROGRESS' : now };
}

const RETAKE = 'Retake allowed', PAST = 'Previous Attempts';
/** Opens the batch's Post-Test Sheet: { px, rows(tab, columns) }. Throws a message the trainer can act on. */
function examSheet_(url) {
  const id = (String(url).match(/\/d\/([\w-]{20,})/) || [])[1];
  if (!id) throw new Error('The Post-Test Sheet URL in Settings is not a Google Sheet link.');
  const px = SpreadsheetApp.openById(id);
  const rows = function (name, cols) {
    const sh = px.getSheetByName(name);
    if (!sh) throw new Error('The Post-Test Sheet URL in Settings opens a Sheet that has no "' + name + '" tab. Paste the link of the Post-Test Sheet.');
    return sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, cols || sh.getLastColumn()).getValues() : [];
  };
  return { px: px, rows: rows };
}

/** Trainer's Class report: adds each trainee's Post-Test result (p.exam) and returns the state of the exam. */
function examReport_(s, person) {
  if (!s.examUrl) return null;
  try {
    const x = examSheet_(s.examUrl), d = examData_(s.examUrl);
    if (d.error) throw new Error(d.error);
    const ms = function (v) { return new Date(v).getTime() || 0; };
    const res = x.rows('Results by Area'), head = x.px.getSheetByName('Results by Area').getRange(1, 1, 1, x.px.getSheetByName('Results by Area').getLastColumn()).getValues()[0].map(String);
    const col = function (r, name) { const i = head.indexOf(name); return i < 0 ? '' : r[i]; };
    const at = function (email, name) { const p = person(email); if (p && !p.name) p.name = String(name || ''); if (p && !p.exam) p.exam = { state: 'NONE', at: 0, score: 0, pct: 0, result: '', flag: '', status: '', past: [] }; return p && p.exam; };
    if (x.px.getSheetByName(PAST)) x.rows(PAST).forEach(function (r) { const e = at(r[1], col(r, 'Full Name')); if (e) e.past.push({ at: ms(r[0]), score: Number(col(r, 'Total Score')) || 0 }); });
    res.forEach(function (r) {
      const e = at(r[1], col(r, 'Full Name')); if (!e) return;
      Object.assign(e, { state: 'SUBMITTED', at: ms(r[0]), score: Number(col(r, 'Total Score')) || 0, pct: Number(col(r, 'Total %')) || 0, result: String(col(r, 'Result')), flag: String(col(r, 'Integrity Flag')), status: String(col(r, 'Submission Status')) });
    });
    Object.keys(d.started).forEach(function (m) { if (!d.done[m] && d.started[m] > Date.now() - d.limit) { const e = at(m); if (e && e.state !== 'SUBMITTED') { e.state = 'PROGRESS'; e.at = d.started[m]; } } });
    return { state: d.open ? 'OPEN' : 'CLOSED' };
  } catch (err) { return { state: 'ERROR', error: String(err && err.message ? err.message : err) }; }
}

/**
 * Trainer only: lets one trainee take the Post-Test again. The result row moves to the "Previous Attempts" tab of the
 * Post-Test Sheet (nothing is deleted), so the exam server no longer sees a finished attempt for that email.
 */
function examRetake_(ss, req) {
  const who = trainerOnly_(ss, req), s = getSettings_(ss), email = String(req.email || '').trim().toLowerCase();
  if (!s.examUrl) throw new Error('Paste the Post-Test Sheet link in Settings > Post-Test Sheet URL first.');
  const x = examSheet_(s.examUrl), sh = x.px.getSheetByName('Results by Area'), all = x.rows('Results by Area');
  const hits = all.map(function (r, i) { return String(r[1]).trim().toLowerCase() === email ? i : -1; }).filter(function (i) { return i >= 0; });
  if (!email || !hits.length) throw new Error('This trainee has no submitted Post-Test. Refresh the report.');
  let past = x.px.getSheetByName(PAST);
  if (!past) { past = x.px.insertSheet(PAST); past.appendRow(sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0]); }
  hits.forEach(function (i) { past.appendRow(all[i].map(function (v) { return typeof v === 'string' && /^[=+@-]/.test(v) ? "'" + v : v; })); }); // text stays text
  hits.reverse().forEach(function (i) { sh.deleteRow(i + 2); });
  x.px.getSheetByName('Attempt Log').appendRow([new Date(), email, String(all[hits[0]][2] || ''), RETAKE, 'Allowed from the CTM Virtual Lab by ' + who.email]);
  CacheService.getScriptCache().remove('EXAM_' + s.examUrl.slice(-200));
  log_(ss, who.email, 'Post-Test', 'Retake allowed: ' + email);
  return { email: email };
}

/** The whole class at once, kept for 20 seconds, so 40 labs asking every minute open the Post-Test Sheet only a few times. */
function examData_(url) {
  const cache = CacheService.getScriptCache(), key = 'EXAM_' + url.slice(-200), hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  let out;
  try {
    const rows = examSheet_(url).rows;
    const mail = function (v) { return String(v).trim().toLowerCase(); }, ms = function (v) { return new Date(v).getTime() || 1; };
    out = { open: false, limit: 0, done: {}, started: {} };
    rows('Results by Area', 2).forEach(function (r) { if (r[1]) out.done[mail(r[1])] = ms(r[0]); });
    const set = {};
    rows('Settings', 2).forEach(function (r) { set[String(r[0]).trim()] = r[1]; });
    out.open = String(set['Exam Status'] || '').trim().toUpperCase() === 'OPEN';
    // an exam that was never submitted is recorded by the Post-Test server a few minutes after its time ends
    out.limit = ((Number(set['Duration (minutes)']) || 75) + (Number(set['Grace period (minutes)']) || 0) + 10) * 60000;
    rows('Attempt Log', 4).forEach(function (r) { if (r[3] === 'Started') out.started[mail(r[1])] = ms(r[0]); else if (r[3] === RETAKE) delete out.started[mail(r[1])]; });
  } catch (err) { out = { error: String(err && err.message ? err.message : err) }; }
  try { cache.put(key, JSON.stringify(out), 20); } catch (e) { /* too large to keep: read it again next time */ }
  return out;
}

/** The lab asks this every minute: which days' Activities are open right now. */
function status_(ss, req) {
  const who = auth_(ss, req.token);
  const me = touch_(ss, who, req.mission);
  const s = getSettings_(ss);
  return { trainer: who.trainer, openDays: s.openDays, assess: s.assess, exam: exam_(s, who), teamProject: s.teamProject, shareDays: s.shareDays, team: me.team, online: online_(me), chat: chatVersions_(ss, me), subs: mySubs_(ss, who.email),
    shares: me.trainer ? [] : teamShares_(ss, me.team, who.email, s.shareDays) };
}

function requestCode_(ss, req) {
  const c = check_(ss, req);
  const cache = CacheService.getScriptCache();
  const sentKey = 'OTPN_' + c.email;
  const sent = Number(cache.get(sentKey) || 0);
  if (sent >= APP.OTP_MAX_SENDS) throw new Error('Too many codes requested. Please wait 10 minutes or ask your trainer.');
  const code = String(Math.floor(100000 + Math.random() * 900000));
  cache.put('OTP_' + c.email, JSON.stringify({ code: code, tries: 0 }), APP.OTP_MINUTES * 60);
  cache.put(sentKey, String(sent + 1), 600);
  MailApp.sendEmail({
    to: c.email,
    subject: 'Your CTM Virtual Lab code: ' + code,
    name: APP.TITLE,
    body: 'Hello ' + c.name + ',\n\nYour sign-in code for the CTM Virtual Lab is:\n\n    ' + code + '\n\n' +
      'It is valid for ' + APP.OTP_MINUTES + ' minutes. Do not share this code with anyone.\nIf you did not request it, ignore this email.',
    htmlBody: '<div style="font-family:Arial,sans-serif;color:#262626"><p>Hello ' + esc_(c.name) + ',</p><p>Your sign-in code for the <b>CTM Virtual Lab</b> is:</p>' +
      '<p style="font-size:32px;font-weight:bold;letter-spacing:6px;color:#1F3864">' + code + '</p>' +
      '<p>It is valid for ' + APP.OTP_MINUTES + ' minutes. <b>Do not share this code with anyone.</b></p></div>',
  });
  log_(ss, c.email, 'Code sent', 'Email ' + (sent + 1) + ' of ' + APP.OTP_MAX_SENDS);
  return { masked: maskEmail_(c.email) };
}

function verify_(ss, req) {
  const c = check_(ss, req);
  const cache = CacheService.getScriptCache();
  const key = 'OTP_' + c.email;
  const raw = cache.get(key);
  if (!raw) throw new Error('Your code has expired or was not requested. Click "Send code" again.');
  const otp = JSON.parse(raw);
  if (String(req.code || '').replace(/\D/g, '') !== otp.code) {
    otp.tries++;
    if (otp.tries >= APP.OTP_MAX_TRIES) { cache.remove(key); throw new Error('Too many incorrect codes. Request a new code.'); }
    cache.put(key, JSON.stringify(otp), APP.OTP_MINUTES * 60);
    throw new Error('Incorrect code. ' + (APP.OTP_MAX_TRIES - otp.tries) + ' attempt(s) left.');
  }
  cache.remove(key);
  const token = Utilities.getUuid();
  sheet_(ss, SHEETS.SESSIONS).appendRow([token, c.email, new Date(), new Date(Date.now() + APP.TOKEN_DAYS * 86400000)]);
  upsertProgress_(ss, c.email, { name: c.name, seat: c.seat });
  touch_(ss, { email: c.email, trainer: c.trainer }, '', { name: c.name, seat: c.seat });
  log_(ss, c.email, 'Signed in', 'Seat ' + c.seat + (c.trainer ? ' (trainer)' : ''));
  const saved = readState_(ss, c.email);
  return { token: token, email: c.email, name: c.name, seat: c.seat, trainer: c.trainer, state: saved.state, updated: saved.updated, openDays: getSettings_(ss).openDays, assess: getSettings_(ss).assess, exam: exam_(getSettings_(ss), c), teamProject: getSettings_(ss).teamProject };
}

function load_(ss, req) {
  const who = auth_(ss, req.token);
  const saved = readState_(ss, who.email);
  return { email: who.email, trainer: who.trainer, state: saved.state, updated: saved.updated, openDays: getSettings_(ss).openDays, assess: getSettings_(ss).assess, exam: exam_(getSettings_(ss), who), teamProject: getSettings_(ss).teamProject };
}

function save_(ss, req) {
  const who = auth_(ss, req.token);
  const text = JSON.stringify(req.state || {});
  if (text.length > APP.MAX_STATE) throw new Error('Saved lab state is too large.');
  const updated = Number((req.state && req.state.updatedAt) || Date.now());
  const prev = readState_(ss, who.email);
  if (prev.updated && prev.updated > updated) return { updated: prev.updated, stale: true }; // a newer copy is already saved
  writeState_(ss, who.email, text, updated);
  const sm = req.summary || {};
  upsertProgress_(ss, who.email, { summary: sm });
  touch_(ss, who, sm.mission);
  return { updated: updated };
}

/**
 * Trainer only: who has signed in, and what each trainee has started (videos, practice, activities).
 * Returns the raw progress of every trainee; the lab turns it into the Class report (src/ui/report.ts).
 * Trainees on the Roster who never signed in are included with signedIn = false. Trainer accounts are left out.
 */
function report_(ss, req) {
  const who = auth_(ss, req.token);
  if (!who.trainer) throw new Error('Only trainer accounts can open the class report.');
  const s = getSettings_(ss);
  const rows = function (name, cols) { const sh = ss.getSheetByName(name); return sh && sh.getLastRow() > 1 ? sh.getRange(2, 1, sh.getLastRow() - 1, cols).getValues() : []; };
  const ms = function (v) { const t = v instanceof Date ? v.getTime() : Number(v) || (v ? new Date(v).getTime() : 0); return isNaN(t) ? 0 : t; };
  const people = {};
  const person = function (email) {
    const e = String(email).trim().toLowerCase();
    if (!e || s.trainers.indexOf(e) >= 0) return null;
    return people[e] || (people[e] = { email: e, name: '', seat: 0, team: '', signedIn: false, firstSignIn: 0, lastSync: 0, updated: 0, done: {}, checked: {}, videos: {}, started: {}, filled: {} });
  };
  rows(SHEETS.ROSTER, 5).forEach(function (r) { const p = person(r[0]); if (p) { p.name = String(r[1] || '').trim(); p.seat = Number(r[2]) || 0; p.team = String(r[4] || '').trim(); } });
  rows(SHEETS.PROGRESS, 4).forEach(function (r) {
    const p = person(r[0]); if (!p) return;
    p.signedIn = true; p.name = p.name || String(r[1] || ''); p.seat = p.seat || Number(r[2]) || 0; p.lastSync = ms(r[3]);
  });
  rows(SHEETS.SESSIONS, 4).forEach(function (r) {
    const p = person(r[1]); if (!p) return;
    const t = ms(r[2]); if (t && (!p.firstSignIn || t < p.firstSignIn)) p.firstSignIn = t;
  });
  const st = ss.getSheetByName(SHEETS.STATE);
  if (st && st.getLastRow() > 1) {
    const width = st.getLastColumn();
    st.getRange(2, 1, st.getLastRow() - 1, width).getValues().forEach(function (r) {
      const p = person(r[0]); if (!p || !p.signedIn) return;
      let x = {};
      try { x = JSON.parse(r.slice(2).join('') || '{}'); } catch (err) { return; }
      p.updated = Number(r[1]) || 0;
      p.done = x.done || {}; p.checked = x.checked || {}; p.videos = x.videos || {}; p.started = x.started || {};
      // how many worksheet fields have an answer typed in (an activity can be started on its worksheet alone)
      Object.keys(x.ws || {}).forEach(function (id) {
        const n = Object.keys(x.ws[id] || {}).filter(function (k) { return String(x.ws[id][k] || '').trim() !== ''; }).length;
        if (n) p.filled[id] = n;
      });
    });
  }
  const exam = examReport_(s, person);
  const list = Object.keys(people).map(function (k) { return people[k]; }).sort(function (a, b) { return (a.seat || 99) - (b.seat || 99) || a.email.localeCompare(b.email); });
  return { trainees: list, openDays: s.openDays, exam: exam, generated: Date.now() };
}

// ------------------------------------------------------------------ submissions (the trainee turns in an activity) + trainer board
/** Text for a cell: the leading apostrophe stops Sheets from reading "-..." or "=..." as a formula (it is not part of the value). */
function txt_(v) { return "'" + String(v === undefined || v === null ? '' : v); }
function ms_(v) { const t = v instanceof Date ? v.getTime() : Number(v) || (v ? new Date(v).getTime() : 0); return isNaN(t) ? 0 : t; }
const ACT_ID = /^d\d{1,2}-act\d{1,2}\.\d$/;

/** Every attempt (light columns only), oldest first. */
function subsRows_(ss) {
  const sh = sheet_(ss, SHEETS.SUBS);
  if (sh.getLastRow() < 2) return [];
  const names = {};
  return sh.getRange(2, 1, sh.getLastRow() - 1, SUBS_LIGHT).getValues().map(function (r, i) {
    const mark = String(r[13]).trim(), tm = /^TEAM(-SET)? (\S+) (\d+)$/.exec(mark), email = String(r[1]).trim().toLowerCase();
    names[email] = String(r[2]);
    return { row: i + 2, ts: ms_(r[0]), email: email, name: String(r[2]), seat: Number(r[3]) || 0, day: Number(r[4]) || 0,
      act: String(r[5]), title: String(r[6]), attempt: Number(r[7]) || 1, score: Number(r[8]) || 0, max: Number(r[9]) || 0,
      verdict: String(r[10] || ''), feedback: String(r[11] || ''), gradedAt: ms_(r[12]), late: mark.toUpperCase() === 'YES', manual: mark.toUpperCase() === 'MANUAL',
      by: tm ? tm[2] : '', byAttempt: tm ? Number(tm[3]) : 0, byName: tm ? names[tm[2]] || tm[2] : '', set: !!(tm && tm[1]) };
  }).filter(function (x) { return x.email; });
}
/** Open redo requests: { email: { act: { note, at } } }. */
function redoOpen_(ss) {
  const sh = sheet_(ss, SHEETS.REDO), out = {};
  if (sh.getLastRow() < 2) return out;
  sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues().forEach(function (r) {
    const e = String(r[1]).trim().toLowerCase(), a = String(r[3]);
    if (!e || String(r[5]).toUpperCase() !== 'OPEN') return;
    (out[e] = out[e] || {})[a] = { note: String(r[4] || ''), at: ms_(r[0]) };
  });
  return out;
}
/** The latest attempt per email|act, with the number of attempts. */
function latest_(rows) {
  const m = {};
  rows.forEach(function (x) { const k = x.email + '|' + x.act; const n = (m[k] ? m[k].attempts : 0) + 1; m[k] = Object.assign({}, x, { attempts: n }); });
  return m;
}
function pub_(x) {
  return { act: x.act, day: x.day, title: x.title, attempt: x.attempt, attempts: x.attempts, ts: x.ts, score: x.score, max: x.max,
    verdict: x.verdict, feedback: x.feedback, gradedAt: x.gradedAt, late: x.late, manual: !!x.manual, by: x.by || undefined, byName: x.byName || undefined, set: x.set || undefined };
}

/** A trainee's own results (latest attempt per activity) and open redo requests. Cached: it rides on every status check. */
function mySubs_(ss, email) {
  const cache = CacheService.getScriptCache(), key = 'SUBS_' + email;
  const hit = cache.get(key);
  if (hit) return JSON.parse(hit);
  const all = subsRows_(ss), last = latest_(all.filter(function (x) { return x.email === email; }));
  const out = { latest: {}, redo: redoOpen_(ss)[email] || {}, own: !!own_(all)[email] };
  Object.keys(last).forEach(function (k) { out.latest[last[k].act] = pub_(last[k]); });
  cache.put(key, JSON.stringify(out), 600);
  return out;
}

// ------------------------------------------------------------------ Day 11-15 as a team project (Settings > Assessment Team Project)
// One member submits a task for the team. Each teammate gets a linked row in Submissions: column 14 = "TEAM <email> <attempt>"
// of the submitted work. A verdict on that work is copied to the linked rows of every member who has submitted at least one
// task of their own ("own task"); the others get it as soon as they do. "TEAM-SET" = the trainer gave this member another result.
const TEAM_DAY = 11;
/** Who has submitted work of their own for Day 11-15: { email: true }. */
function own_(rows) {
  const o = {};
  rows.forEach(function (x) { if (x.day === TEAM_DAY && !x.by && (x.max > 0 || x.manual)) o[x.email] = true; });
  return o;
}
function teams_(ss) {
  const s = getSettings_(ss), out = {};
  roster_(ss).forEach(function (p) { if (p.team && s.trainers.indexOf(p.email) < 0) (out[p.team] = out[p.team] || []).push(p); });
  return out;
}
/** Adds a linked row for each teammate. src = the submitted work (a row of subsRows_). */
function linkTeam_(ss, src, mates, rows) {
  if (!mates.length) return;
  const sh = sheet_(ss, SHEETS.SUBS);
  sh.getRange(sh.getLastRow() + 1, 1, mates.length, SUBS_LIGHT).setValues(mates.map(function (p) {
    const n = rows.filter(function (x) { return x.email === p.email && x.act === src.act; }).length;
    return [new Date(src.ts), p.email, txt_(p.name || p.email), p.seat || '', src.day, txt_(src.act), txt_(src.title), n + 1, src.score, src.max, '', '', '', 'TEAM ' + src.email + ' ' + src.attempt];
  }));
}
/** Copies the verdicts of the team's work to the linked rows (latest attempts) of these members. */
function syncTeam_(ss, emails, by) {
  const rows = subsRows_(ss), own = own_(rows), last = latest_(rows), sh = sheet_(ss, SHEETS.SUBS);
  Object.keys(last).forEach(function (k) {
    const x = last[k];
    if (!x.by || x.set || emails.indexOf(x.email) < 0) return;
    const src = rows.filter(function (y) { return y.email === x.by && y.act === x.act && y.attempt === x.byAttempt && !y.by; })[0];
    const ok = src && own[x.email], verdict = ok ? src.verdict : '', fb = ok ? src.feedback : '';
    if (x.verdict === verdict && x.feedback === fb) return;
    sh.getRange(x.row, 11, 1, 3).setValues([[verdict, fb ? txt_(fb) : '', verdict || fb ? new Date(src.gradedAt || Date.now()) : '']]);
    log_(ss, by || 'team project', 'Graded', x.email + ' ' + x.act + ' attempt ' + x.attempt + ': ' + (verdict || '-'));
  });
  emails.forEach(forgetSubs_);
}
/** Members without a submission of a task get the one their team already has (team project turned on, or a new member). */
function fillTeams_(ss) {
  const t = teams_(ss), all = [];
  Object.keys(t).forEach(function (name) {
    const rows = subsRows_(ss), last = latest_(rows), acts = {};
    t[name].forEach(function (p) { all.push(p.email); });
    Object.keys(last).forEach(function (k) {
      const x = last[k];
      if (x.day !== TEAM_DAY || x.by || !(x.max > 0 || x.manual) || !t[name].some(function (p) { return p.email === x.email; })) return;
      const c = acts[x.act];
      if (!c || (x.verdict === 'C' && c.verdict !== 'C') || (x.verdict === c.verdict && x.ts > c.ts)) acts[x.act] = x;
    });
    Object.keys(acts).forEach(function (a) { linkTeam_(ss, acts[a], t[name].filter(function (p) { return !last[p.email + '|' + a]; }), rows); });
  });
  syncTeam_(ss, all);
}
/** What a member's Submit does: throws when the team does not need it, else { mates: whose rows this work replaces }. */
function teamSubmit_(ss, email, act) {
  const t = teams_(ss), name = Object.keys(t).filter(function (n) { return t[n].some(function (p) { return p.email === email; }); })[0];
  if (!name) throw new Error('This is a team project and you are not in a team yet. Ask your trainer to add you to a team.');
  const rows = subsRows_(ss), last = latest_(rows), cur = last[email + '|' + act], redo = !!(redoOpen_(ss)[email] || {})[act];
  if (cur && !redo) {
    if (cur.by) {
      const src = last[cur.by + '|' + act];
      if (!own_(rows)[email]) return { team: name, rows: rows, mates: [] }; // their own task, next to the team's
      if (!(src && src.verdict === 'NYC') && cur.verdict !== 'NYC') throw new Error('Already submitted by ' + cur.byName + ' for ' + name + '. Your trainer can return it if it needs changes.');
    } else if (cur.verdict === 'C') throw new Error('Your trainer already marked this task Competent.');
  }
  const was = cur ? cur.by || email : '';
  return { team: name, rows: rows, mates: t[name].filter(function (p) {
    const x = last[p.email + '|' + act];
    if (p.email === email) return false;
    if (!x) return true;
    return !(x.set && x.verdict === 'C') && !!was && (x.by === was || (p.email === was && !x.by));
  }) };
}
/** The member who submitted this work and everyone linked to it. */
function teamGroup_(ss, email, act) {
  const last = latest_(subsRows_(ss)), x = last[email + '|' + act], src = x && x.by ? x.by : email, out = [email];
  Object.keys(last).forEach(function (k) { const y = last[k]; if (y.act === act && y.email !== email && (y.by === src || (y.email === src && !y.by))) out.push(y.email); });
  return out;
}
/** Trainer board: team project on or off for this batch. */
function teamProject_(ss, req) {
  const who = trainerOnly_(ss, req), on = req.on === true;
  setSetting_(ss, 'Assessment Team Project', on ? 'YES' : 'NO');
  log_(ss, who.email, 'Assessment', on ? 'Team project on' : 'Team project off');
  if (on) fillTeams_(ss);
  return { teamProject: on };
}
function setSetting_(ss, name, value) {
  const sh = sheet_(ss, SHEETS.SETTINGS), n = sh.getLastRow();
  const i = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }).indexOf(name) : -1;
  if (i >= 0) sh.getRange(i + 2, 2, 1, 1).setValues([[value]]);
  else sh.appendRow([name, value, (SETTINGS_SPEC.filter(function (r) { return r[0] === name; })[0] || [])[2] || '']);
}

function forgetSubs_(email) { CacheService.getScriptCache().remove('SUBS_' + email); }

function mine_(ss, req) {
  const who = auth_(ss, req.token);
  return { subs: mySubs_(ss, who.email) };
}

function submit_(ss, req) {
  const who = auth_(ss, req.token);
  const act = String(req.act || ''), day = Number(req.day) || 0;
  if (!ACT_ID.test(act) || day < 1 || day > 15) throw new Error('Unknown activity.');
  const s = getSettings_(ss);
  // the Manual submission · Verified fields are written only by the trainer (submitFor), never by a trainee's own Submit
  const work = Object.assign({}, req.payload || {});
  ['manual', 'verified', 'by', 'received', 'note'].forEach(function (k) { delete work[k]; });
  const text = JSON.stringify(work);
  if (text.length > MAX_PAYLOAD) throw new Error('Your submission is too large. Remove some pinned evidence and try again.');
  const score = Math.max(0, Number(req.score) || 0), max = Math.max(0, Number(req.max) || 0);
  const team = s.teamProject && day === TEAM_DAY && !who.trainer ? teamSubmit_(ss, who.email, act) : null;
  const ns = nameSeat_(ss, who.email), name = ns.name, seat = ns.seat;
  const prev = subsRows_(ss).filter(function (x) { return x.email === who.email && x.act === act; }).length;
  const late = !who.trainer && (day === 11 ? s.assess === false : s.openDays.indexOf(day) < 0); // 11 = Day 11-15, opened by the Activate button
  const sh = sheet_(ss, SHEETS.SUBS);
  const chunks = [];
  for (let i = 0; i < text.length; i += APP.CHUNK) chunks.push("'" + text.slice(i, i + APP.CHUNK));
  const now = new Date();
  const values = [now, who.email, txt_(name || who.email), seat || '', day, txt_(act), txt_(String(req.title || act).slice(0, 120)), prev + 1, score, max, '', '', '', late ? 'YES' : ''].concat(chunks);
  sh.getRange(sh.getLastRow() + 1, 1, 1, values.length).setValues([values]);
  const mates = team ? team.mates : [], answered = [who.email].concat(mates.map(function (p) { return p.email; }));
  if (team) linkTeam_(ss, { ts: now.getTime(), email: who.email, act: act, day: day, title: String(req.title || act).slice(0, 120), score: score, max: max, attempt: prev + 1 }, mates, team.rows);
  // an open redo request for this activity is answered (for the whole team)
  const rd = sheet_(ss, SHEETS.REDO);
  if (rd.getLastRow() > 1) rd.getRange(2, 1, rd.getLastRow() - 1, 6).getValues().forEach(function (x, i) {
    if (answered.indexOf(String(x[1]).trim().toLowerCase()) >= 0 && String(x[3]) === act && String(x[5]).toUpperCase() === 'OPEN') rd.getRange(i + 2, 6, 1, 2).setValues([['DONE', now]]);
  });
  if (team) syncTeam_(ss, answered); // also gives this member the team results that waited for their own task
  forgetSubs_(who.email);
  log_(ss, who.email, 'Submitted', act + ' attempt ' + (prev + 1) + ': ' + score + ' / ' + max + (late ? ' (late)' : ''));
  return { attempt: prev + 1, ts: now.getTime(), late: late, team: team ? team.team : '', mates: mates.length, subs: mySubs_(ss, who.email) };
}

/** A trainee's name and seat: the Roster first, else the Progress tab. known = listed in either. */
function nameSeat_(ss, email) {
  const r = rosterEntry_(ss, email);
  let name = r && r.name, seat = r && r.seat, known = !!r;
  if (!name || !seat) {
    const pr = sheet_(ss, SHEETS.PROGRESS), row = findRow_(pr, email);
    if (row) { known = true; const v = pr.getRange(row, 1, 1, 3).getValues()[0]; name = name || String(v[1]); seat = seat || Number(v[2]); }
  }
  return { name: name, seat: seat, known: known };
}

function trainerOnly_(ss, req) {
  const who = auth_(ss, req.token);
  if (!who.trainer) throw new Error('Only trainer accounts can open the trainer board.');
  return who;
}

/** Trainer board: Activate / Lock the Post-Test and the Institutional Assessment for this batch. */
function assessSet_(ss, req) {
  const who = trainerOnly_(ss, req), on = req.on === true;
  const sh = sheet_(ss, SHEETS.SETTINGS), n = sh.getLastRow();
  const names = n > 1 ? sh.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }) : [];
  const i = names.indexOf('Assessment Active');
  if (i < 0) sh.appendRow(['Assessment Active', on ? 'YES' : 'NO', 'YES = trainees can open the Post-Test and the Institutional Assessment. NO = locked.']);
  else sh.getRange(i + 2, 2, 1, 1).setValues([[on ? 'YES' : 'NO']]);
  log_(ss, who.email, 'Assessment', on ? 'Activated' : 'Locked');
  return { assess: getSettings_(ss).assess === true };
}

/** Trainer board: the class (as in the Class report) plus everyone's latest attempt per activity and the open redo requests. */
function board_(ss, req) {
  trainerOnly_(ss, req);
  const rep = report_(ss, req);
  const last = latest_(subsRows_(ss));
  const subs = Object.keys(last).map(function (k) { return Object.assign({ email: last[k].email }, pub_(last[k])); });
  const redo = [];
  const ro = redoOpen_(ss);
  Object.keys(ro).forEach(function (e) { Object.keys(ro[e]).forEach(function (a) { redo.push({ email: e, act: a, note: ro[e][a].note, at: ro[e][a].at }); }); });
  return { trainees: rep.trainees, openDays: rep.openDays, shareDays: getSettings_(ss).shareDays, generated: rep.generated, subs: subs, redo: redo, teamProject: getSettings_(ss).teamProject, own: Object.keys(own_(subsRows_(ss))), presence: presence_(), copies: copies_(ss) };
}

// ------------------------------------------------------------------ monitoring: one trainee's live work, and everyone's dated activity log
/** Who used the lab in the last 6 hours: { email: { mission, ago (seconds) } }. Trainer accounts are left out. */
function presence_() {
  const pres = JSON.parse(CacheService.getScriptCache().get('PRESENCE') || '{}'), now = Date.now(), out = {};
  Object.keys(pres).forEach(function (e) { if (!pres[e].trainer) out[e] = { mission: pres[e].mission || '', ago: Math.round((now - pres[e].t) / 1000) }; });
  return out;
}
/** Each attempt row with the number of attempts of its trainee and activity (the export and trainee page need both). */
function withAttempts_(rows) {
  const n = {};
  rows.forEach(function (x) { n[x.email + '|' + x.act] = (n[x.email + '|' + x.act] || 0) + 1; });
  return rows.map(function (x) { return Object.assign({ email: x.email }, pub_(Object.assign({}, x, { attempts: n[x.email + '|' + x.act] }))); });
}
/** Every saved lab state: { email: { updated, state } } (the auth token is never stored). */
function allStates_(ss) {
  const out = {}, st = ss.getSheetByName(SHEETS.STATE);
  if (!st || st.getLastRow() < 2) return out;
  st.getRange(2, 1, st.getLastRow() - 1, st.getLastColumn()).getValues().forEach(function (r) {
    const e = String(r[0]).trim().toLowerCase();
    if (!e) return;
    try { out[e] = { updated: Number(r[1]) || 0, state: JSON.parse(r.slice(2).join('') || 'null') }; } catch (err) { out[e] = { updated: Number(r[1]) || 0, state: null }; }
  });
  return out;
}
/** Sync Log events per trainee: their sign-ins and submissions, and the trainer's grades and redo requests on their work. */
function events_(ss) {
  const out = {}, sh = ss.getSheetByName(SHEETS.LOG);
  if (!sh || sh.getLastRow() < 2) return out;
  const own = ['Signed in', 'Submitted'], onThem = ['Graded', 'Returned for redo', 'Redo cancelled'];
  sh.getRange(2, 1, sh.getLastRow() - 1, 4).getValues().forEach(function (r) {
    const ev = String(r[2]), detail = String(r[3] || '');
    let email = '', by = '';
    if (own.indexOf(ev) >= 0) email = String(r[1]).trim().toLowerCase();
    else if (onThem.indexOf(ev) >= 0) { email = detail.split(' ')[0].toLowerCase(); by = String(r[1]).trim().toLowerCase(); }
    if (email) (out[email] = out[email] || []).push({ at: ms_(r[0]), event: ev, detail: by ? detail.slice(email.length + 1) : detail, by: by });
  });
  return out;
}
/** The parts of a saved state the activity log needs (command lines without their output, evidence without the pinned text). */
function slimState_(x, day) {
  if (!x) return null;
  const inDay = function (e) { return !day || Number(e.day || 2) === day; };
  return { seat: x.seat, missionId: x.missionId, done: x.done || {}, started: x.started || {}, finished: x.finished || {}, stepAt: x.stepAt || {},
    checked: x.checked || {}, checks: (x.checks || []).filter(function (c) { return !day || String(c.mission || '').indexOf('d' + day + '-') === 0; }),
    videos: x.videos || {}, watched: x.watched || {}, watchedAt: x.watchedAt || {}, lessonRead: x.lessonRead || {}, lessonAt: x.lessonAt || {},
    ws: x.ws || {},   // worksheet answers: the Top trainees report re-checks them on the trainee's seat
    log: (x.log || []).filter(inDay).map(function (l) { return { at: l.at || 0, time: l.time, host: l.host, line: l.line, mission: l.mission, day: l.day }; }),
    evidence: (x.evidence || []).filter(inDay).map(function (e) { return { at: e.at || 0, time: e.time, host: e.host, cmd: e.cmd, note: e.note, mission: e.mission, day: e.day }; }) };
}

/** Trainer: one trainee in full: the live lab state (answers, steps, evidence, commands with output), every attempt, events, presence. */
function trainee_(ss, req) {
  trainerOnly_(ss, req);
  const email = String(req.email || '').trim().toLowerCase();
  const rep = report_(ss, req);
  const t = rep.trainees.filter(function (x) { return x.email === email; })[0];
  if (!t) throw new Error('Unknown trainee.');
  const saved = readState_(ss, email);
  const state = saved.state;
  if (state) delete state.token;
  return {
    email: email, name: t.name, seat: t.seat, team: t.team, signedIn: t.signedIn, firstSignIn: t.firstSignIn, lastSync: t.lastSync,
    updated: saved.updated, state: state, events: events_(ss)[email] || [], presence: presence_()[email] || null, generated: Date.now(),
    subs: withAttempts_(subsRows_(ss).filter(function (x) { return x.email === email; })),
    redo: (function () { const r = redoOpen_(ss)[email] || {}; return Object.keys(r).map(function (a) { return { email: email, act: a, note: r[a].note, at: r[a].at }; }); })(),
  };
}

/** Trainer: everyone's dated activity log (day = 0: all days), for the Activity log export and the accomplishments summary. */
function classLog_(ss, req) {
  trainerOnly_(ss, req);
  const day = Number(req.day) || 0;
  const rep = report_(ss, req), states = allStates_(ss), ev = events_(ss);
  const subs = withAttempts_(subsRows_(ss)).filter(function (x) { return !day || x.day === day; });
  return {
    day: day, generated: Date.now(), subs: subs,
    trainees: rep.trainees.map(function (t) {
      return { email: t.email, name: t.name, seat: t.seat, team: t.team, signedIn: t.signedIn, firstSignIn: t.firstSignIn, lastSync: t.lastSync,
        state: slimState_((states[t.email] || {}).state, day), events: ev[t.email] || [] };
    }),
  };
}

/** One trainee's attempts at one activity (oldest first) and the full work of one attempt (default: the latest). */
function submission_(ss, req) {
  trainerOnly_(ss, req);
  const email = String(req.email || '').trim().toLowerCase(), act = String(req.act || '');
  const list = subsRows_(ss).filter(function (x) { return x.email === email && x.act === act; });
  if (!list.length) throw new Error('No submission yet.');
  const pick = list[Math.min(list.length, Math.max(1, Number(req.attempt) || list.length)) - 1];
  const sh = sheet_(ss, SHEETS.SUBS), all = subsRows_(ss);
  // a linked row of a team project carries no work of its own: show the work the teammate submitted, on that teammate's seat
  const src = pick.by ? all.filter(function (x) { return x.email === pick.by && x.act === act && x.attempt === pick.byAttempt && !x.by; })[0] || pick : pick;
  const last = latest_(all), linked = Object.keys(last).map(function (k) { return last[k]; }).filter(function (x) { return x.act === act && x.by === src.email && x.byAttempt === src.attempt; });
  const width = sh.getLastColumn();
  const cells = width > SUBS_LIGHT ? sh.getRange(src.row, SUBS_LIGHT + 1, 1, width - SUBS_LIGHT).getValues()[0].map(String) : [];
  let payload = null;
  try { payload = JSON.parse(cells.join('') || 'null'); } catch (e) { payload = null; }
  const ro = (redoOpen_(ss)[email] || {})[act] || null;
  return {
    history: list.map(function (x) { return { attempt: x.attempt, ts: x.ts, score: x.score, max: x.max, verdict: x.verdict, feedback: x.feedback, gradedAt: x.gradedAt, late: x.late, manual: !!x.manual }; }),
    attempt: pick.attempt, latest: pick === list[list.length - 1], email: email, name: pick.name, seat: src.seat, day: pick.day, act: act, title: pick.title,
    payload: payload, redo: ro, by: pick.by || '', byName: pick.byName || '', set: !!pick.set, mates: pick.by ? [] : linked.map(function (x) { return x.name; }),
    copies: copies_(ss).filter(function (c) { return c.email === email && c.act === act; }),
  };
}

/** Trainer verdict (C = Competent, NYC = Not Yet Competent, '' = not graded) and feedback on an attempt (default: the latest). */
function grade_(ss, req) {
  const who = trainerOnly_(ss, req);
  const email = String(req.email || '').trim().toLowerCase(), act = String(req.act || '');
  const verdict = String(req.verdict || '').toUpperCase();
  if (['', 'C', 'NYC'].indexOf(verdict) < 0) throw new Error('Verdict must be C, NYC or empty.');
  const list = subsRows_(ss).filter(function (x) { return x.email === email && x.act === act; });
  if (!list.length) throw new Error('No submission yet.');
  const pick = list[Math.min(list.length, Math.max(1, Number(req.attempt) || list.length)) - 1];
  const fb = String(req.feedback || '').slice(0, 2000);
  sheet_(ss, SHEETS.SUBS).getRange(pick.row, 11, 1, 3).setValues([[verdict, fb ? txt_(fb) : '', verdict || fb ? new Date() : '']]);
  // a linked row: this result is for this member only ("Not graded" = follow the team again)
  if (pick.by) sheet_(ss, SHEETS.SUBS).getRange(pick.row, 14, 1, 1).setValues([['TEAM' + (verdict ? '-SET' : '') + ' ' + pick.by + ' ' + pick.byAttempt]]);
  syncTeam_(ss, teamGroup_(ss, email, act), who.email);
  forgetSubs_(email);
  log_(ss, who.email, 'Graded', email + ' ' + act + ' attempt ' + pick.attempt + ': ' + (verdict || '-'));
  return { attempt: pick.attempt, verdict: verdict, feedback: fb };
}

/**
 * Trainer: mark every activity of one day Competent for one trainee, in one call (the board's "✓ Day N" button).
 * acts = [{act, title}] of that day (the lab knows them). The latest attempt of each becomes C (its feedback is kept);
 * an activity with no submission gets a trainer row (attempt 1, score 0/0, no work). Open redo requests are closed.
 */
function gradeDay_(ss, req) {
  const who = trainerOnly_(ss, req);
  const email = String(req.email || '').trim().toLowerCase(), day = Number(req.day) || 0;
  const acts = Array.isArray(req.acts) ? req.acts : [];
  if (!acts.length || acts.some(function (a) { return !a || !ACT_ID.test(String(a.act)) || String(a.act).indexOf('d' + day + '-') !== 0; })) throw new Error('Unknown activity.');
  const ns = nameSeat_(ss, email);
  const rows = subsRows_(ss).filter(function (x) { return x.email === email; });
  if (!ns.known && !rows.length) throw new Error('Unknown trainee.');
  const last = latest_(rows), sh = sheet_(ss, SHEETS.SUBS), now = new Date(), add = [];
  let marked = 0;
  acts.forEach(function (a) {
    const act = String(a.act), x = last[email + '|' + act];
    if (x && x.verdict === 'C') return;
    if (x) sh.getRange(x.row, 11, 1, 4).setValues([[ 'C', x.feedback ? txt_(x.feedback) : '', now, x.by ? 'TEAM-SET ' + x.by + ' ' + x.byAttempt : x.manual ? 'MANUAL' : x.late ? 'YES' : '' ]]);
    else add.push([now, email, txt_(ns.name || email), ns.seat || '', day, txt_(act), txt_(String(a.title || act).slice(0, 120)), 1, 0, 0,
      'C', txt_('Marked Competent by the trainer (no submission).'), now, '']);
    marked++;
    log_(ss, who.email, 'Graded', email + ' ' + act + ' attempt ' + (x ? x.attempt : 1) + ': C');
  });
  if (add.length) sh.getRange(sh.getLastRow() + 1, 1, add.length, SUBS_LIGHT).setValues(add);
  const ids = acts.map(function (a) { return String(a.act); });
  const rd = sheet_(ss, SHEETS.REDO);
  if (rd.getLastRow() > 1) rd.getRange(2, 1, rd.getLastRow() - 1, 6).getValues().forEach(function (x, i) {
    if (String(x[1]).trim().toLowerCase() === email && ids.indexOf(String(x[3])) >= 0 && String(x[5]).toUpperCase() === 'OPEN') rd.getRange(i + 2, 6, 1, 2).setValues([['CANCELLED', now]]);
  });
  if (day === TEAM_DAY) ids.forEach(function (a) { const g = teamGroup_(ss, email, a); if (g.length > 1) syncTeam_(ss, g, who.email); });
  forgetSubs_(email);
  const fresh = latest_(subsRows_(ss).filter(function (x) { return x.email === email && ids.indexOf(x.act) >= 0; }));
  return { marked: marked, subs: ids.filter(function (id) { return fresh[email + '|' + id]; }).map(function (id) { return Object.assign({ email: email }, pub_(fresh[email + '|' + id])); }) };
}

/**
 * Trainer: record a MANUAL SUBMISSION, VERIFIED. The trainee sent their work outside the lab (for example the exported
 * notebook on Messenger) and the trainer checked the evidence there. items = [{act, title, score, max, payload}]: the
 * payload carries the trainee's own saved lab work when there is some (nothing is filled in for them), else only the
 * record. at = the date the work was received (the submission time and the time of its log entry). competent = also C.
 * Column 14 says MANUAL; the board, the trainee and the exports show "Manual submission · Verified".
 */
function submitFor_(ss, req) {
  const who = trainerOnly_(ss, req);
  const email = String(req.email || '').trim().toLowerCase(), day = Number(req.day) || 0;
  const items = Array.isArray(req.items) ? req.items : [];
  if (!items.length || items.some(function (x) { return !x || !ACT_ID.test(String(x.act)) || String(x.act).indexOf('d' + day + '-') !== 0; })) throw new Error('Unknown activity.');
  const at = Number(req.at);
  if (!isFinite(at) || at < new Date(2025, 0, 1).getTime() || at > Date.now() + 36 * 3600000) throw new Error('Enter the date the work was received (not in the future).');
  const ns = nameSeat_(ss, email);
  const rows = subsRows_(ss).filter(function (x) { return x.email === email; });
  if (!ns.known && !rows.length) throw new Error('Unknown trainee.');
  if (!req.verified) throw new Error('Confirm that you checked the evidence in the submission.');
  const note = String(req.note || '').slice(0, 300), verdict = req.competent ? 'C' : '';
  const label = 'Manual submission · Verified' + (note ? ' (' + note + ')' : '');
  const texts = items.map(function (x) {
    const t = JSON.stringify(Object.assign({}, x.payload || {}, { manual: true, verified: true, by: who.email, received: at, note: note }));
    if (t.length > MAX_PAYLOAD) throw new Error('The work of ' + x.act + ' is too large to store.');
    return t;
  });
  const sh = sheet_(ss, SHEETS.SUBS), lg = sheet_(ss, SHEETS.LOG), when = new Date(at), now = new Date(), ids = [];
  items.forEach(function (x, i) {
    const act = String(x.act), attempt = rows.filter(function (r) { return r.act === act; }).length + 1;
    const score = Math.max(0, Number(x.score) || 0), max = Math.max(0, Number(x.max) || 0);
    const chunks = [];
    for (let j = 0; j < texts[i].length; j += APP.CHUNK) chunks.push("'" + texts[i].slice(j, j + APP.CHUNK));
    const values = [when, email, txt_(ns.name || email), ns.seat || '', day, txt_(act), txt_(String(x.title || act).slice(0, 120)), attempt, score, max,
      verdict, txt_(label), verdict ? now : '', 'MANUAL'].concat(chunks);
    sh.getRange(sh.getLastRow() + 1, 1, 1, values.length).setValues([values]);
    // the activity log: submitted on the date received (under the trainee, as a submission is), graded now by the trainer
    lg.appendRow([when, email, 'Submitted', act + ' attempt ' + attempt + ': ' + label + ', by ' + who.email]);
    if (verdict) log_(ss, who.email, 'Graded', email + ' ' + act + ' attempt ' + attempt + ': C');
    ids.push(act);
  });
  const rd = sheet_(ss, SHEETS.REDO);
  if (rd.getLastRow() > 1) rd.getRange(2, 1, rd.getLastRow() - 1, 6).getValues().forEach(function (x, i) {
    if (String(x[1]).trim().toLowerCase() === email && ids.indexOf(String(x[3])) >= 0 && String(x[5]).toUpperCase() === 'OPEN') rd.getRange(i + 2, 6, 1, 2).setValues([['DONE', now]]);
  });
  if (day === TEAM_DAY && getSettings_(ss).teamProject) fillTeams_(ss);
  forgetSubs_(email);
  const fresh = latest_(subsRows_(ss).filter(function (x) { return x.email === email && ids.indexOf(x.act) >= 0; }));
  return { submitted: ids.length, subs: ids.map(function (id) { return Object.assign({ email: email }, pub_(fresh[email + '|' + id])); }) };
}

/** Return an activity to a trainee for redo (with a note), or cancel the open request. */
function redo_(ss, req) {
  const who = trainerOnly_(ss, req);
  const email = String(req.email || '').trim().toLowerCase(), act = String(req.act || '');
  if (!email || !ACT_ID.test(act)) throw new Error('Unknown activity.');
  const sh = sheet_(ss, SHEETS.REDO), now = new Date(), group = teamGroup_(ss, email, act); // team project: the whole team
  if (sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 6).getValues().forEach(function (x, i) {
    if (group.indexOf(String(x[1]).trim().toLowerCase()) >= 0 && String(x[3]) === act && String(x[5]).toUpperCase() === 'OPEN') sh.getRange(i + 2, 6, 1, 2).setValues([['CANCELLED', now]]);
  });
  group.forEach(function (e) {
    if (!req.cancel) sh.getRange(sh.getLastRow() + 1, 1, 1, 7).setValues([[now, e, Number(act.replace(/^d(\d+)-.*$/, '$1')), txt_(act), txt_(String(req.note || '').slice(0, 1000)), 'OPEN', '']]);
    forgetSubs_(e);
    log_(ss, who.email, req.cancel ? 'Redo cancelled' : 'Returned for redo', e + ' ' + act);
  });
  return { redo: !req.cancel };
}

// ------------------------------------------------------------------ who is online + team chat
/** Record that this account is using the lab now. Returns { email, name, seat, team, trainer, mission }. */
function touch_(ss, who, mission, known) {
  const cache = CacheService.getScriptCache();
  const pres = JSON.parse(cache.get('PRESENCE') || '{}');
  const old = pres[who.email] || {};
  const r = rosterEntry_(ss, who.email);
  // a team typed into the Roster by hand: the team room (cached roster) follows at this check-in, not 30 s later
  const c = roster_(ss).filter(function (x) { return x.email === who.email; })[0];
  if (((c && c.team) || '') !== ((r && r.team) || '') || (!c && r)) cache.remove('ROSTER');
  let name = (known && known.name) || old.name, seat = (known && known.seat) || old.seat;
  if (!name || !seat) {
    const pr = sheet_(ss, SHEETS.PROGRESS), row = findRow_(pr, who.email);
    if (row) { const v = pr.getRange(row, 1, 1, 3).getValues()[0]; name = name || String(v[1]); seat = seat || Number(v[2]); }
  }
  const now = Date.now();
  const me = { name: (r && r.name) || name || who.email, seat: seat || 0, team: (r && r.team) || '', trainer: !!who.trainer,
    mission: String(mission === undefined || mission === '' ? old.mission || '' : mission).slice(0, 80), t: now };
  pres[who.email] = me;
  Object.keys(pres).forEach(function (e) { if (now - pres[e].t > 6 * 3600000) delete pres[e]; }); // forget after 6 hours
  cache.put('PRESENCE', JSON.stringify(pres), 21600);
  return Object.assign({ email: who.email }, me);
}

/** Online now. Trainers see everyone; a trainee sees their own team and the trainers (no emails are sent). */
function online_(me) {
  const pres = JSON.parse(CacheService.getScriptCache().get('PRESENCE') || '{}');
  const now = Date.now();
  return Object.keys(pres).filter(function (e) {
    const p = pres[e];
    if (now - p.t > ONLINE_MS) return false;
    return me.trainer || p.trainer || e === me.email || (me.team !== '' && p.team === me.team);
  }).map(function (e) {
    const p = pres[e];
    return { name: p.name, seat: p.seat, team: p.team, trainer: p.trainer, mission: p.mission, me: e === me.email, ago: Math.round((now - p.t) / 1000) };
  }).sort(function (a, b) { return Number(b.trainer) - Number(a.trainer) || a.team.localeCompare(b.team) || (a.seat || 99) - (b.seat || 99); });
}

/** The chat channels this account can open: Announcements, plus their team (trainers: every team in the Roster). */
function channels_(ss, me) {
  if (!me.trainer) return [CHAT.ANNOUNCE].concat(me.team ? [me.team] : []);
  const ro = ss.getSheetByName(SHEETS.ROSTER);
  const teams = {};
  if (ro && ro.getLastRow() > 1) ro.getRange(2, 5, ro.getLastRow() - 1, 1).getValues().forEach(function (r) { const t = String(r[0] || '').trim(); if (t) teams[t] = true; });
  return [CHAT.ANNOUNCE].concat(Object.keys(teams).sort());
}

/** For each channel: its version (changes on every new or hidden message) and the newest message id. */
function chatVersions_(ss, me) {
  const out = {};
  channels_(ss, me).forEach(function (ch) { const c = channel_(ss, ch); out[ch] = { ver: c.ver, last: c.msgs.length ? c.msgs[c.msgs.length - 1].id : 0 }; });
  return out;
}

/** A channel's newest messages (cached; rebuilt from the Chat tab when the cache was cleared). */
function channel_(ss, ch) {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('CH_' + ch);
  if (hit) return JSON.parse(hit);
  const sh = ss.getSheetByName(SHEETS.CHAT);
  const msgs = [];
  if (sh && sh.getLastRow() > 1) {
    const n = Math.min(sh.getLastRow() - 1, 3000);
    sh.getRange(sh.getLastRow() - n + 1, 1, n, CHAT_HEAD.length).getValues().forEach(function (r) {
      if (String(r[1]) === ch && String(r[6]).toUpperCase() !== 'YES') msgs.push(msg_(r));
    });
  }
  const c = { ver: Number(PropertiesService.getScriptProperties().getProperty('CHAT_SEQ') || 0), msgs: msgs.slice(-CHAT.KEEP) };
  cache.put('CH_' + ch, JSON.stringify(c), 21600);
  return c;
}
function msg_(r) {
  const t = r[0] instanceof Date ? r[0].getTime() : new Date(r[0]).getTime();
  return { id: Number(r[5]), t: t, email: String(r[2]), name: String(r[3]), text: String(r[4]) };
}
function canChat_(ss, me, ch, write) {
  if (channels_(ss, me).indexOf(ch) < 0) throw new Error(me.team || me.trainer ? 'You are not a member of that chat.' : 'You are not in a team yet. Ask your trainer to add your team in the Roster.');
  if (write && ch === CHAT.ANNOUNCE && !me.trainer) throw new Error('Only the trainer can post announcements.');
}
/** Who signed in with this token, and their current team (read from the cached roster, so the 2-second room poll stays light). */
function meOf_(ss, req) {
  const who = auth_(ss, req.token);
  const r = roster_(ss).filter(function (x) { return x.email === who.email; })[0];
  return { email: who.email, trainer: who.trainer, team: (r && r.team) || '', name: (r && r.name) || '' };
}

/** The Roster tab (email, name, seat, team), cached for 30 s; a team change from the lab clears it at once. */
function roster_(ss) {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('ROSTER');
  if (hit) return JSON.parse(hit);
  const sh = ss.getSheetByName(SHEETS.ROSTER);
  const out = [];
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues().forEach(function (r) {
    const e = String(r[0] || '').trim().toLowerCase();
    if (e) out.push({ email: e, name: String(r[1] || '').trim(), seat: Number(r[2]) || 0, team: String(r[4] || '').trim() });
  });
  cache.put('ROSTER', JSON.stringify(out), 30);
  return out;
}
function teamNames_(ss) {
  const t = {};
  roster_(ss).forEach(function (r) { if (r.team) t[r.team] = true; });
  return Object.keys(t).sort();
}
function seq_(name) { return Number(PropertiesService.getScriptProperties().getProperty(name) || 0); }
function bump_(name) { const n = seq_(name) + 1; PropertiesService.getScriptProperties().setProperty(name, String(n)); return n; }

/** The room a request is about: a trainee's own team; a trainer can open any team (default: the first). */
function roomTeam_(ss, me, asked) {
  if (!me.trainer) return me.team;
  const teams = teamNames_(ss), t = String(asked || '');
  return teams.indexOf(t) >= 0 ? t : teams[0] || '';
}

/**
 * The team room: members (online or not, and what they are working on), who is typing, and, when anything changed since
 * ver, the team chat, the pinned announcements and the answers shared in the team. The lab asks every 2 s while it is open.
 */
function room_(ss, req) {
  const me = meOf_(ss, req);
  const s = getSettings_(ss);
  const team = roomTeam_(ss, me, req.team);
  const pres = JSON.parse(CacheService.getScriptCache().get('PRESENCE') || '{}'), now = Date.now();
  const on = function (e) { return !!pres[e] && now - pres[e].t < ONLINE_MS; };
  const members = !team ? [] : roster_(ss).filter(function (r) { return r.team === team; }).map(function (r) {
    const p = pres[r.email] || {};
    return { name: r.name || p.name || r.email.split('@')[0], seat: r.seat || p.seat || 0, online: on(r.email), mission: on(r.email) ? p.mission || '' : '', me: r.email === me.email };
  }).sort(function (a, b) { return Number(b.online) - Number(a.online) || (a.seat || 99) - (b.seat || 99); });
  const trainersOnline = s.trainers.filter(function (e) { return on(e); }).length; // the trainers listed now (Settings), not who was one earlier
  const ver = [team ? channel_(ss, team).ver : 0, channel_(ss, CHAT.ANNOUNCE).ver, seq_('SHARE_SEQ'), seq_('TEAM_SEQ'), s.shareDays.join(',')].join('.');
  const out = { team: team, ver: ver, trainer: me.trainer, members: members, trainersOnline: trainersOnline, typing: typingNames_(team, me.email), shareDays: s.shareDays };
  if (me.trainer) out.teams = teamNames_(ss);
  if (req.ver !== undefined && req.ver !== null && String(req.ver) === ver) return Object.assign(out, { same: true });
  const view = function (m) { return { id: m.id, t: m.t, name: m.name, text: m.text, trainer: s.trainers.indexOf(m.email) >= 0, mine: m.email === me.email }; };
  out.messages = team ? channel_(ss, team).msgs.map(view) : [];
  out.pinned = channel_(ss, CHAT.ANNOUNCE).msgs.slice(-ROOM.PINNED).map(view);
  out.shares = teamShares_(ss, team, me.email, s.shareDays);
  return out;
}

function typingNames_(team, except) {
  if (!team) return [];
  const m = JSON.parse(CacheService.getScriptCache().get('TYPING_' + team) || '{}'), now = Date.now();
  return Object.keys(m).filter(function (e) { return e !== except && now - m[e].t < ROOM.TYPING_MS; }).map(function (e) { return m[e].name; });
}
/** "is typing…" for the rest of the room (stop = sent or cleared). */
function typing_(ss, req) {
  const me = meOf_(ss, req);
  const team = roomTeam_(ss, me, req.team);
  if (!team) return { team: '' };
  const cache = CacheService.getScriptCache(), key = 'TYPING_' + team, now = Date.now();
  const m = JSON.parse(cache.get(key) || '{}');
  Object.keys(m).forEach(function (e) { if (now - m[e].t > ROOM.TYPING_MS) delete m[e]; });
  const pres = JSON.parse(cache.get('PRESENCE') || '{}');
  if (req.stop) delete m[me.email]; else m[me.email] = { name: me.name || (pres[me.email] && pres[me.email].name) || me.email.split('@')[0], t: now };
  cache.put(key, JSON.stringify(m), 60);
  return { team: team };
}

// ------------------------------------------------------------------ answer sharing in a team
/** Every share row: { id, row, t, email, name, seat, day, act, ws, on } (cached; rebuilt from the Shares tab). */
function shares_(ss) {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('SHARES');
  if (hit) return JSON.parse(hit);
  const sh = ss.getSheetByName(SHEETS.SHARES);
  const out = [];
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, SHARE_HEAD.length).getValues().forEach(function (r, i) {
    const e = String(r[2] || '').trim().toLowerCase();
    if (e) out.push({ id: Number(r[0]), row: i + 2, t: ms_(r[1]), email: e, name: String(r[3]), seat: Number(r[4]) || 0, day: Number(r[5]) || 0, act: String(r[6]), ws: String(r[7]), on: String(r[8]).toUpperCase() === 'ON' });
  });
  cache.put('SHARES', JSON.stringify(out), 21600);
  return out;
}
/** Answers shared in a team now: ON, on a day the trainer opened for sharing, by someone who is still in the team. No emails. */
function teamShares_(ss, team, myEmail, shareDays) {
  if (!team) return [];
  const members = {};
  roster_(ss).forEach(function (r) { if (r.team === team) members[r.email] = true; });
  return shares_(ss).filter(function (x) { return x.on && members[x.email] && shareDays.indexOf(x.day) >= 0; })
    .map(function (x) { return { id: x.id, name: x.name, seat: x.seat, day: x.day, act: x.act, t: x.t, mine: x.email === myEmail }; });
}

/** A trainee shares (on) or stops sharing (off) their answers of one activity with their team. */
function share_(ss, req) {
  const me = meOf_(ss, req);
  if (me.trainer) throw new Error('Trainer accounts do not share answers.');
  if (!me.team) throw new Error('You are not in a team yet. Your trainer puts you in a team.');
  const act = String(req.act || ''), day = Number(req.day) || 0, ws = String(req.ws || ''), on = !!req.on;
  if (!ACT_ID.test(act) || day < 1 || day > 15 || act.indexOf('d' + day + '-') !== 0 || !/^[\w.-]{1,60}$/.test(ws)) throw new Error('Unknown activity.');
  const s = getSettings_(ss);
  if (on && s.shareDays.indexOf(day) < 0) throw new Error('Answer sharing is off for Day ' + day + '. Your trainer turns it on.');
  const sh = sheet_(ss, SHEETS.SHARES);
  const r = rosterEntry_(ss, me.email);
  let name = r && r.name, seat = r && r.seat;
  if (!name || !seat) {
    const pr = sheet_(ss, SHEETS.PROGRESS), row = findRow_(pr, me.email);
    if (row) { const v = pr.getRange(row, 1, 1, 3).getValues()[0]; name = name || String(v[1]); seat = seat || Number(v[2]); }
  }
  const old = shares_(ss).filter(function (x) { return x.email === me.email && x.act === act; })[0];
  const now = new Date();
  if (old) sh.getRange(old.row, 2, 1, SHARE_HEAD.length - 1).setValues([[now, me.email, txt_(name || me.email), seat || '', day, txt_(act), txt_(ws), on ? 'ON' : 'OFF']]);
  else if (on) sh.getRange(sh.getLastRow() + 1, 1, 1, SHARE_HEAD.length).setValues([[bump_('SHARE_ID'), now, me.email, txt_(name || me.email), seat || '', day, txt_(act), txt_(ws), 'ON']]);
  CacheService.getScriptCache().remove('SHARES');
  bump_('SHARE_SEQ');
  log_(ss, me.email, on ? 'Shared answers' : 'Stopped sharing answers', act + ' with ' + me.team);
  return { shares: teamShares_(ss, me.team, me.email, s.shareDays) };
}

/** A shared answer sheet (the owner's latest saved answers). copy = the trainee copies it: recorded in the Copies tab. */
function shared_(ss, req) {
  const me = meOf_(ss, req);
  const s = getSettings_(ss);
  const x = shares_(ss).filter(function (y) { return y.id === Number(req.id); })[0];
  if (!x || !x.on) throw new Error('These answers are no longer shared.');
  if (!me.trainer) {
    const owner = roster_(ss).filter(function (r) { return r.email === x.email; })[0];
    if (!me.team || !owner || owner.team !== me.team) throw new Error('Only members of the same team can open shared answers.');
    if (s.shareDays.indexOf(x.day) < 0) throw new Error('Answer sharing is off for Day ' + x.day + '.');
  }
  const st = readState_(ss, x.email).state;
  const raw = (st && st.ws && st.ws[x.ws]) || {};
  const values = {};
  Object.keys(raw).slice(0, 500).forEach(function (k) { if (typeof raw[k] === 'string' && raw[k].trim() !== '') values[k] = raw[k].slice(0, 4000); });
  const doneRaw = (st && st.done && st.done[x.act]) || [];
  const steps = (Array.isArray(doneRaw) ? doneRaw : []).filter(function (id) { return typeof id === 'string'; }).slice(0, 100);
  if (req.copy) {
    if (me.trainer) throw new Error('Trainer accounts do not copy answers.');
    if (x.email === me.email) throw new Error('These are your own answers.');
    const p = touch_(ss, me, undefined);
    const n = Math.max(0, Math.min(500, Number(req.fields) || 0));
    const cp = sheet_(ss, SHEETS.COPIES);
    cp.getRange(cp.getLastRow() + 1, 1, 1, COPY_HEAD.length).setValues([[new Date(), me.email, txt_(p.name), txt_(me.team), x.day, txt_(x.act), x.email, txt_(x.name), n]]);
    CacheService.getScriptCache().remove('COPIES');
    const ns = Math.max(0, Math.min(100, Number(req.steps) || 0));
    log_(ss, me.email, 'Copied answers', x.act + ': ' + n + ' answer(s)' + (ns ? ' and ' + ns + ' step(s)' : '') + ' from ' + x.email);
  }
  return { id: x.id, name: x.name, seat: x.seat, day: x.day, act: x.act, ws: x.ws, values: values, steps: steps, updated: (st && st.updatedAt) || 0, mine: x.email === me.email };
}

/** Every copy: { email, act, day, from, fromName, at, n } (cached; rebuilt from the Copies tab). For the trainer. */
function copies_(ss) {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('COPIES');
  if (hit) return JSON.parse(hit);
  const sh = ss.getSheetByName(SHEETS.COPIES);
  const out = [];
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, COPY_HEAD.length).getValues().forEach(function (r) {
    const e = String(r[1] || '').trim().toLowerCase();
    if (e) out.push({ email: e, act: String(r[5]), day: Number(r[4]) || 0, from: String(r[6]).trim().toLowerCase(), fromName: String(r[7]), at: ms_(r[0]), n: Number(r[8]) || 0 });
  });
  cache.put('COPIES', JSON.stringify(out), 21600);
  return out;
}

/** Trainer: move trainees between teams (Roster column E). A trainee who is not in the Roster yet gets a row. */
function teamSet_(ss, req) {
  const who = trainerOnly_(ss, req);
  const changes = Array.isArray(req.changes) ? req.changes.slice(0, 200) : [];
  if (!changes.length) throw new Error('Nothing to change.');
  const ro = sheet_(ss, SHEETS.ROSTER);
  const n = ro.getLastRow();
  const emails = n > 1 ? ro.getRange(2, 1, n - 1, 1).getValues().map(function (r) { return String(r[0]).trim().toLowerCase(); }) : [];
  const pr = sheet_(ss, SHEETS.PROGRESS);
  const list = changes.map(function (c) {
    const email = String((c && c.email) || '').trim().toLowerCase();
    const team = String((c && c.team) || '').replace(/\s+/g, ' ').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Not an email: ' + email);
    if (team.length > ROOM.TEAM_LEN) throw new Error('Team names can be at most ' + ROOM.TEAM_LEN + ' characters.');
    if (team.toLowerCase() === CHAT.ANNOUNCE.toLowerCase()) throw new Error('"' + CHAT.ANNOUNCE + '" cannot be a team name.');
    return { email: email, team: team };
  });
  list.forEach(function (c) {
    const i = emails.indexOf(c.email);
    if (i >= 0) ro.getRange(i + 2, 5, 1, 1).setValues([[txt_(c.team)]]);
    else {
      const row = findRow_(pr, c.email);
      const v = row ? pr.getRange(row, 1, 1, 3).getValues()[0] : [c.email, '', ''];
      ro.getRange(ro.getLastRow() + 1, 1, 1, 5).setValues([[c.email, txt_(String(v[1] || '')), Number(v[2]) || '', 'YES', txt_(c.team)]]);
      emails.push(c.email);
    }
  });
  CacheService.getScriptCache().remove('ROSTER');
  bump_('TEAM_SEQ');
  if (getSettings_(ss).teamProject) fillTeams_(ss); // a new member gets what the team already submitted
  log_(ss, who.email, 'Teams changed', list.map(function (c) { return c.email + ' > ' + (c.team || '(no team)'); }).join('; ').slice(0, 45000));
  return { changed: list.length, teams: teamNames_(ss) };
}

function chatSend_(ss, req) {
  const me = meOf_(ss, req);
  const ch = String(req.channel || '');
  canChat_(ss, me, ch, true);
  const text = String(req.text || '').replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  if (!text) throw new Error('Type a message first.');
  if (text.length > CHAT.MAX_LEN) throw new Error('Messages can be at most ' + CHAT.MAX_LEN + ' characters.');
  const cache = CacheService.getScriptCache();
  const gap = Number(cache.get('CHATGAP_' + me.email) || 0);
  if (Date.now() - gap < CHAT.MIN_GAP_MS) throw new Error('Slow down a little: wait a second between messages.');
  cache.put('CHATGAP_' + me.email, String(Date.now()), 60);
  const props = PropertiesService.getScriptProperties();
  const id = Number(props.getProperty('CHAT_SEQ') || 0) + 1;
  props.setProperty('CHAT_SEQ', String(id));
  const p = touch_(ss, me, undefined);
  const row = [new Date(), ch, me.email, p.name, text, id, ''];
  sheet_(ss, SHEETS.CHAT).appendRow(row);
  const c = channel_(ss, ch);
  if (!c.msgs.some(function (m) { return m.id === id; })) c.msgs.push(msg_(row)); // (a rebuilt cache already has it)
  c.msgs = c.msgs.slice(-CHAT.KEEP); c.ver = id;
  cache.put('CH_' + ch, JSON.stringify(c), 21600);
  if (ch !== CHAT.ANNOUNCE) { const ty = JSON.parse(cache.get('TYPING_' + ch) || '{}'); delete ty[me.email]; cache.put('TYPING_' + ch, JSON.stringify(ty), 60); }
  return { id: id, ver: c.ver };
}

/** Trainer: hide a message (it stays in the Chat tab, marked Hidden = YES). */
function chatHide_(ss, req) {
  const me = meOf_(ss, req);
  if (!me.trainer) throw new Error('Only the trainer can hide messages.');
  const sh = sheet_(ss, SHEETS.CHAT);
  const id = Number(req.id);
  if (sh.getLastRow() < 2) throw new Error('Message not found.');
  const ids = sh.getRange(2, 6, sh.getLastRow() - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) {
    if (Number(ids[i][0]) !== id) continue;
    sh.getRange(i + 2, 7, 1, 1).setValues([['YES']]);
    const ch = String(sh.getRange(i + 2, 2, 1, 1).getValues()[0][0]);
    const props = PropertiesService.getScriptProperties();
    const ver = Number(props.getProperty('CHAT_SEQ') || 0) + 1;
    props.setProperty('CHAT_SEQ', String(ver)); // a new version, so every open chat redraws without the message
    const c = channel_(ss, ch);
    c.msgs = c.msgs.filter(function (m) { return m.id !== id; }); c.ver = ver;
    CacheService.getScriptCache().put('CH_' + ch, JSON.stringify(c), 21600);
    log_(ss, me.email, 'Chat message hidden', ch + ' #' + id);
    return { hidden: id, ver: ver };
  }
  throw new Error('Message not found.');
}

// ------------------------------------------------------------------ checks
function check_(ss, req) {
  const s = getSettings_(ss);
  const email = String(req.email || '').trim().toLowerCase();
  const name = String(req.name || '').trim().replace(/\s+/g, ' ').slice(0, 80);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new Error('Please enter a valid email address.');
  if (!name) throw new Error('Please enter your full name.');
  const trainer = s.trainers.indexOf(email) >= 0;
  if (!s.open && !trainer) throw new Error('The lab is closed right now. Please wait for your trainer.');
  const r = rosterEntry_(ss, email);
  if (s.requireRoster && !trainer && !(r && r.allowed)) throw new Error('Your email is not on the class list. Ask your trainer to add it.');
  // The trainer assigns seats; trainees never type one. Order: Roster seat > the seat this email
  // already has > the lowest free seat (not used in Progress and not reserved in the Roster).
  const seat = (r && r.seat) || seatOf_(ss, email) || (trainer ? 1 : freeSeat_(ss, email, s.trainers));
  if (!(seat >= 1 && seat <= APP.SEATS)) throw new Error('Seat ' + seat + ' in the Roster is not valid (use 1–' + APP.SEATS + '). Ask your trainer.');
  if (!trainer) {
    const owner = seatOwner_(ss, seat, s.trainers);
    if (owner && owner !== email) throw new Error('Seat ' + seat + ' is already used by another trainee. Ask your trainer to check the Roster.');
  }
  return { email: email, name: (r && r.name) || name, seat: seat, trainer: trainer };
}

/** Lowest seat not used by another trainee in Progress and not reserved for another email in the Roster. */
function freeSeat_(ss, email, trainers) {
  const taken = {};
  const pr = sheet_(ss, SHEETS.PROGRESS);
  if (pr.getLastRow() > 1) pr.getRange(2, 1, pr.getLastRow() - 1, 3).getValues().forEach(function (r) {
    const e = String(r[0]).trim().toLowerCase();
    if (e !== email && trainers.indexOf(e) < 0) taken[Number(r[2])] = true;
  });
  const ro = ss.getSheetByName(SHEETS.ROSTER);
  if (ro && ro.getLastRow() > 1) ro.getRange(2, 1, ro.getLastRow() - 1, 3).getValues().forEach(function (r) {
    if (String(r[0]).trim().toLowerCase() !== email) taken[Number(r[2])] = true;
  });
  for (let n = 1; n <= APP.SEATS; n++) if (!taken[n]) return n;
  throw new Error('All ' + APP.SEATS + ' seats are taken. Ask your trainer.');
}

function auth_(ss, token) {
  if (!token) throw new Error('Not signed in.');
  // the sign-in is cached for 6 hours, so frequent requests (chat) do not read the Sessions tab every time
  const cache = CacheService.getScriptCache();
  const hit = cache.get('TOK_' + token);
  if (hit) {
    const x = JSON.parse(hit);
    if (x.exp > Date.now()) return { email: x.email, trainer: getSettings_(ss).trainers.indexOf(x.email) >= 0 };
  }
  const sh = sheet_(ss, SHEETS.SESSIONS);
  const n = sh.getLastRow();
  if (n > 1) {
    const rows = sh.getRange(2, 1, n - 1, 4).getValues();
    for (let i = rows.length - 1; i >= 0; i--) {
      if (rows[i][0] === token) {
        if (new Date(rows[i][3]).getTime() < Date.now()) throw new Error('Your sign-in has expired. Please sign in again.');
        const email = String(rows[i][1]);
        cache.put('TOK_' + token, JSON.stringify({ email: email, exp: new Date(rows[i][3]).getTime() }), 21600);
        return { email: email, trainer: getSettings_(ss).trainers.indexOf(email) >= 0 };
      }
    }
  }
  throw new Error('Your sign-in is no longer valid. Please sign in again.');
}

// ------------------------------------------------------------------ storage
function readState_(ss, email) {
  const sh = sheet_(ss, SHEETS.STATE);
  const row = findRow_(sh, email);
  if (!row) return { state: null, updated: 0 };
  const width = sh.getLastColumn();
  const range = sh.getRange(row, 1, 1, width);
  const vals = range.getValues()[0];
  const updated = Number(vals[1]) || 0;
  const cells = vals.slice(2).map(String);
  const text = cells.join('');
  if (!text) return { state: null, updated: updated };
  try { return { state: JSON.parse(text), updated: updated }; } catch (e) { /* repaired below */ }
  // States saved before the apostrophe fix (writeState_): Sheets read a chunk that began with = + or - as a
  // formula, so the cell shows an error (#ERROR!, #NAME?) instead of the text. The text is still in the formula.
  const forms = range.getFormulas()[0].slice(2);
  let tries = [cells];
  forms.forEach(function (f, i) {
    if (!f) return;
    // "-rw-r--r--" comes back as "=-rw-r--r--": drop the added = first when a + or - follows it
    const opts = f.charAt(0) !== '=' ? [f] : /^=[+-]/.test(f) ? [f.slice(1), f] : [f, f.slice(1)];
    const next = [];
    tries.forEach(function (t) { opts.forEach(function (o) { const c = t.slice(); c[i] = o; next.push(c); }); });
    if (next.length <= 64) tries = next;
  });
  for (let k = 0; k < tries.length; k++) {
    try { return { state: JSON.parse(tries[k].join('')), updated: updated }; } catch (e) { /* next */ }
  }
  // Still unreadable: do not block sign-in. The row is left as it is (the next save replaces it), and the
  // trainer can restore it from File > Version history if needed.
  log_(ss, email, 'Saved state unreadable', 'Signed in without the online copy; ' + text.length + ' characters kept in the State tab until the next save');
  return { state: null, updated: 0 };
}

function writeState_(ss, email, text, updated) {
  const sh = sheet_(ss, SHEETS.STATE);
  const chunks = [];
  // The leading apostrophe makes Sheets store each chunk as plain text (it is not part of the value). Without it,
  // a chunk that starts with = + or - is read as a formula and the saved state can no longer be parsed.
  for (let i = 0; i < text.length; i += APP.CHUNK) chunks.push("'" + text.slice(i, i + APP.CHUNK));
  let row = findRow_(sh, email);
  if (!row) { sh.appendRow([email]); row = sh.getLastRow(); }
  const width = Math.max(sh.getLastColumn(), chunks.length + 2);
  const values = [email, updated].concat(chunks);
  while (values.length < width) values.push('');
  sh.getRange(row, 1, 1, width).setValues([values]);
}

function upsertProgress_(ss, email, p) {
  const sh = sheet_(ss, SHEETS.PROGRESS);
  let row = findRow_(sh, email);
  if (!row) { sh.appendRow([email]); row = sh.getLastRow(); }
  const cur = sh.getRange(row, 1, 1, PROGRESS_HEAD.length).getValues()[0];
  const sm = p.summary;
  const v = [email, p.name || cur[1], p.seat || cur[2], new Date()];
  if (sm) {
    const practice = sm.practiceTotal ? (sm.practiceDone || 0) + ' / ' + sm.practiceTotal : (sm.practiceDone || 0);
    const mission = (sm.mission || '') + (sm.missionSteps ? ' (' + sm.missionSteps + ')' : '');
    v.push(sm.highestDay || '', act_(sm, 2), score_(sm, 2), act_(sm, 3), score_(sm, 3), act_(sm, 4), score_(sm, 4), practice, sm.commands || 0, mission);
    LATER_DAYS.forEach(function (d) { v.push(act_(sm, d), score_(sm, d)); });
  } else {
    for (let i = 4; i < PROGRESS_HEAD.length; i++) v.push(cur[i]);
  }
  sh.getRange(row, 1, 1, PROGRESS_HEAD.length).setValues([v]);
  sh.getRange(row, 4, 1, 1).setNumberFormat('yyyy-mm-dd hh:mm'); // Last Sync with the time
}
// "1 / 4 (12/40 steps)": activities finished, plus steps done across that day's activities
function act_(sm, d) { const x = (sm.days || {})[d]; return x ? x.done + ' / ' + x.total + (x.stepsTotal ? ' (' + (x.steps || 0) + '/' + x.stepsTotal + ' steps)' : '') : ''; }
function score_(sm, d) { const x = (sm.days || {})[d]; return x && x.checked ? x.correct + ' / ' + x.checked : ''; }

/** The trainee (not trainer) who already uses this seat in Progress. */
function seatOwner_(ss, seat, trainers) {
  const sh = sheet_(ss, SHEETS.PROGRESS);
  const n = sh.getLastRow();
  if (n < 2) return null;
  const rows = sh.getRange(2, 1, n - 1, 3).getValues();
  for (let i = 0; i < rows.length; i++) {
    const e = String(rows[i][0]).trim().toLowerCase();
    if (Number(rows[i][2]) === Number(seat) && trainers.indexOf(e) < 0) return e;
  }
  return null;
}

/** The seat this email already has in Progress (0 if none). */
function seatOf_(ss, email) {
  const sh = sheet_(ss, SHEETS.PROGRESS);
  const row = findRow_(sh, email);
  return row ? Number(sh.getRange(row, 3, 1, 1).getValues()[0][0]) || 0 : 0;
}

function findRow_(sh, email) {
  const n = sh.getLastRow();
  if (n < 2) return 0;
  const col = sh.getRange(2, 1, n - 1, 1).getValues();
  for (let i = 0; i < col.length; i++) if (String(col[i][0]).toLowerCase() === email) return i + 2;
  return 0;
}

// ------------------------------------------------------------------ trainer functions (run from the editor)
function setup() {
  requireOwner_();
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  PropertiesService.getScriptProperties().setProperty('SHEET_ID', ss.getId());
  const set = sheet_(ss, SHEETS.SETTINGS);
  if (set.getLastRow() < 1) set.getRange(1, 1, 1, 3).setValues([['Setting', 'Value', 'Notes']]);
  // add any setting that is missing (keeps the values the trainer already typed)
  const have = set.getLastRow() > 1 ? set.getRange(2, 1, set.getLastRow() - 1, 1).getValues().map(function (r) { return String(r[0]).trim(); }) : [];
  SETTINGS_SPEC.forEach(function (r) { if (have.indexOf(r[0]) < 0) set.appendRow(r); });
  header_(set, 3);
  const ro = sheet_(ss, SHEETS.ROSTER);
  ro.getRange(1, 1, 1, ROSTER_HEAD.length).setValues([ROSTER_HEAD]); // row 1 is the header (adds Team to older sheets)
  header_(ro, ROSTER_HEAD.length);
  const pr = sheet_(ss, SHEETS.PROGRESS);
  pr.getRange(1, 1, 1, PROGRESS_HEAD.length).setValues([PROGRESS_HEAD]);
  header_(pr, PROGRESS_HEAD.length);
  pr.setFrozenRows(1);
  const st = sheet_(ss, SHEETS.STATE);
  if (st.getLastRow() < 1) st.getRange(1, 1, 1, 3).setValues([['Email', 'Updated (ms)', 'Saved lab state (JSON, split across cells)']]);
  header_(st, 3);
  st.hideSheet();
  const se = sheet_(ss, SHEETS.SESSIONS);
  if (se.getLastRow() < 1) se.getRange(1, 1, 1, 4).setValues([['Token', 'Email', 'Created', 'Expires']]);
  header_(se, 4);
  se.hideSheet();
  const ch = sheet_(ss, SHEETS.CHAT);
  if (ch.getLastRow() < 1) ch.getRange(1, 1, 1, CHAT_HEAD.length).setValues([CHAT_HEAD]);
  header_(ch, CHAT_HEAD.length);
  ch.setFrozenRows(1);
  const sb = sheet_(ss, SHEETS.SUBS);
  sb.getRange(1, 1, 1, SUBS_HEAD.length).setValues([SUBS_HEAD]); // row 1 is the header (column 14 now also marks MANUAL)
  header_(sb, SUBS_HEAD.length);
  sb.setFrozenRows(1);
  const rd = sheet_(ss, SHEETS.REDO);
  if (rd.getLastRow() < 1) rd.getRange(1, 1, 1, REDO_HEAD.length).setValues([REDO_HEAD]);
  header_(rd, REDO_HEAD.length);
  rd.setFrozenRows(1);
  const sa = sheet_(ss, SHEETS.SHARES);
  if (sa.getLastRow() < 1) sa.getRange(1, 1, 1, SHARE_HEAD.length).setValues([SHARE_HEAD]);
  header_(sa, SHARE_HEAD.length);
  sa.setFrozenRows(1);
  const cp = sheet_(ss, SHEETS.COPIES);
  if (cp.getLastRow() < 1) cp.getRange(1, 1, 1, COPY_HEAD.length).setValues([COPY_HEAD]);
  header_(cp, COPY_HEAD.length);
  cp.setFrozenRows(1);
  const lg = sheet_(ss, SHEETS.LOG);
  if (lg.getLastRow() < 1) lg.getRange(1, 1, 1, 4).setValues([['Time', 'Email', 'Event', 'Detail']]);
  header_(lg, 4);
  Logger.log('Setup complete. Sheet: ' + ss.getUrl() + '\nNext: Deploy > New deployment > Web app (Execute as: Me, Who has access: Anyone).');
}

/** Trainer: let a trainee sign in again on every device (e.g., after a lost phone or a typo in the seat). */
function signOutEverywhere(email) {
  requireOwner_();
  const ss = ss_();
  const sh = sheet_(ss, SHEETS.SESSIONS);
  const n = sh.getLastRow();
  if (n < 2) return;
  const rows = sh.getRange(2, 1, n - 1, 4).getValues();
  const cache = CacheService.getScriptCache();
  for (let i = rows.length - 1; i >= 0; i--) if (String(rows[i][1]).toLowerCase() === String(email).toLowerCase()) { cache.remove('TOK_' + rows[i][0]); sh.deleteRow(i + 2); }
}

// ------------------------------------------------------------------ helpers
function getSettings_(ss) {
  const sh = ss.getSheetByName(SHEETS.SETTINGS);
  const m = {};
  if (sh && sh.getLastRow() > 1) sh.getRange(2, 1, sh.getLastRow() - 1, 2).getValues().forEach(function (r) { m[String(r[0]).trim()] = r[1]; });
  const open = String(m['Lab Status'] || 'OPEN').trim().toUpperCase() !== 'CLOSED';
  const od = String(m['Open Days'] === undefined ? '' : m['Open Days']).trim().toUpperCase();
  const days = function (v) {
    const t = String(v === undefined ? '' : v).trim().toUpperCase();
    return t === 'ALL' ? Array.from({ length: 15 }, function (_, i) { return i + 1; }) : t.split(/[\s,;]+/).map(Number).filter(function (n) { return n >= 1 && n <= 15; });
  };
  return {
    open: open,
    openDays: open ? days(od) : [],
    assess: !open ? false : { YES: true, NO: false }[String(m['Assessment Active'] || '').trim().toUpperCase()] === undefined ? null : String(m['Assessment Active']).trim().toUpperCase() === 'YES',
    shareDays: days(m['Answer Sharing']),
    teamProject: String(m['Assessment Team Project'] || '').trim().toUpperCase() === 'YES',
    examUrl: String(m['Post-Test Sheet URL'] || '').trim(),
    requireRoster: String(m['Require Roster'] || 'NO').trim().toUpperCase() === 'YES',
    trainers: String(m['Trainer Emails'] || '').split(',').map(function (x) { return x.trim().toLowerCase(); }).filter(String),
  };
}

function rosterEntry_(ss, email) {
  const sh = ss.getSheetByName(SHEETS.ROSTER);
  if (!sh || sh.getLastRow() < 2) return null;
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 5).getValues();
  for (let i = 0; i < rows.length; i++) {
    if (String(rows[i][0]).trim().toLowerCase() === email) {
      return { name: String(rows[i][1] || '').trim(), seat: Number(rows[i][2]) || 0, allowed: String(rows[i][3] || 'YES').trim().toUpperCase() !== 'NO', team: String(rows[i][4] || '').trim() };
    }
  }
  return null;
}

function log_(ss, email, event, detail) { sheet_(ss, SHEETS.LOG).appendRow([new Date(), email, event, detail]); }
function maskEmail_(email) { const p = email.split('@'); return p[0].slice(0, 2) + '*'.repeat(Math.max(1, p[0].length - 2)) + '@' + p[1]; }
function esc_(s) { return String(s).replace(/[<>&"]/g, ''); }
function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sheet_(ss, name) { return ss.getSheetByName(name) || ss.insertSheet(name); }
function header_(sh, cols) { sh.getRange(1, 1, 1, cols).setFontWeight('bold').setFontColor('#FFFFFF').setBackground('#1F3864').setWrap(true); }
function ss_() {
  const id = PropertiesService.getScriptProperties().getProperty('SHEET_ID');
  if (!id) throw new Error('The lab sync is not set up yet. Trainer: run the setup function first.');
  return SpreadsheetApp.openById(id);
}
function requireOwner_() {
  const active = Session.getActiveUser().getEmail();
  if (!active || active !== Session.getEffectiveUser().getEmail()) throw new Error('This function can only be run by the trainer from the Apps Script editor.');
}
