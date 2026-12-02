"""day05_docs.py - Day 5 Student Handout and Student Activities (content), built with daydocs.py.
Usage: python -I day05_docs.py   then   powershell -File tools/docx2pdf.ps1 -Docx <the two .docx>
Content follows TESDA CS-ICT251101 Element 1 (PC 1.1-1.3) and the Day 5 lab files (day05_data.py).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from daydocs import Builder, header_block, TPL_ACT, TPL_HO, REPO  # noqa: E402

DAY = 5
OUT = os.path.join(REPO, 'Day_05_Checking_for_Alerts')
TITLE = 'Checking for Alerts'
SUB = 'Receiving detection alerts and incident reports, and checking for red-flag detections as per SOP'
UNIT = 'CS-ICT251101 Monitor and Report Cyber Threats'
COVERAGE = ('Element 1 Check for alerts: Performance Criteria 1.1–1.3; Range of Variables: Detection alert, Detection report, '
            'Red flag detection; Required Knowledge 1.5 Sources of detection alert / incident reports, 1.6 Log and detection '
            'management, 1.7 Security solution scan and operations procedure, 1.10 Malicious software behaviors')
OBJECTIVES = [
    'Explain what a Standard Operating Procedure (SOP) is and why alert intake follows one.',
    'Receive and record detection alerts from SIEM, AV, firewall, WAF, DLP, EDR and NDR as per SOP (PC 1.1).',
    'Receive and record incident reports made by phone, walk-in, email, SMS, chat and video conference (PC 1.2).',
    'Check detections for ransomware and PE infection (virus) red flags as per SOP (PC 1.3).',
    'Recognize social engineering attempts during intake and respond as per SOP.',
]
REFS = [
    'TESDA Competency Standards — Cyber Threat Monitoring Level I (ICT Sector), unit CS-ICT251101, Element 1 and Range of Variables.',
    'NIST SP 800-61 Rev. 3, Incident Response Recommendations and Considerations for Cybersecurity Risk Management.',
    'NIST SP 800-83 Rev. 1, Guide to Malware Incident Prevention and Handling for Desktops and Laptops.',
    'CISA #StopRansomware Guide (cisa.gov/stopransomware).',
    'MITRE ATT&CK® T1486 Data Encrypted for Impact and T1490 Inhibit System Recovery — attack.mitre.org.',
    'Republic Act No. 10175 (Cybercrime Prevention Act of 2012) and Republic Act No. 10173 (Data Privacy Act of 2012).',
]


# ==================================================================== HANDOUT
def handout():
    b = Builder(TPL_HO, DAY, 'Handout', '', TITLE)
    header_block(b, 0, 1, DAY, 'Handout', TITLE, SUB, UNIT, COVERAGE)
    b.h1('Learning Objectives')
    b.p('At the end of this session, you should be able to:')
    b.numbered(OBJECTIVES)

    b.h1('1. What "Checking for Alerts" Means')
    b.p('Checking for alerts is the first element of monitoring and reporting cyber threats. A monitoring analyst receives every '
        'alert and every report, records it completely, and checks it at once for red flags. Each organization writes these steps '
        'in a Standard Operating Procedure (SOP), so that every analyst on every shift does the same thing, in the same order, '
        'within the same time limits. In the lab you follow SOC-SOP-01 Alert and Report Intake (~/day5/soc_alert_sop.txt).')
    b.numbered([
        'Receive — take the detection alert from the queue, or the report from a person (PC 1.1, 1.2).',
        'Record — write down the facts the SOP asks for, without judging yet.',
        'Check red flags — compare what you see with the SOP red flag list (PC 1.3). Red flags are escalated immediately.',
        'Hand over — assessment against pre-identified criteria and ticketing follow on Day 6 (PC 1.4, 1.5).',
    ])

    b.h1('2. Receiving Detection Alerts (PC 1.1)')
    b.p('A detection alert is a message from a security solution saying it saw something suspicious. The Competency Standards list '
        'seven sources. They all arrive in the SOC alert queue, usually through the SIEM.')
    b.table(2, [
        ['SIEM alert', 'Correlated events from many logs', '"18 logon failures then success on DC-01"'],
        ['AV alert', 'Malware found on an endpoint', '"Trojan:Win32/Wacatac.B!ml quarantined"'],
        ['Firewall alert', 'Traffic allowed or denied by rules', '"Inbound RDP denied (64 attempts in 5 min)"'],
        ['Web application firewall (WAF) alert', 'Attacks against websites', '"SQL injection blocked on /loan/apply.php"'],
        ['DLP alert', 'Sensitive data leaving the organization', '"Payroll file uploaded to personal cloud storage"'],
        ['EDR alert', 'Suspicious behavior on an endpoint', '"Mass file rename by unsigned process"'],
        ['NDR alert', 'Suspicious network behavior', '"Unusual SMB writes to \\\\FS-01\\Installers"'],
    ], header=['Detection Alert (CS)', 'What It Reports', 'Example from the Day 5 Queue'])
    b.h2('Acknowledge on Time')
    b.p('To acknowledge an alert means to take ownership of it: you change its status from New to Acknowledged so that everyone '
        'knows someone is working on it. The SOP sets a time limit for each severity. Missing it is an SLA breach (SLA = service level agreement).')
    b.table(4, [['Critical', '15 minutes'], ['High', '30 minutes'], ['Medium', '120 minutes'], ['Low', '480 minutes (8 hours)'], ['Informational', 'No acknowledgment needed (auto-closed)']],
            header=['Severity', 'Acknowledge Within (SOC-SOP-01 rule A2)'])
    b.box(6, ['TIP', 'Waiting time = now − received time. Alert Q-5006 (High) was received at 08:33:40. At 09:30 it has waited 56 minutes, '
              'which is more than 30, so it is an SLA breach: acknowledge it at once and tell the Shift Lead. Always use the same time zone '
              '(Philippine Standard Time, UTC+8).'])
    b.h2('What to Record for Every Alert')
    b.bullets(['Alert ID, time received, and time acknowledged', 'Source (SIEM, AV, firewall, WAF, DLP, EDR, NDR) and product',
               'Host (affected computer) and rule or detection name', 'Severity and status', 'Whether it matches a red flag'])

    b.h1('3. Receiving Incident Reports from People (PC 1.2)')
    b.p('Not every threat is found by a tool. Employees, customers and partners also report what they see. The Competency '
        'Standards list six channels for a detection report:')
    b.table(2, [
        ['Phone call', 'An accountant calls: "my files end in .lockd"', 'Write their exact words; confirm the callback number'],
        ['Walk-in', 'An engineer comes to the SOC desk', 'Ask what they did and when; note the PC name'],
        ['Email', 'A branch forwards a suspicious email', 'Ask them to forward it as an attachment; do not click links'],
        ['SMS', '"IT" asks the SOC to text an OTP', 'Treat requests for passwords or OTPs as social engineering'],
        ['Chat', 'A user reports a printer jam', 'Not a security matter: redirect to the IT Helpdesk'],
        ['Video conference', 'A fake "virus warning" pop-up is shared on screen', 'Record what you saw; tell them not to call the number'],
    ], header=['Channel (CS)', 'Example', 'Intake Tip'])
    b.h2('The Intake Record')
    b.bullets(['Report ID, channel, date and time received', 'Reporter name, department and callback number from the company directory',
               'What they saw, in their own words', 'Affected computer, account or device', 'What they already did (clicked, opened, restarted)'])
    b.box(3, ['NOTE — Social engineering during intake',
              'Attackers also contact the SOC. Never ask for, or give, a password or one-time PIN (OTP). Verify phone, SMS and chat '
              'reporters by calling back the number in the company directory, not the number that contacted you. Record only the '
              'personal data the SOP needs (Data Privacy Act, RA 10173).'])

    b.h1('4. Red Flag Detections (PC 1.3)')
    b.p('The Competency Standards name two red flag detections that must be checked at once: ransomware and PE infection (virus). '
        'Ransomware encrypts files and demands payment; it can stop a bank branch, school or hospital within minutes. A PE '
        'infection is a file-infector virus: it inserts its code into Portable Executable files (.exe, .dll), so every copy of an '
        'infected installer spreads it further.')
    b.table(5, [
        ['R1', 'Ransomware', 'Many files renamed with the same new extension in a short time', 'EDR file events, file shares'],
        ['R2', 'Ransomware', 'A ransom note file appears (README_RESTORE_FILES.txt, HOW_TO_DECRYPT.txt)', 'Desktop, Documents, shares'],
        ['R3', 'Ransomware', 'Shadow copy or backup deletion attempt (vssadmin delete shadows, wbadmin delete catalog)', 'EDR process events'],
        ['R4', 'Ransomware', 'A detection name that contains "Ransom"', 'AV / EDR alerts'],
        ['V1', 'PE infection', 'Many .exe or .dll files modified that should not change, by a non-updater process', 'EDR file events'],
        ['V2', 'PE infection', 'A detection name that starts with "Virus:" (file infector)', 'AV alerts'],
        ['V3', 'PE infection', 'The same detection on several hosts that used the same shared folder', 'AV alerts, SIEM'],
    ], header=['Code', 'Red Flag', 'What You See', 'Where'])
    b.h2('Look-alikes That Are NOT Red Flags')
    b.p('Some approved software does similar things: a backup agent creates thousands of archive files, and Windows Update '
        'replaces DLLs in System32. Check the process name and its signer (the company that digitally signed the program) against '
        'the SOP approved list. In the lab: scbackup.exe signed by SafeCopy Software Inc., and TiWorker.exe signed by Microsoft Windows. '
        'An unsigned program in a Temp or Downloads folder doing the same thing is a red flag.')
    b.box(6, ['TIP — First response to suspected ransomware (Level I)',
              'Ask the user to unplug the network cable or turn off Wi-Fi. Do NOT shut the PC down: evidence in memory is lost. '
              'Never pay or contact the attacker. Escalate immediately to the Shift Lead by phone, then record it. The Shift Lead decides on isolation.'])

    b.h1('5. Security Solution Scans and Actions (RK 1.7)')
    b.p('Antivirus and EDR tools scan in different ways and take different actions. Knowing them helps you read an alert correctly.')
    b.table(4, [
        ['Real-time (on-access) protection', 'Checks each file when it is opened, downloaded or run'],
        ['Quick scan', 'Checks the places malware usually hides (memory, startup, system folders)'],
        ['Full scan', 'Checks every file on every drive; slow, used after an infection'],
        ['Actions (CS Range of Variables)', 'Failed, Clean, Delete, Quarantine, Blocked, Re-image'],
    ], header=['Scan or Action', 'Meaning'])

    b.h1('Key Terms')
    b.table(7, [
        ['SOP', 'Standard Operating Procedure: the written, approved steps every analyst follows'],
        ['Acknowledge', 'Take ownership of an alert so everyone knows it is being handled'],
        ['SLA breach', 'Missing the time limit the SOP sets for a severity'],
        ['Detection report', 'A report of a possible incident from a person (phone, walk-in, email, SMS, chat, video conference)'],
        ['Red flag detection', 'A detection the SOP says must be escalated at once (ransomware, PE infection)'],
        ['PE file', 'Portable Executable: a Windows program or library (.exe, .dll)'],
        ['Signer', 'The company that digitally signed a program; unsigned programs deserve a closer look'],
        ['Social engineering', 'Tricking people, including SOC staff, into giving access or information'],
    ], header=['Term', 'Meaning'])
    b.h1('References')
    b.bullets(REFS)
    b.save(os.path.join(OUT, 'Day05_Student_Handout.docx'))


# ==================================================================== ACTIVITIES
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
        ['5.1', 'Receive Detection Alerts per SOP', 'Individual (hands-on)', '60 min', 'soc_alert_sop.txt, alert_queue.csv (lab: ~/day5)'],
        ['5.2', 'Receive Incident Reports', 'Individual', '45 min', 'incident_reports.txt, soc_alert_sop.txt (lab: ~/day5)'],
        ['5.3', 'Red Flag Check: Ransomware or PE Infection?', 'Individual (hands-on)', '75 min', 'edr_file_events.csv, soc_alert_sop.txt (lab: ~/day5)'],
        ['5.4', 'Check for Alerts on Your Workstation', 'Individual (hands-on)', '45 min', 'CTM Virtual Lab: your WKS-LAB workstation (day5\\my_edr_events.csv, Documents)'],
    ], header=['No.', 'Activity', 'Type', 'Time', 'Assets Needed'])
    b.box(4, ['CAUTION — Lab Rules',
              '▸ Work only on the lab machines, virtual machines and files provided by your trainer.',
              '▸ Never scan, probe or test any system outside the authorized training network.',
              '▸ Treat all sample logs and data as confidential, as if they belonged to a real client.',
              '▸ The ransomware and virus evidence is simulated. Never download or run real malware samples.'])

    # 5.1
    activity_head(b, '5.1', 'Receive Detection Alerts per SOP', 'Individual (hands-on)', '60 min',
                  'Receive and record the shift\'s detection alerts against the SOP time limits, and find the red flags.',
                  'assets/soc_alert_sop.txt; assets/alert_queue.csv (CTM Virtual Lab: ~/day5/)')
    b.h2('Instructions')
    b.numbered([
        'It is 09:30 on your shift. Read SOC-SOP-01 Section A, especially the time limits in rule A2.',
        'Open alert_queue.csv. In the CTM Virtual Lab use Import-Csv day5\\alert_queue.csv | Where-Object status -eq New | Format-Table, or grep ",New," on Ubuntu.',
        'For every alert, work out the minutes: acknowledged time − received time; for a New alert, 09:30 − received time.',
        'Compare the minutes with the limit for its severity: within the SLA, an SLA breach, or N/A (Informational).',
        'Read Section C and mark the alerts that are red flags. Decide which alert you must handle first right now.',
    ])
    b.h2('Work Space')
    b.table(9, [[f'Q-50{n:02d}', '', '', '', ''] for n in range(1, 14)], header=['Alert ID', 'Severity / Status', 'Minutes', 'Within SLA?', 'Red Flag? (code)'])
    b.table(12, [['Number of New alerts', ''], ['Acknowledged too late', ''], ['Handle first now, and why', ''], ['Red-flag alerts and codes', '']])
    b.h2('Deliverable')
    b.p('Completed alert receipt log (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Recorded every alert with the fields required by the SOP', 'Correctly identified the SLA breaches, including the late acknowledgment',
                 'Identified the ransomware and PE infection red flags and put the Critical red flag first'])

    # 5.2
    activity_head(b, '5.2', 'Receive Incident Reports', 'Individual', '45 min',
                  'Record incident reports from six channels as per SOP, and recognize red flags and social engineering.',
                  'assets/incident_reports.txt; assets/soc_alert_sop.txt (CTM Virtual Lab: ~/day5/)')
    b.h2('Instructions')
    b.numbered([
        'Read SOC-SOP-01 Section B (reports from people).',
        'Open incident_reports.txt. In the lab: grep -E "^(=== REPORT|CHANNEL)" ~/day5/incident_reports.txt, then grep -A9 "REPORT IR-01" (change the ID).',
        'For each report, record the channel, reporter and callback number, and the affected computer or account.',
        'Classify it: security incident with a red flag, security incident, social engineering attempt, or not a security matter.',
        'Choose the next step the SOP requires, and find the two reports that match alerts from Activity 5.1.',
    ])
    b.h2('Work Space')
    b.table(9, [[f'IR-0{n}', '', '', '', ''] for n in range(1, 7)], header=['Report', 'Channel', 'Reporter / Callback', 'Type', 'Next Step per SOP'])
    b.table(12, [['Reports that match Activity 5.1 alerts', ''], ['First-response advice to the IR-01 caller', '']])
    b.h2('Deliverable')
    b.p('Completed intake records (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Recorded the channel, reporter, callback and affected asset for all six reports', 'Escalated the two red flags immediately',
                 'Refused the OTP request and treated it as social engineering', 'Redirected the non-security report to the IT Helpdesk'])

    # 5.3
    activity_head(b, '5.3', 'Red Flag Check: Ransomware or PE Infection?', 'Individual (hands-on)', '75 min',
                  'Check endpoint file events for ransomware and PE infection red flags, and rule out approved look-alikes.',
                  'assets/edr_file_events.csv; assets/soc_alert_sop.txt (CTM Virtual Lab: ~/day5/)')
    b.h2('Instructions')
    b.numbered([
        'Count the actions per host: cut -d, -f2,5 ~/day5/edr_file_events.csv | sort | uniq -c',
        'Read the Rename and Create rows: what changed, which process did it, and is the process signed?',
        'Look for ransom notes and backup deletion: grep -E "README|vssadmin" ~/day5/edr_file_events.csv',
        'In PowerShell, group the events by signer and list the antivirus detections (Where-Object detection -like "Virus*").',
        'Decide for each host: ransomware red flag, PE infection red flag, or no red flag (approved software), and write the SOP codes.',
    ])
    b.h2('Work Space')
    b.table(6, [[h, '', ''] for h in ['FIN-PC-03', 'ENG-PC-11', 'QA-PC-05', 'FS-02', 'HR-LT-07']], header=['Host', 'Verdict', 'Red-Flag Codes'])
    b.table(12, [['FIN-PC-03: files renamed', ''], ['New extension and ransom note', ''], ['First rename: time and process', ''],
                 ['ENG-PC-11: installers modified', ''], ['Where the PE infection started', ''], ['Why FS-02 and HR-LT-07 are not red flags', '']])
    b.h2('Deliverable')
    b.p('Completed red flag check (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Identified the ransomware host with correct evidence (count, extension, note, first event)', 'Identified the PE infection and where it started',
                 'Ruled out the approved backup agent and Windows Update by process and signer'])

    # 5.4
    activity_head(b, '5.4', 'Check for Alerts on Your Workstation', 'Individual (hands-on)', '45 min',
                  'Apply the SOP red flag check to your own lab workstation and take the action the SOP requires.',
                  'CTM Virtual Lab: your WKS-LAB workstation (C:\\Users\\<you>\\day5\\my_edr_events.csv, Documents folder)')
    b.h2('Instructions')
    b.numbered([
        'On your WKS-LAB PowerShell tab: Import-Csv day5\\my_edr_events.csv | Group-Object signer',
        'List every event: Import-Csv day5\\my_edr_events.csv | Format-Table time, process, action, path, new_path',
        'Look at your Documents folder: Get-ChildItem Documents',
        'Decide whether there is a red flag, count the affected files, and record the first event time and the process.',
        'Choose the SOP action. Every seat has different evidence, so your answers will not match your classmates\'.',
    ])
    b.h2('Work Space')
    b.table(12, [['Red flag found? (type and codes)', ''], ['Files renamed or modified', ''], ['First event time', ''], ['Process', ''],
                 ['Extension and note / detection / approved software', ''], ['Action per SOP', '']])
    b.h2('Deliverable')
    b.p('Completed workstation check (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Correct verdict with evidence from own workstation', 'Chose the SOP action (escalate a red flag; record approved activity)'])

    # self-check
    b.h1('Self-Check', new_page=True)
    b.h2('A. Multiple Choice')
    b.p('Encircle the letter of the best answer.')
    b.mcq([
        ('A Critical alert was received at 09:10. Under SOC-SOP-01 it must be acknowledged by:', ['09:25', '09:40', '11:10', 'The end of the shift']),
        ('Which of these is a ransomware red flag?', ['Windows Update replaces DLLs in System32', 'Many files renamed to the same new extension', 'A backup agent creates .scbak files', 'A user downloads a PDF']),
        ('A "PE infection" is malware that:', ['Steals saved browser passwords', 'Inserts its code into .exe and .dll files', 'Floods a website with traffic', 'Only shows advertisements']),
        ('An SMS from "IT" asks you to send the OTP that will arrive on the SOC phone. You should:', ['Send it quickly because it is urgent', 'Delete it and say nothing', 'Not comply, call back on the directory number, and report it', 'Forward it to all staff']),
        ('According to the Competency Standards, a detection report may come by:', ['Phone, walk-in, email, SMS, chat or video conference', 'SIEM only', 'Email only', 'Firewall and WAF only']),
    ])
    b.h2('B. True or False')
    b.p('Write TRUE if the statement is correct, FALSE if it is not.')
    b.table(17, [['1', 'A Level I analyst may delete an alert that looks unimportant.', ''],
                 ['2', 'If ransomware is suspected, the user should shut down the PC at once.', ''],
                 ['3', 'A printer jam reported by chat is recorded and redirected to the IT Helpdesk.', ''],
                 ['4', 'Approved software signed by its vendor doing its normal job is not a red flag.', '']], header=['No.', 'Statement', 'Answer'])
    b.h2('C. Short Answer')
    b.p('1. List the four ransomware red flags in SOC-SOP-01.')
    b.p('2. Why do we call back on the directory number instead of replying to the number that contacted us?')
    b.h1('Reflection')
    b.p('What was the most important thing you learned today, and how will you apply it in a Security Operations Center?')
    b.h2('Trainer Sign-off')
    b.table(18, [['☐ Competent', '', ''], ['☐ Not Yet Competent', '', '']], header=['Overall Result', 'Trainer Remarks', 'Trainer Signature / Date'])
    b.save(os.path.join(OUT, 'Day05_Student_Activities.docx'))


if __name__ == '__main__':
    handout()
    activities()
