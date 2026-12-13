"""day11_docs.py - Day 11-15 Institutional Assessment (one block): Student Handout (the lab's Lesson page) and Student Activities (candidate's task book).
Usage: python -X utf8 -I day11_docs.py, then export both .docx to PDF. Contains no answers: the evidence is different for every seat.
The assessor guide (model answers, oral questions) is trainer only: lab/trainer/ (git-ignored), never here.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from daydocs import Builder, header_block, TPL_ACT, TPL_HO, REPO  # noqa: E402

DAY = '11–15'
OUT = os.path.join(REPO, 'Day_11-15_Institutional_Assessment')
TITLE = 'Institutional Assessment'
SUB = 'One guided shift in a Security Operations Center: receive, assess, check, verify, follow up and escalate'
UNIT = 'CS-ICT251101 Monitor and Report Cyber Threats'
COVERAGE = 'Elements 1–5: Performance Criteria 1.1–5.4 (Days 5–9, with alert reporting)'

TASKS = [  # no, name, PC, minutes, files, goal, steps [(do, see)], submit, criteria
    ('1', 'Receive Alerts and Reports', '1.1–1.3', 25, 'alert_queue.csv, incident_reports.txt',
     'Check the alert queue and two reports, and find what must be handled first.',
     [('Read section S1 of the SOP: grep -A12 "^S1 " ~/assessment/soc_sop.txt', 'The rules for waiting time, red flags and reports'),
      ('Open the queue: cat ~/assessment/alert_queue.csv', '5 alerts with received time, severity, status and acknowledged time'),
      ('Look at the rule names. Which one is a red flag (S1.2)?', 'One alert about ransomware or a virus'),
      ('For each acknowledged alert: acknowledged time − received time. Compare it with the limit in S1.1.', 'One alert that waited too long'),
      ('Read the reports: cat ~/assessment/incident_reports.txt', 'R-1 and R-2, with the channel and what the person said'),
      ('Fill in the Task 1 worksheet, press Save and check for blanks, then Submit.', '"8 of 8 answers filled in"')],
     ['Found the red flag alert and the affected computer', 'Found the late alert and its waiting time', 'Gave safe first advice to the user', 'Chose the right next step for both reports']),
    ('2', 'Assess Alerts and Issue a Ticket', '1.4–1.5', 30, 'alert_details.csv, asset_inventory.csv, ticket_template.txt',
     'Classify three alerts, set their priority, and issue a ticket only when the SOP requires one.',
     [('Read section S2: grep -A14 "^S2 " ~/assessment/soc_sop.txt', 'Detection, threat and priority rules'),
      ('Read the alerts: cat ~/assessment/alert_details.csv', 'B-1, B-2 and B-3 with their details'),
      ('For each alert ask: did it happen, was it stopped, or was it harmless?', 'Confirmed, Blocked or False positive'),
      ('Find the tier: cat ~/assessment/asset_inventory.csv', 'The tier in column 4'),
      ('Match the threat level with the tier in the table of S2.3.', 'P1 to P4, or None for a false positive'),
      ('Write one ticket for the confirmed alert. Use the facts from the alert details.', 'A ticket another analyst can act on'),
      ('Save and check for blanks, then Submit.', '"17 of 17 answers filled in"')],
     ['Classified the three alerts correctly', 'Set the correct threat level and priority', 'Issued a ticket only for the confirmed alert', 'Ticket has facts, not guesses, and no unneeded personal data (RA 10173)']),
    ('3', 'Check the Security Solution', '2.1–2.3', 25, 'coverage.csv, health.csv, policy.csv',
     'For four computers, find out if the antivirus is installed, operational and allowed to clean.',
     [('Read section S3: grep -A11 "^S3 " ~/assessment/soc_sop.txt', 'The checks for installed, operational and policy'),
      ('In PowerShell: Import-Csv assessment\\coverage.csv | Format-Table', 'Installed or Not installed for 4 computers'),
      ('Import-Csv assessment\\health.csv | Format-Table. Check every column, one computer at a time.', 'Service, real-time, last check-in and signature date'),
      ('Import-Csv assessment\\policy.csv | Format-List', 'The action number and any excluded folder'),
      ('Write each computer to report and the exact value that failed.', 'A short note for the Shift Lead'),
      ('Save and check for blanks, then Submit.', '"17 of 17 answers filled in"')],
     ['Found the computer without the antivirus', 'Found the computer that is not operational', 'Found the policy that cannot clean', 'Reported only the computers with a problem, with the reason']),
    ('4', 'Check and Verify by Hand', '3.1–3.4', 40, 'samples/, detections.csv, threat_intel.txt, known_good.txt, actions.csv',
     'Verify three detections by hash, check if each action worked, then update and scan your own infected workstation.',
     [('Read section S4: grep -A10 "^S4 " ~/assessment/soc_sop.txt', 'The order of the checks'),
      ('Compute the hashes: sha256sum ~/assessment/samples/*', 'One long value per sample'),
      ('Compare them with the console: cat ~/assessment/detections.csv', 'Same or different, for each sample'),
      ('Same hash? Look it up: cat ~/assessment/threat_intel.txt and cat ~/assessment/known_good.txt', 'In the malicious list, the good list, or neither'),
      ('Check the actions: cat ~/assessment/actions.csv', 'Event ID, and if the file is still present'),
      ('On Windows: Update-MpSignature, then Start-MpScan -ScanType FullScan', 'Two [lab] lines: the new version, then the finished scan'),
      ('Get-MpThreatDetection | Sort-Object InitialDetectionTime -Descending | Select-Object -First 1 | Format-List InitialDetectionTime, Resources, ActionSuccess', 'The newest detection only'),
      ('Confirm the version: Get-MpComputerStatus | Format-List AntivirusSignatureVersion', 'The version after the update'),
      ('Save and check for blanks, then Submit.', '"10 of 10 answers filled in"')],
     ['Computed and compared the hashes', 'Gave the correct verdict for each sample', 'Checked if each action really worked', 'Updated the signatures before the full scan', 'Recorded the true result of the scan']),
    ('5', 'Follow Up the Cases', '4.1–4.2', 25, 'cases.csv, replies.txt, scan_log.csv',
     'Decide the next step of three cases, write one clear message, and find the failed actions in the scan log.',
     [('Read section S5: grep -A10 "^S5 " ~/assessment/soc_sop.txt', 'Next steps and the list of failed events'),
      ('cat ~/assessment/cases.csv and cat ~/assessment/replies.txt', 'What was done, and what each stakeholder said'),
      ('Write a message to the person whose case you can close: what was found, what was done, what to do now.', 'Two or three sentences without technical terms'),
      ('Read the log: cat ~/assessment/scan_log.csv', '6 lines'),
      ('Show the failures: grep -E ",(1118|1119|1002|1005|2001)," ~/assessment/scan_log.csv', 'Fewer lines'),
      ('Save and check for blanks, then Submit.', '"7 of 7 answers filled in"')],
     ['Chose the correct next step for the three cases', 'Message is clear, complete and polite, without a password', 'Found every failed action and nothing else']),
    ('6', 'Escalate the Failed Actions', '4.3', 25, 'scan_log.csv, asset_inventory.csv, call_log.txt, escalation_template.txt',
     'Send each failed action to the right authority, and write a complete record for the most urgent one.',
     [('Read section S6: grep -A12 "^S6 " ~/assessment/soc_sop.txt', 'Rules E1 to E4 and the response times'),
      ('Show the failures again, and find the tier of each computer in asset_inventory.csv.', '3 failures and their tiers'),
      ('For each failure, check E1 first, then E2, E3, E4. Stop at the first rule that fits.', 'One rule and one authority for each failure'),
      ('cat ~/assessment/call_log.txt', 'The computer you called about, and the time'),
      ('Write the record with ~/assessment/escalation_template.txt. Follow-up time = time called + response time.', 'A record that lets the authority decide'),
      ('Save and check for blanks, then Submit.', '"15 of 15 answers filled in"')],
     ['Applied the rules in order', 'Chose the correct authority for each failure', 'Record states what failed, the impact and what is needed', 'Correct response and follow-up time']),
    ('7', 'Report the Threat Activity', '5.1–5.4', 40, 'threats.csv, timeline.csv, traffic_log.csv, approved_addresses.txt, asset_inventory.csv',
     'Find how a threat got in, where it spread and what went out, then report it to the right owners.',
     [('Read section S7: grep -A19 "^S7 " ~/assessment/soc_sop.txt', 'Who to notify; what spread, ingress and egress mean'),
      ('cat ~/assessment/threats.csv. Check severity AND status with rule S7.1.', 'T-1 to T-4'),
      ('Find the owner of each computer you must report: cat ~/assessment/asset_inventory.csv', 'The owner under "stakeholder" (column 5)'),
      ('Read from top to bottom: cat ~/assessment/timeline.csv', 'How it got in, what it added, each logon to another computer'),
      ('cat ~/assessment/traffic_log.csv and cat ~/assessment/approved_addresses.txt', 'Who sent data to whom, MB, Allowed or Blocked; 2 approved addresses'),
      ('Write the report to the owner in plain words.', 'What happened, which computers, what went out, what to do now'),
      ('Save and check for blanks, then Submit.', '"14 of 14 answers filled in"')],
     ['Notified the owners of confirmed High and Critical threats only', 'Reported the spread and lateral movement correctly', 'Reported the ingress and egress correctly', 'Identified the exploitation and the installation behavior', 'Report is clear, complete and without a password']),
]
PRACTICE = [
    'TESDA Competency Standards — Cyber Threat Monitoring Level I (ICT Sector), unit CS-ICT251101, Elements 1–5 and Evidence Guide.',
    'NIST SP 800-61 Rev. 3, Incident Response Recommendations and Considerations for Cybersecurity Risk Management.',
    'Microsoft Learn — Microsoft Defender Antivirus event IDs and PowerShell cmdlets.',
    'Republic Act No. 10173 (Data Privacy Act of 2012) and Republic Act No. 10175 (Cybercrime Prevention Act of 2012).',
]


def widths(t, parts):
    """Set a cloned table's column widths as shares of its total width."""
    from docx.oxml.ns import qn
    cols = t.find(qn('w:tblGrid')).findall(qn('w:gridCol'))
    total = sum(int(c.get(qn('w:w'))) for c in cols)
    ws = [str(round(total * x)) for x in parts]
    for c, w in zip(cols, ws): c.set(qn('w:w'), w)
    for tr in t.findall(qn('w:tr')):
        for tc, w in zip(tr.findall(qn('w:tc')), ws):
            el = tc.find(qn('w:tcPr') + '/' + qn('w:tcW'))
            if el is not None: el.set(qn('w:w'), w); el.set(qn('w:type'), 'dxa')


