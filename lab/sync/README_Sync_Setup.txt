CTM VIRTUAL LAB — PROGRESS SYNC: SETUP GUIDE (trainer)
======================================================

WHAT IT DOES
  • Trainees sign in to the CTM Virtual Lab with their email. A 6-digit code is emailed to them
    (no passwords, no accounts to create).
  • Their progress (steps done, worksheets, evidence, notes, command log) is saved to YOUR Google
    Sheet and restored automatically when they sign in on any other computer.
  • You see everyone's progress live in the "Progress" tab.
  • Without internet the lab keeps working and saves on the computer; it uploads when back online.

FILES
  lab/sync/Code.gs ............ the Apps Script code (paste it into the Sheet's Apps Script project)
  lab/src/sync.config.json .... where the web app URL goes, so the lab knows where to save

----------------------------------------------------------------
STEP 1 — CREATE THE SHEET AND SCRIPT
  1. https://sheets.google.com → blank spreadsheet → name it:  CTM Virtual Lab — Progress
  2. Extensions > Apps Script. Name the project:  CTM Virtual Lab Sync
  3. Delete the sample code, paste the whole lab/sync/Code.gs, Save.

STEP 2 — RUN SETUP
  1. Choose  setup  in the function dropdown, click Run, approve the permissions
     (Advanced > Go to CTM Virtual Lab Sync (unsafe) > Allow). It asks to "send email as you" for the codes.
  2. The Sheet now has: Settings, Roster, Progress, Sync Log (State and Sessions are hidden).

STEP 3 — SETTINGS TAB
  Lab Status ...... OPEN (CLOSED stops sign-ins; saved progress is kept)
  Require Roster .. NO  (YES = only emails in the Roster tab can sign in)
  Trainer Emails .. your email(s), comma-separated. Trainer accounts see every day unlocked,
                    so you can demonstrate Day 3 or Day 4 before trainees reach it.
  Open Days ....... which days' ACTIVITIES trainees can do right now:  2   or  2,3   or  ALL.
                    Empty = all Activities closed. Practice missions and the Workspace are ALWAYS open,
                    also offline without signing in. Change it on the training day; open labs pick it up
                    within a minute (no redeploy). Lab Status CLOSED also closes every Activity.
                    Activities also need an online sign-in (Roster email), and the usual rule still applies:
                    Day 3 opens for a trainee only after they finish Day 2.
  (Sheet made before Open Days existed? Paste the new Code.gs and run  setup  again: it adds the
   missing row and keeps your other values.)

STEP 4 — ROSTER TAB (recommended): YOU ASSIGN THE SEATS
  Email | Full Name | Seat | Allowed (YES/NO)
  e.g.  ana.reyes@gmail.com | Ana Reyes | 1 | YES
  Trainees type only their full name and email. They never type a seat.
  • Listed with a seat (1–40): the lab uses THIS seat and THIS name.
  • Not listed: the lab gives them the lowest free seat (one not used by another trainee and not
    reserved in the Roster) and keeps it for them on every sign-in.
  • Use each seat once. Fill the Roster BEFORE trainees first sign in: changing a trainee's seat later
    gives them new lab hosts (new IPs, PIDs, findings), so their earlier worksheet answers no longer match.
  • Trainer Emails never take a seat away from a trainee.

STEP 5 — DEPLOY
  1. Deploy > New deployment > gear > Web app.  Execute as: Me.  Who has access: Anyone.
  2. Copy the Web app URL (ends with /exec).

STEP 6 — CONNECT THE LAB
  1. Open lab/src/sync.config.json and paste the URL:   { "url": "https://script.google.com/macros/s/…/exec" }
  2. Rebuild:  cd lab  →  npm run build  (web)  and  npm run dist:win  (portable .exe)
  3. Give trainees the new .exe / web link. The sign-in screen now asks for name and email only;
     the lab shows their seat after they sign in.
  (To test without rebuilding: open the web lab with  ?sync=<your /exec URL>  at the end of the link.)

----------------------------------------------------------------
A NEW BATCH (another class, kept fully separate)
  Each batch has its OWN Sheet and its own /exec URL, so rosters, seats (1-40 again), progress, submissions,
  teams and chat never mix. Batch 1's Sheet and URL do not change.
  1. Make a new blank Sheet (e.g. "CTM Virtual Lab - Progress - Batch 2"), then do STEPS 1-5 above in it
     (paste the same Code.gs, run setup, Settings, Roster, deploy). Set Require Roster = YES and fill the
     Roster first, so only Batch 2 emails can sign in there.
  2. Put its /exec URL in lab/src/sync.config.json, in the Batch 2 entry:
       { "batches": [ { "id": "b1", "name": "Batch 1", "url": "<Batch 1 URL, unchanged>" },
                      { "id": "b2", "name": "Batch 2", "url": "<new /exec URL>" } ] }
     then  npm run publish:web  (no new .exe needed).
  3. Give Batch 2 this link:   https://vervanttechlab.github.io/ctm-virtual-lab/?batch=b2
     The computer remembers the batch. The sign-in screen also shows "Your batch" (default Batch 1), which is how
     .exe users pick Batch 2. The plain link stays Batch 1, so Batch 1 trainees change nothing.
  4. You (trainer): menu (=) > Batch: switch between batches. Each batch has its own sign-in on your computer;
     the Trainer board and Class report show only the batch you are in (its name is on the board).
  Both Sheets send codes from your Gmail and share its daily email limit.

UPDATING Code.gs LATER: Deploy > Manage deployments > Edit > Version: New version > Deploy (URL stays).

----------------------------------------------------------------
THE PROGRESS TAB (one row per trainee)
  Email · Full Name · Seat · Last Sync · Highest Day Unlocked
  Day 2/3/4 Activities ...... finished / total   (finished = every step done + "Check my answers" used)
  Day 2/3/4 Checked Score ... correct / checked answers from the lab's automatic checks (a practice guide;
                              you still make the competency judgement)
  Practice Missions Done · Commands Run · Current Mission

