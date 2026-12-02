"""day06_docs.py - Day 6 Student Handout and Student Activities (content), built with daydocs.py.
Usage: python -X utf8 -I day06_docs.py   then   powershell -File tools/docx2pdf.ps1 -Docx <the two .docx>
Content follows TESDA CS-ICT251101 Element 1 (PC 1.4-1.5, Range of Variables 4: pre-identified criteria) and day06_data.py.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from daydocs import Builder, header_block, TPL_ACT, TPL_HO, REPO  # noqa: E402

DAY = 6
OUT = os.path.join(REPO, 'Day_06_Alert_Triage_and_Ticketing')
TITLE = 'Alert Triage and Ticketing'
SUB = 'Assessing alerts against pre-identified criteria and issuing a ticket upon confirmation of detection'
UNIT = 'CS-ICT251101 Monitor and Report Cyber Threats'
COVERAGE = ('Element 1 Check for alerts: Performance Criteria 1.4–1.5; Range of Variables: Pre-identified criteria (Threat, '
            'Detection, Routine); Required Knowledge 1.6 Log and detection management, 1.8 Security solution management '
            'application, 1.9 Security solution severity classifications, 1.11 Knowledge of attack framework')
OBJECTIVES = [
    'Explain the three pre-identified criteria in the Competency Standards: threat, detection and routine.',
    'Assess an alert step by step: routine check, detection, threat level, asset tier and priority (PC 1.4).',
    'Tell a true positive from a false positive or routine activity using evidence, not the rule name.',
    'Issue a complete incident ticket upon confirmation of detection, linking related alerts and reports (PC 1.5).',
    'Prioritize the work queue with a priority matrix and response targets.',
]
REFS = [
    'TESDA Competency Standards — Cyber Threat Monitoring Level I (ICT Sector), unit CS-ICT251101, Element 1 and Range of Variables 4.',
    'NIST SP 800-61 Rev. 3, Incident Response Recommendations and Considerations for Cybersecurity Risk Management.',
    'ITIL® 4 Incident Management practice (priority from impact and urgency).',
    'MITRE ATT&CK® Framework — attack.mitre.org.',
    'Republic Act No. 10173 (Data Privacy Act of 2012) and Republic Act No. 10175 (Cybercrime Prevention Act of 2012).',
]


def handout():
    b = Builder(TPL_HO, DAY, 'Handout', '', TITLE)
    header_block(b, 0, 1, DAY, 'Handout', TITLE, SUB, UNIT, COVERAGE)
    b.h1('Learning Objectives')
    b.p('At the end of this session, you should be able to:')
    b.numbered(OBJECTIVES)

    b.h1('1. From Receiving to Assessing')
    b.p('Yesterday you received alerts and reports and checked them for red flags (PC 1.1–1.3). Today you assess each one '
        'against pre-identified criteria (PC 1.4) and issue a ticket when the detection is confirmed (PC 1.5). This is called '
        'triage, the same word hospitals use when a nurse decides which patient the doctor sees first. In the lab you follow '
        'SOC-SOP-02 Alert Assessment and Ticketing (~/day6/soc_triage_sop.txt), always in this order:')
    b.numbered([
        'Routine — is it expected, approved activity? If yes, record it with its RT code and stop.',
        'Detection — what does the evidence show happened: confirmed, blocked, or a false positive?',
        'Threat — how dangerous is it: critical, high, medium or low?',
        'Asset — how important is the affected computer: Tier 1, 2 or 3?',
        'Priority and ticket — read the priority from the matrix, and issue a ticket if the detection is confirmed.',
    ])

    b.h1('2. The Pre-identified Criteria (Range of Variables)')
    b.p('The Competency Standards list three kinds of pre-identified criteria: routine, detection and threat. "Pre-identified" '
        'means they are written in the SOP before any alert arrives, so every analyst judges alerts the same way.')
    b.h2('Routine Criteria (check first)')
    b.table(4, [
        ['RT1', 'Security solution updates (Defender signatures, Wazuh rules)'],
        ['RT2', 'Internal vulnerability scans from SCAN-01 (10.10.1.60), Tuesday and Thursday 08:00–10:00'],
        ['RT3', 'External scan by the approved vendor from 198.51.100.23, Thursday 09:00–11:00 (CHG-1142)'],
        ['RT4', 'Backups by scbackup.exe (SafeCopy, signed)'],
        ['RT5', 'Work covered by an APPROVED change: same host, same person, inside the change window'],
        ['RT6', 'Agent keep-alive and health messages'],
    ], header=['Code', 'Routine Activity (SOC-SOP-02 STEP 1)'])
    b.h2('Detection Criteria')
    b.table(2, [
        ['Confirmed (true positive)', 'The malicious activity happened: the program ran, the logon succeeded, data left, files changed', 'Q-5001: 18 failed logons, then a successful one'],
        ['Blocked', 'A real attempt that a security solution stopped before it took effect', 'Q-5004: SQL injection answered with 403'],
        ['False positive', 'The alert fired, but the activity was not malicious', 'B-03: "impossible travel" through the company VPN'],
    ], header=['Detection', 'Meaning', 'Example from the Lab'])
    b.box(3, ['NOTE — Read the details, not only the rule name',
              'The rule name says what the tool suspected; the details say what happened. "Virus detected" can be IT\'s approved '
              'antivirus test (routine), and "Trojan quarantined" can be dangerous if the user restored it and ran it. Red flags '
              '(ransomware, PE infection) always count as Confirmed, even when one step was blocked.'])
    b.h2('Threat Criteria')
    b.table(2, [
        ['Critical', 'A red flag: ransomware or PE infection (SOC-SOP-01 Section C)', 'Mass rename to .lockd'],
        ['High', 'Confirmed compromise of an account or host, or sensitive data that left', 'Payroll file uploaded to a personal drive'],
        ['Medium', 'An attack attempt that was blocked or failed; malware quarantined before it ran', 'Trojan quarantined on download'],
        ['Low', 'Nuisance: unwanted apps (PUA), adware, internet noise blocked at the edge', 'PUA installer blocked'],
    ], header=['Threat Level', 'Meaning', 'Example'])

    b.h1('3. Asset Tiers and the Priority Matrix')
    b.p('The same threat matters more on a more important computer. The asset inventory (~/day6/asset_inventory.csv) gives every '
        'computer a tier. Always use the AFFECTED computer, not the device that raised the alert: a firewall alert about a '
        'marketing PC is about the marketing PC.')
    b.table(4, [['Tier 1', 'Business-critical: domain controller, core banking, payroll, servers, public website, internet firewall'],
                ['Tier 2', 'Business computers: staff workstations and laptops'],
                ['Tier 3', 'Low impact: isolated test and lab machines']], header=['Tier', 'Examples'])
    b.table(5, [['Critical', 'P1', 'P1', 'P1'], ['High', 'P1', 'P2', 'P2'], ['Medium', 'P2', 'P3', 'P3'], ['Low', 'P3', 'P4', 'P4']],
            header=['Threat', 'Tier 1', 'Tier 2', 'Tier 3'])
    b.bullets(['P1 — respond within 15 minutes and call the Shift Lead', 'P2 — within 1 hour', 'P3 — within 4 hours', 'P4 — next business day',
               'Priority is set for Confirmed and Blocked alerts; false positives and routine alerts get none.'])

    b.h1('4. Issuing the Ticket (PC 1.5)')
    b.p('A ticket is the official record of an incident in the ticketing system. The Competency Standards say a ticket is issued '
        'upon confirmation of detection, so blocked attempts, false positives and routine alerts are recorded in the shift log '
        'instead.')
    b.table(4, [
        ['T1', 'Confirmed → issue an incident ticket'],
        ['T2', 'One ticket per incident: link every alert and report about the same incident to it'],
        ['T3', 'Blocked → shift log with its priority (ticket only if the Shift Lead asks)'],
        ['T4', 'False positive → shift log, and request rule tuning'],
        ['T5', 'Routine → shift log with the RT code'],
    ], header=['Rule', 'What to Do'])
    b.table(4, [
        ['Ticket ID and title', 'INC-20261105-101 · "Ransomware activity on FIN-PC-03"'],
        ['Linked alerts and reports', 'Every alert ID and report ID about this incident'],
        ['Affected asset', 'Host, role and tier'],
        ['Category and priority', 'Ransomware / PE infection / Account compromise / Data leak / Malware · P1–P4'],
        ['Evidence', 'The facts that confirm the detection: counts, names, times'],
        ['Actions taken', 'What Level I already did, e.g. "user told to unplug the network cable"'],
        ['Assigned to and status', 'Shift Lead (P1), Tier 2 analyst (P2–P3), IT Helpdesk (P4) · New'],
    ], header=['Ticket Field', 'What to Write'])
    b.box(6, ['TIP — One incident, one ticket',
              'On FIN-PC-03 the EDR saw a mass rename (Q-5005), then a shadow copy deletion (Q-5011), and the user phoned the SOC '
              '(IR-01). That is one incident, so it gets one ticket with all three linked. Write facts, not guesses, and never put '
              'passwords or unnecessary personal data in a ticket (Data Privacy Act, RA 10173).'])

    b.h1('5. Common Triage Mistakes')
    b.bullets(['Trusting the rule name or the vendor severity without reading the details',
               'Forgetting the routine list and the change calendar (only APPROVED changes count)',
               'Using the tier of the device that raised the alert instead of the affected computer',
               'Opening a ticket for a blocked attempt, or several tickets for one incident',
               'Closing an incident ticket: Level I opens and hands over; it never closes'])

    b.h1('Key Terms')
    b.table(7, [
        ['Triage', 'Sorting alerts so that the most urgent real threats are handled first'],
        ['Pre-identified criteria', 'Rules written in the SOP in advance: routine, detection and threat'],
        ['True positive', 'An alert about something malicious that really happened (Confirmed)'],
        ['False positive', 'An alert that fired on harmless activity'],
        ['Asset tier', 'How important a computer is to the business (Tier 1 most important)'],
        ['Priority', 'How fast to respond (P1–P4), from threat × asset tier'],
        ['Change calendar', 'The list of approved planned work; it explains many "suspicious" alerts'],
        ['Ticket', 'The official record of one incident, with all linked alerts and reports'],
    ], header=['Term', 'Meaning'])
    b.h1('References')
    b.bullets(REFS)
    b.save(os.path.join(OUT, 'Day06_Student_Handout.docx'))


def criteria(b, items): b.table(7, [[c, '☐', '☐'] for c in items], header=['Criteria', 'Yes', 'No'])


def activity_head(b, no, name, typ, time, objective, assets):
    b.h1(f'Activity {no} — {name}', new_page=True)
    b.table(5, [['Type', typ], ['Time Allotment', time], ['Objective', objective], ['Assets / Materials', assets]])


def activities():
    b = Builder(TPL_ACT, DAY, 'Activities', '', TITLE)
    header_block(b, 0, 1, DAY, 'Activities', TITLE, SUB, UNIT, COVERAGE)
    b.table(2, [['', '', '']], header=['Trainee Name', 'Batch / Section', 'Date'])
    b.h1('Activities Overview')
    b.table(3, [
        ['6.1', 'Assess Alerts Against Pre-identified Criteria', 'Individual (hands-on)', '75 min', 'soc_triage_sop.txt, alert_details.csv, asset_inventory.csv (lab: ~/day6); alert_queue.csv (~/day5)'],
        ['6.2', 'True Positive, False Positive or Routine?', 'Individual (hands-on)', '60 min', 'borderline_alerts.csv, change_calendar.txt, asset_inventory.csv (lab: ~/day6)'],
        ['6.3', 'Issue the Ticket', 'Individual (hands-on)', '45 min', 'ticket_template.txt (~/day6); alert_queue.csv, incident_reports.txt (~/day5)'],
        ['6.4', 'Triage Your Own Alerts', 'Individual (hands-on)', '45 min', 'CTM Virtual Lab: your WKS-LAB workstation (day6\\my_alerts.csv)'],
    ], header=['No.', 'Activity', 'Type', 'Time', 'Assets Needed'])
    b.box(4, ['CAUTION — Lab Rules',
              '▸ Work only on the lab machines, virtual machines and files provided by your trainer.',
              '▸ Never scan, probe or test any system outside the authorized training network.',
              '▸ Treat all sample logs and data as confidential, as if they belonged to a real client.',
              '▸ Tickets are records: write facts, never passwords or unnecessary personal data.'])

    activity_head(b, '6.1', 'Assess Alerts Against Pre-identified Criteria', 'Individual (hands-on)', '75 min',
                  'Assess every alert of the Day 5 queue with SOC-SOP-02: routine, detection, threat, asset tier, priority and ticket.',
                  'assets/soc_triage_sop.txt; assets/alert_details.csv; assets/asset_inventory.csv (CTM Virtual Lab: ~/day6/); Day 5 alert_queue.csv')
    b.h2('Instructions')
    b.numbered([
        'Read SOC-SOP-02 STEPS 1–5 (grep -A22 "^STEP 1" ~/day6/soc_triage_sop.txt).',
        'Read what really happened in each alert: Import-Csv day6\\alert_details.csv | Format-Table alert_id, affected_asset, result',
        'Check the routine list first. Then decide the detection (Confirmed, Blocked, False positive) and the threat level.',
        'Look up the tier of the AFFECTED asset in asset_inventory.csv and read the priority from the matrix.',
        'Mark which alerts need a ticket, and count the tickets: one per incident (rule T2).',
    ])
    b.h2('Work Space')
    b.table(9, [[f'Q-50{n:02d}', '', '', '', ''] for n in range(1, 14)], header=['Alert', 'Detection', 'Threat / Tier', 'Priority', 'Ticket?'])
    b.table(12, [['Number of tickets', ''], ['Alerts linked to the FIN-PC-03 ticket', ''], ['Why Q-5012 is routine', '']])
    b.h2('Deliverable')
    b.p('Completed assessment table (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Applied the routine list before judging the alert', 'Assessed detection and threat from the evidence, including red flags',
                 'Used the affected asset\'s tier and the matrix for the priority', 'Opened one ticket per incident (four in total)'])

    activity_head(b, '6.2', 'True Positive, False Positive or Routine?', 'Individual (hands-on)', '60 min',
                  'Use evidence (change calendar, asset inventory, routine list) to decide whether a borderline alert is real.',
                  'assets/borderline_alerts.csv; assets/change_calendar.txt; assets/asset_inventory.csv (CTM Virtual Lab: ~/day6/)')
    b.h2('Instructions')
    b.numbered([
        'Read the eight alerts in full: Import-Csv day6\\borderline_alerts.csv | Format-List alert_id, rule_name, host, user, details',
        'Read the change calendar. Only APPROVED changes count, and only for the same host, person and time window (RT5).',
        'Look up every IP address in the asset inventory (grep <IP> ~/day6/asset_inventory.csv).',
        'Decide: Confirmed (true positive), False positive or Routine, and write the evidence or RT code.',
        'Mark the tickets, and find the incident from Activity 6.1 that B-04 belongs to.',
    ])
    b.h2('Work Space')
    b.table(9, [[f'B-0{n}', '', '', '', ''] for n in range(1, 9)], header=['Alert', 'Verdict', 'Evidence / RT Code', 'Ticket?', 'Notes'])
    b.table(12, [['B-04 belongs to (alert / why)', ''], ['Why CHG-2209 does not make B-04 routine', ''], ['B-06 priority', '']])
    b.h2('Deliverable')
    b.p('Completed verdict table (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Identified the three routine and three false positive alerts with evidence', 'Confirmed B-04 and B-06 and opened tickets only for them',
                 'Rejected the pending change as a routine explanation'])

    activity_head(b, '6.3', 'Issue the Ticket', 'Individual (hands-on)', '45 min',
                  'Issue a complete incident ticket upon confirmation of detection, linking every related alert and report (PC 1.5).',
                  'assets/ticket_template.txt (CTM Virtual Lab: ~/day6/); Day 5 alert_queue.csv and incident_reports.txt (~/day5/)')
    b.h2('Instructions')
    b.numbered([
        'Read the ticket template: cat ~/day6/ticket_template.txt',
        'Collect every alert about FIN-PC-03: grep FIN-PC-03 ~/day5/alert_queue.csv, then grep FIN-PC-03 ~/day6/alert_details.csv',
        'Find the report from the user: grep -A9 "REPORT IR-01" ~/day5/incident_reports.txt',
        'Look up the asset: Import-Csv day6\\asset_inventory.csv | Where-Object host -eq FIN-PC-03 | Format-List',
        'Fill in every field of ticket INC-20261105-101 with facts, not guesses.',
    ])
    b.h2('Work Space')
    b.table(12, [['Ticket ID', 'INC-20261105-101'], ['Title', ''], ['Linked alerts and reports', ''], ['Affected asset (host, role, tier)', ''],
                 ['Category / Priority', ''], ['Evidence', ''], ['Actions taken', ''], ['Assigned to / Status', '']])
    b.h2('Deliverable')
    b.p('Completed incident ticket (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Linked all alerts and the report about the incident', 'Correct category, priority (P1) and assignment (Shift Lead)',
                 'Evidence and actions are specific facts; no passwords or unnecessary personal data'])

    activity_head(b, '6.4', 'Triage Your Own Alerts', 'Individual (hands-on)', '45 min',
                  'Assess the five alerts raised on your own lab workstation and decide which need a ticket.',
                  'CTM Virtual Lab: your WKS-LAB workstation (C:\\Users\\<you>\\day6\\my_alerts.csv); asset_inventory.csv')
    b.h2('Instructions')
    b.numbered([
        'List your alerts: Import-Csv day6\\my_alerts.csv | Format-Table alert_id, source, rule_name',
        'Read every detail: Import-Csv day6\\my_alerts.csv | Format-List alert_id, time, rule_name, details',
        'Your workstation is Tier 2 (Import-Csv day6\\asset_inventory.csv | Where-Object host -like "WKS-LAB*").',
        'Assess each alert with SOC-SOP-02, then count the tickets (all five alerts are on the same workstation: rule T2).',
        'Every seat has different alerts, so your answers will not match your classmates\'.',
    ])
    b.h2('Work Space')
    b.table(9, [[f'Alert {n}', '', '', '', ''] for n in range(1, 6)], header=['Alert', 'Detection', 'Priority', 'Ticket?', 'Reason / RT Code'])
    b.table(12, [['Number of tickets', ''], ['Alert to handle first', '']])
    b.h2('Deliverable')
    b.p('Completed triage of your own alerts (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Correct detection for all five alerts', 'Correct priorities from the Tier 2 column', 'One ticket for the confirmed incident'])

    b.h1('Self-Check', new_page=True)
    b.h2('A. Multiple Choice')
    b.p('Encircle the letter of the best answer.')
    b.mcq([
        ('The three pre-identified criteria in the Competency Standards are:', ['Threat, detection and routine', 'Speed, cost and quality', 'Source, port and protocol', 'Low, medium and high']),
        ('A trojan was quarantined on download and never ran. Its detection is:', ['Confirmed', 'Blocked', 'False positive', 'Routine']),
        ('A confirmed High threat on a Tier 1 server has priority:', ['P1', 'P2', 'P3', 'P4']),
        ('A ticket is issued when:', ['Any alert arrives', 'The detection is confirmed', 'The vendor severity is Critical', 'The Shift Lead is busy']),
        ('Three alerts and one phone report are all about the same infected PC. You open:', ['Four tickets', 'Three tickets', 'One ticket with all four linked', 'No ticket']),
    ])
    b.h2('B. True or False')
    b.p('Write TRUE if the statement is correct, FALSE if it is not.')
    b.table(17, [['1', 'The routine list is checked before anything else.', ''],
                 ['2', 'A pending (not yet approved) change makes an alert routine.', ''],
                 ['3', 'For a firewall alert about an internal PC, the tier of the PC is used.', ''],
                 ['4', 'A Level I analyst closes the incident ticket after opening it.', '']], header=['No.', 'Statement', 'Answer'])
    b.h2('C. Short Answer')
    b.p('1. Give one example of a false positive and the evidence that proves it is false.')
    b.p('2. Why does a red flag count as Confirmed even when one of its steps was blocked?')
    b.h1('Reflection')
    b.p('What was the most important thing you learned today, and how will you apply it in a Security Operations Center?')
    b.h2('Trainer Sign-off')
    b.table(18, [['☐ Competent', '', ''], ['☐ Not Yet Competent', '', '']], header=['Overall Result', 'Trainer Remarks', 'Trainer Signature / Date'])
    b.save(os.path.join(OUT, 'Day06_Student_Activities.docx'))


if __name__ == '__main__':
    handout()
    activities()