def handout():
    b = Builder(TPL_HO, DAY, 'Handout', '', TITLE)
    header_block(b, 0, 1, DAY, 'Handout', TITLE, SUB, UNIT, COVERAGE)
    b.h1('Learning Objectives')
    b.p('In this assessment, you show that you can:')
    b.numbered(['Receive alerts and reports, and act on a red flag first (PC 1.1–1.3).', 'Assess an alert and issue a ticket when it is confirmed (PC 1.4–1.5).',
                'Check if the security solution is installed, operational and able to clean (PC 2.1–2.3).', 'Verify a detection and an action by hand, update and scan (PC 3.1–3.4).',
                'Follow up cases and escalate failed actions to the right authority (PC 4.1–4.3).', 'Report the activity of a threat to the right owners (PC 5.1–5.4).'])

    b.h1('1. How the Assessment Works')
    b.p('You are the Tier 1 analyst on the morning shift of Bayanihan Savings Cooperative, a fictional company. You do seven tasks '
        'that follow the work of a real shift. Tasks 1 to 6 use what you practised on Days 5–9. Task 7, alert reporting, is reviewed in part 5 of this handout. Read this page before you start.')
    b.table(4, [[f'{no}. {name}', f'{mins} minutes · PC {pc}'] for no, name, pc, mins, *_ in TASKS] + [['Oral questions', 'About 5 minutes with your trainer']], header=['Task', 'Time and Criteria'])
    b.box(3, ['NOTE — What is guided, and what is not',
              'Every step tells you what to type and what you should see. The decision is yours: the lab does not show if an answer is right or wrong. '
              'Your files are different from the files of your classmates, so their answers will not fit yours.'])
    b.h2('For every task, do this')
    b.numbered(['Read the situation and the goal.', 'Do the steps in order. Use the Hint button to see the command.', 'Compare your screen with "You should see". If it is different, read the command again.',
                'Fill in the worksheet in the Lab Notebook.', 'Pin your important outputs as evidence.', 'Press Save and check for blanks, then Submit.'])
    b.h2('Rules')
    b.bullets(['Work alone. Do not share answers in the team chat.', 'You may read your Day 5–9 handouts and the SOP in ~/assessment/soc_sop.txt.', 'Ask your trainer if the lab has a problem. Your trainer can explain an instruction, but not an answer.',
               'Never type a password or OTP into an answer.'])

    b.h1('2. Review: Receive and Assess (Tasks 1 and 2)')
    b.p('A red flag is handled first, even if it is at the bottom of the queue. After that, ask three questions about each alert.')
    b.table(2, [['Did the harmful activity happen?', 'Confirmed', 'A program ran, a logon succeeded, data left'], ['Was it a real attempt that was stopped?', 'Blocked', 'Denied, or quarantined before it ran'],
                ['Was the activity harmless?', 'False positive', 'An approved tool with the vendor\'s hash']], header=['Question', 'Answer', 'Example'])
    b.p('Priority comes from two facts together: how dangerous the threat is, and how important the computer is (its tier). Only a confirmed alert gets a ticket.')

    b.h1('3. Review: Check and Verify (Tasks 3 and 4)')
    b.p('A security solution protects a computer only when three things are true: it is installed, it is operational, and its policy can clean the threat. One failed check is enough to report the computer.')
    b.table(2, [['1', 'Compare the hash of the file with the hash in the console', 'Different = hash mismatch, stop'], ['2', 'Look the hash up in both lists', 'Malicious, known good, or unknown'],
                ['3', 'Check the event and the file', 'Event 1117 AND the file is gone = verified']], header=['Step', 'Check', 'Result'])
    b.box(6, ['TIP — Update first, then scan', 'An infected computer with old signatures may not find a new threat. Update the signatures first, then run a full scan, then check the result yourself.'])

    b.h1('4. Review: Follow Up and Escalate (Tasks 5 and 6)')
    b.p('A case is closed only when the stakeholder confirms that the problem is gone. Use plain words: what was found, what was done, and what to do now.')
    b.table(5, [['E1', 'Ransomware that affects a Tier 1 asset', 'Chief Information Security Officer (CISO)', '15 min'], ['E2', 'Any other failed action on a Tier 1 asset', 'Information Security Manager', '30 min'],
                ['E3', 'The security solution itself failed (1005, 2001)', 'Security solution vendor', 'Next business day'], ['E4', 'Any other failed action', 'IT Department Manager', '120 min']], header=['Rule', 'When', 'Escalate To', 'Response'])
    b.p('Check the rules in order. The first rule that fits decides. For example, a failed update is normally E3, but on a Tier 1 server it is E2.')

    b.h1('5. Review: Report the Threat Activity (Task 7)')
    b.p('A good report answers four questions about a threat. Read the timeline and the traffic log slowly, one line at a time.')
    b.table(2, [['How did it get in?', 'Exploitation', 'A harmful email attachment or a weak web application'], ['What did it add?', 'Installation', 'A scheduled task that starts it again every day'],
                ['Where did it go?', 'Spread and lateral movement', 'A logon from one computer to another that succeeded'], ['What came in and went out?', 'Ingress and egress', 'A file from outside; data sent to an outside address']], header=['Question', 'Term', 'Example'])
    b.p('Notify the owner only when the threat is confirmed and its severity is High or Critical. A denied logon, blocked traffic, and approved work or addresses are not part of the incident.')

    b.h1('6. Your Result')
    b.table(4, [['Competent', 'You met every Performance Criterion in all seven tasks and the oral questions'], ['Not Yet Competent', 'One or more criteria need more evidence. Your trainer tells you which task to redo, and you can submit it again']], header=['Result', 'Meaning'])
    b.p('This result covers unit CS-ICT251101, Monitor and Report Cyber Threats.')
    b.h1('References')
    b.bullets(PRACTICE)
    b.save(os.path.join(OUT, 'Day11-15_Student_Handout.docx'))