SUBMISSIONS AND THE TRAINER BOARD (Code.gs of 12 Nov 2026 or later)
  Trainees press "Submit" (bottom right of an activity) to turn the activity in. Each attempt is one row in the
  Submissions tab: time, email, name, seat, day, activity, attempt, auto score / max, your verdict and feedback.
  The submitted work (answers, steps, evidence with notes, commands with outputs) is stored in the cells after
  column N. A trainee can submit again; the latest attempt counts and every attempt is kept.
  Trainer board: sign in with a Trainer Email > menu (☰) > Trainer board (or the side menu). Pick a day:
    one row per trainee, one column per activity. NEW = waiting for your verdict, C = Competent,
    NYC = Not Yet Competent, REDO = returned to the trainee, ×2 = attempts, LATE = sent while Activities were closed.
    Click a score: the answers are checked again on the trainee's own seat (a score that differs from the one the
    lab sent is shown in red), with the steps, evidence and commands. Choose Competent / Not Yet Competent, write
    feedback, Save (or Save & next). "Return for redo…" sends a note; the trainee sees it in the lab and the
    activity shows REDO until they submit again. The Redo tab keeps every request (OPEN / DONE / CANCELLED).
    "Grade next" opens the oldest submission without a verdict. "Download grades (CSV)" = all days, latest attempts.
  Trainees see your verdict and feedback within a minute (a notice, the Day page and My progress).
  UPDATE: paste the new Code.gs, run setup once (adds the Submissions and Redo tabs), deploy a new version.
  With an older Code.gs the lab hides the Submit button and the board says "Unknown action".

MONITORING TRAINEES AND THE ACTIVITY LOG (Code.gs of 12 Nov 2026, monitoring update)
  The Trainer board updates itself every minute. Under each name: a green dot + "Online · <activity>" when the
  trainee is in the lab now, else "Active 12 min ago". A cell like "3/10 steps · 4 ans" = work not submitted yet
  (steps done, answers typed so far); the green dot = they are working on it right now. "N online now" is on top.
  Click a name (or a "steps" cell) to open the trainee page:
    Days        every day at a glance: lesson parts read, videos, each practice (D1-D3) and activity with its status.
    Live work   one mission as it is now (saved about 3 seconds after each change): answers re-checked on the
                trainee's seat, steps with the date and time each was done, evidence, every command with its output.
    Activity log  everything they did with its date and time, newest first: sign-ins, lessons, videos, missions
                started, steps done, commands, evidence, answer checks, finished missions, submissions, your grades.
                Filter: All / Accomplished / Lessons & videos / Commands & evidence / Sign-ins, and by day.
    "Download activity log (CSV)" = this trainee's full log with Date and Time columns.
  On the board, "Activity log (CSV)…" downloads the whole class (one day or all days):
    Accomplishments summary  one row per trainee and mission: started, steps done, answer checks and last score,
                             finished, submitted, attempts, verdict, graded, each with its date and time.
    Accomplished events      one row per step done, answer check, finished mission, submission and grade.
    Full activity log        all of the above plus sign-ins, lessons, videos, commands and evidence.
  Times are recorded from the lab update of 12 Nov 2026 on. Steps, answer checks and finished missions done
  before that have no recorded time (commands, evidence, videos and missions started keep the time they had).
  UPDATE: paste the new Code.gs and deploy a new version (no setup needed; no new tabs).

CLASS REPORT (trainer accounts only: menu ☰ > Class report, or the button on the Trainer board)
  Sign in to the online lab with an email listed in Settings > Trainer Emails. Pick a day to see, for every trainee:
    First sign-in · Last active · Videos watched · Practice started (and done) · Activities started (and done)
    Status: Not signed in · Signed in, not started · Following the demos · Doing activities · Day finished
  "Following the demos" = opened a demo video or worked on a practice mission of that day.
  Roster trainees who never signed in are listed as "Not signed in". Trainer accounts are not listed.
  Refresh reloads the numbers; "Download CSV (all days)" saves the whole class for Excel / Google Sheets.
  Videos watched is counted from the lab update of 7 Nov 2026 on (older video views were not recorded).
  NEEDS the Code.gs of 7 Nov 2026 or later: paste it and deploy a new version (see UPDATING Code.gs above).
  With an older Code.gs the report says "Unknown action".