def activities():
    b = Builder(TPL_ACT, DAY, 'Activities', '', TITLE)
    header_block(b, 0, 1, DAY, 'Activities', TITLE, SUB, UNIT, COVERAGE)
    b.table(2, [['', '', '']], header=['Trainee Name', 'Batch / Section', 'Date'])
    b.h1('Assessment Overview')
    b.table(3, [[no, name, 'Individual (hands-on)', f'{mins} min', files] for no, name, _, mins, files, *_ in TASKS], header=['No.', 'Task', 'Type', 'Time', 'Files (lab: ~/assessment)'])
    b.box(4, ['CAUTION — Assessment Rules', '▸ Work alone. Your evidence is different from your classmates\' evidence.', '▸ Work only in the CTM Virtual Lab. Never scan or test a real system.',
              '▸ Use IDs, names and times exactly as they appear in your files.', '▸ Never write a password or OTP in an answer. Write only the personal data the case needs (RA 10173).'])
    for no, name, pc, mins, files, goal, steps, crit in TASKS:
        b.h1(f'Task {no} — {name}', new_page=True)
        b.table(5, [['Type', f'Individual (hands-on) · PC {pc}'], ['Time Allotment', f'{mins} min'], ['Objective', goal], ['Assets / Materials', f'{files}; soc_sop.txt (CTM Virtual Lab: ~/assessment/ and assessment\\)']])
        b.h2('Steps')
        widths(b.table(2, [[str(i + 1), d, s] for i, (d, s) in enumerate(steps)], header=['Step', 'Do This', 'You Should See']), [0.09, 0.56, 0.35])
        b.h2('My Notes')
        b.table(12, [['My notes: facts and reasons', '\n\n']] if no in ('4', '7') else [['Important facts from my files', '\n'], ['Why I decided this', '\n']])
        b.h2('Performance Criteria (Assessor Use)')
        b.table(7, [[c, '☐', '☐'] for c in crit], header=['Criteria', 'Yes', 'No'])
    b.h1('Assessment Result (Assessor Use)', new_page=True)
    b.table(7, [[f'Task {no} · {name} (PC {pc})', '☐', '☐'] for no, name, pc, *_ in TASKS] + [['Oral questions', '☐', '☐']], header=['Evidence', 'Yes', 'No'])
    b.p('This result covers unit CS-ICT251101, Monitor and Report Cyber Threats (Elements 1–5).')
    b.h2('Feedback to the trainee')
    b.table(12, [['What went well', '\n\n'], ['What to improve or redo', '\n\n'], ['Trainee signature / Date', '\n']])
    b.h2('Assessor Sign-off')
    b.table(18, [['☐ Competent', '', ''], ['☐ Not Yet Competent', '', '']], header=['Overall Result', 'Assessor Remarks', 'Assessor Signature / Date'])
    b.save(os.path.join(OUT, 'Day11-15_Student_Activities.docx'))


if __name__ == '__main__':
    handout(); activities()