TEAMS: TEAM ROOMS, LIVE TEAM CHAT AND ANSWER SHARING (update of 17 Nov 2026)
  Teams help trainees help each other. Each team has one room in the lab (the "👥 Team" button; trainers:
  "👥 Teams") with three tabs:
    Chat ......... the team's private chat. New messages arrive within about 2 seconds while the room is
                   open ("Ana is typing…" shows too), and as a notice and a red badge while it is closed.
                   Max 500 characters, one message per 1.5 seconds.
    Members ...... everyone in the team, online or not, and the activity each one is on.
                   Online = used the lab in the last 2–3 minutes.
    Shared ....... the answers members share with the team (see ANSWER SHARING).
  Announcements from a trainer are pinned at the top of every team room (no separate chat any more).
  Trainers pick any team's room from the list at the top, read and post there, and tick
  "📣 Announce to every team" to post an announcement. "Hide" on a message removes it for everyone
  (it stays in the Chat tab, marked Hidden = YES). Every message is kept in the Chat tab.

  REARRANGING TEAMS: Trainer board > "👥 Teams" (or the side menu). Drag a trainee to another team, or use
  "Move to" on their card; "+ New team" adds a team; click a team name to rename it. "Balance" puts the class
  into N teams that mix trainees who are ahead with trainees who need help (sorted by activities finished,
  dealt 1, 2, 3, 3, 2, 1…). Nothing changes until you press Save. Save writes the Roster tab, column E "Team"
  (a trainee who is not in the Roster yet gets a row); trainees see their new team within seconds.
  You can still type teams into Roster column E by hand: the lab picks that up within a minute.

  ANSWER SHARING: Settings > "Answer Sharing" = the days on which sharing is allowed, e.g. 2 or 2,3 or ALL.
  Empty = off (for example on assessment days).
    • A trainee ticks "🤝 Share my answers with <team>" above an activity's worksheet. Teammates then see
      "Shared by <name>" there and in the Shared tab, and can open the answers (always the latest saved ones).
    • "Copy N answers into my worksheet" puts them in the teammate's worksheet. Answers that depend on the seat
      (each seat has its own hosts and evidence, e.g. Activity N.4) are NOT copied: the lab sees they are right
      on the sharer's seat but not on the copier's, marks them "YOUR SEAT DIFFERS", and the trainee finds them
      on their own seat. The trainee still presses Check my answers and submits their own work.
    • Every copy is recorded in the Copies tab (time, who, team, activity, copied from, number of answers) and
      shows as ⧉ COPIED on the Trainer board (hover for from whom) and in the submission.
    • The Shares tab lists who shares which activity (ON / OFF). Trainers can open shared answers but do not
      share or copy. Only members of the same team see a share; a trainee who moves team takes it along.
  UPDATE: paste the new Code.gs, run setup once (adds the "Answer Sharing" setting and the Shares and Copies
  tabs), and deploy a new version. Until then the lab says "The team room is not switched on yet".

DAY LOCKING (built into the lab)
  Day 2 is always open. Day 3 unlocks when all Day 2 activities are finished; Day 4 after Day 3.
  The Workspace (free practice) is always open. Trainer Emails see every day.

TROUBLESHOOTING
  • "Seat N is already used": the Roster gives this trainee a seat that another email already uses.
    Check the Progress/Roster tabs and give one of them a different seat.
  • "All 40 seats are taken": every seat is used or reserved. Remove unused Roster/Progress rows.
  • Code email not received: check Spam; wait a minute and press "Change details or resend" (max 3 per 10 min).
  • A trainee must sign in again on every device: run  signOutEverywhere("their@email")  from the editor.
  • "Offline: saved on this PC, will retry" in the lab: no internet; nothing is lost, it uploads later.
  • Gmail quota: personal Gmail sends about 100 emails/day — enough for a class (one code per new device).

POST-TEST STATUS, SCORES AND RETAKE (13 Dec 2026)
  Settings > "Post-Test Sheet URL" = the link of this batch's Post-Test Sheet (same Google account as this script).
  - Trainees see on Day 10: opens soon, open, in progress or submitted with the date and time. Never a score.
  - Trainer: Class report > Day 10 · Post-Test shows who passed, who has not taken it yet, the scores and the rule problems.
  - Allow retake (Class report) gives one trainee one new attempt. The old result row moves to the "Previous Attempts"
    tab of the Post-Test Sheet. The trainee can start only while Exam Status is OPEN.
  UPDATE: paste the new Code.gs, run setup once (adds the setting), paste the link, then Deploy > Manage deployments >
  Edit > New version. The URL stays the same. The Post-Test script itself does not change.

TEAM PROJECT FOR DAY 11-15 (13 Dec 2026)
  Trainer board > "Make it a team project" (or Settings > "Assessment Team Project" = YES). Teams = Roster column E.
  - One member submits a task; every teammate gets a linked row in Submissions (column 14 = TEAM, who submitted).
  - Your verdict on that work goes to every member who has submitted at least one task. The others get it after they do.
  - Return for redo reopens the task for the whole team. A verdict on a teammate's own cell is for that member only.
  - Teams page: who submitted each task, the results, and who still needs a task of their own.
  UPDATE: paste the new Code.gs, run setup once, then Deploy > Manage deployments > Edit > New version.
