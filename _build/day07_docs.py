"""day07_docs.py - Day 7 Student Handout and Student Activities (content), built with daydocs.py.
Usage: python -X utf8 -I day07_docs.py   then   powershell -File tools/docx2pdf.ps1 -Docx <the two .docx>
Content follows TESDA CS-ICT251101 Element 2 (PC 2.1-2.3; Range of Variables 5 Security solution and 6 Action) and day07_data.py.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from daydocs import Builder, header_block, TPL_ACT, TPL_HO, REPO  # noqa: E402

DAY = 7
OUT = os.path.join(REPO, 'Day_07_Security_Solution_Status_Check')
TITLE = 'Security Solution Status Check'
SUB = 'Checking that security solutions are installed, operational and able to clean or delete threats'
UNIT = 'CS-ICT251101 Monitor and Report Cyber Threats'
COVERAGE = ('Element 2 Check status of third-party security solution: Performance Criteria 2.1–2.3; Range of Variables: '
            'Security solution, Action; Required Knowledge 2.1 Log and detection management, 2.2 Security solution usage and '
            'operations, 2.3 Knowledge in organization SOP')
OBJECTIVES = [
    'Explain why a monitoring analyst checks the security solutions themselves, not only their alerts.',
    'Check whether the required enterprise security solutions are installed on every host, and find coverage gaps (PC 2.1).',
    'Check whether each security solution is operational against the SOP checks (PC 2.2).',
    'Check whether a security solution can clean or delete a detected issue, from its policy and the threat type (PC 2.3).',
    'Run the full status check on a Windows workstation with PowerShell and report what fails.',
]
REFS = [
    'TESDA Competency Standards — Cyber Threat Monitoring Level I (ICT Sector), unit CS-ICT251101, Element 2 and Range of Variables 5–6.',
    'Microsoft Learn — Microsoft Defender Antivirus: Get-MpComputerStatus and Get-MpPreference (threat default actions, exclusions).',
    'Wazuh documentation — agent connection and keep-alive (ossec.log).',
    'NIST SP 800-137, Information Security Continuous Monitoring (ISCM) for Federal Information Systems and Organizations.',
    'NIST SP 800-83 Rev. 1, Guide to Malware Incident Prevention and Handling for Desktops and Laptops.',
]


def handout():
    b = Builder(TPL_HO, DAY, 'Handout', '', TITLE)
    header_block(b, 0, 1, DAY, 'Handout', TITLE, SUB, UNIT, COVERAGE)
    b.h1('Learning Objectives')
    b.p('At the end of this session, you should be able to:')
    b.numbered(OBJECTIVES)

    b.h1('1. Why Check the Security Solutions?')
    b.p('Every alert you handled on Days 5 and 6 came from a security solution. If that solution is missing, stopped, out of date '
        'or not allowed to act, there is no alert at all, and a quiet console looks exactly like a safe network. Element 2 of the '
        'Competency Standards asks three questions about every security solution. In the lab you follow SOC-SOP-03 Security '
        'Solution Status Check (~/day7/soc_status_sop.txt).')
    b.numbered(['Is it installed? (PC 2.1)', 'Is it operational? (PC 2.2)', 'Can it clean or delete the issue? (PC 2.3)'])
    b.p('The same three questions apply to every security solution in the Range of Variables: anti-virus, common firewall, threat '
        'intelligence, TDR, WAF, IDS, IPS, DLP, OT/ICS/SCADA security, IoT security, EDR/MDR, SIEM, SOAR and XDR. Today we practise on '
        'the three that sit on every computer: anti-virus (Microsoft Defender), EDR (CrowdStrike Falcon) and the SIEM agent (Wazuh).')

    b.h1('2. Is It Installed? (PC 2.1)')
    b.p('The SOP says which enterprise security solutions every kind of host must have. Compare the organization\'s list of '
        'computers (the endpoint inventory) with what the security console reports.')
    b.table(5, [['Windows server or workstation', 'required', 'required', 'required'], ['Linux server', '—', 'required', 'required'],
                ['Tier 3 test PC (isolated VLAN)', 'required', 'not required', 'required']], header=['Host Type', 'AV (Defender)', 'EDR (Falcon)', 'SIEM Agent (Wazuh)'])
    b.box(3, ['NOTE — The host the console has never seen',
              'A computer that was never enrolled does not appear in the console as "Not installed": it does not appear at all. '
              'Always start from the endpoint inventory and look for every host in the console report. Counting the lines of both '
              'files (wc -l) is a quick first check.'])

    b.h1('3. Is It Operational? (PC 2.2)')
    b.p('Installed is not the same as working. A solution is operational only when every check passes:')
    b.table(2, [
        ['B1 Service', 'Running', 'Get-Service'],
        ['B2 Real-time protection', 'On (anti-virus)', 'Get-MpComputerStatus'],
        ['B3 Check-in', 'No more than 60 minutes ago', 'Console health export; agent log'],
        ['B4 Content', 'Signatures dated within 3 days', 'AntivirusSignatureLastUpdated'],
        ['B5 Version', 'At or above the minimum supported version', 'Console health export'],
        ['B6 Tamper protection', 'On', 'IsTamperProtected'],
    ], header=['Check (SOC-SOP-03)', 'Passes When', 'Where You See It'])
    b.box(6, ['TIP — "Running" does not mean "working"',
              'A Wazuh agent service can be Running while the agent has lost its connection to the SIEM manager: nothing reaches '
              'the SOC. Read the last lines of its log (ossec.log): "Keep alive acknowledged" means connected; "Lost connection '
              'with manager" means the SOC is blind on that computer.'])

    b.h1('4. Can It Clean or Delete the Issue? (PC 2.3)')
    b.p('A solution can detect a threat and still be unable to remove it, because of its policy or the kind of threat. Microsoft '
        'Defender\'s policy (Get-MpPreference) sets a default action for each severity:')
    b.table(4, [['1', 'Clean'], ['2', 'Quarantine'], ['3', 'Remove'], ['6', 'Allow'], ['8', 'User defined'], ['9', 'No action'], ['10', 'Block']],
            header=['Action Code', 'Meaning'])
    b.table(4, [
        ['C1 Action code', 'Can clean or delete only with action 1, 2, 3 or 10 for the threat\'s severity'],
        ['C2 Exclusion', 'A folder in ExclusionPath is not scanned; user folders (Downloads, Desktop, Temp, Documents) must never be excluded'],
        ['C3 Detect only', 'EDR in "Detect only" mode raises alerts but cannot stop or remove anything; required mode is "Prevent"'],
        ['C4 Re-image', 'Ransomware, rootkits and boot-sector infections: the host is rebuilt by IT, even if the file was deleted'],
    ], header=['Rule', 'Meaning'])
    b.h2('Actions in the Range of Variables')
    b.table(4, [['Failed', 'The solution tried and could not act: report it'], ['Clean', 'Malicious code removed, file kept'], ['Delete', 'File removed'],
                ['Quarantine', 'File moved to a safe, locked place'], ['Blocked', 'Stopped before it could run or connect'], ['Re-image', 'Host rebuilt from a clean image']],
            header=['Action', 'Meaning'])

    b.h1('5. What to Report')
    b.bullets(['A missing required solution or a host never enrolled (coverage gap)', 'A failed operational check, with the check code (B1–B6)',
               'A policy that cannot clean: the action code, the exclusion or the detect-only mode', 'A detection that needs a re-image',
               'Report to the Shift Lead. Level I does not change policies or uninstall anything.'])

    b.h1('Key Terms')
    b.table(7, [
        ['Enterprise security solution', 'Security software managed centrally for the whole organization'],
        ['Agent / sensor', 'The small program on each computer that reports to the console'],
        ['Coverage gap', 'A host without a required security solution'],
        ['Check-in / keep-alive', 'The regular "I am alive" message from an agent to its console or manager'],
        ['Tamper protection', 'A setting that stops users and malware from switching security off'],
        ['Exclusion', 'A folder, file or process the solution is told to ignore'],
        ['Detect only mode', 'The solution watches and alerts but never blocks or removes'],
        ['Re-image', 'Wiping a computer and reinstalling it from a known clean image'],
    ], header=['Term', 'Meaning'])
    b.h1('References')
    b.bullets(REFS)
    b.save(os.path.join(OUT, 'Day07_Student_Handout.docx'))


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
        ['7.1', 'Is It Installed? Coverage Check', 'Individual (hands-on)', '45 min', 'soc_status_sop.txt, endpoint_inventory.csv, coverage_report.csv (lab: ~/day7)'],
        ['7.2', 'Is It Operational? Health Check', 'Individual (hands-on)', '60 min', 'agent_health.csv, soc_status_sop.txt (lab: ~/day7)'],
        ['7.3', 'Can It Clean or Delete the Issue?', 'Individual (hands-on)', '60 min', 'open_detections.csv, security_policies.csv, soc_status_sop.txt (lab: ~/day7)'],
        ['7.4', 'Check Your Own Workstation', 'Individual (hands-on)', '45 min', 'CTM Virtual Lab: your WKS-LAB workstation (Get-Service, Get-MpComputerStatus, Get-MpPreference, Wazuh agent log)'],
    ], header=['No.', 'Activity', 'Type', 'Time', 'Assets Needed'])
    b.box(4, ['CAUTION — Lab Rules',
              '▸ Work only on the lab machines, virtual machines and files provided by your trainer.',
              '▸ Never scan, probe or test any system outside the authorized training network.',
              '▸ Treat all sample logs and data as confidential, as if they belonged to a real client.',
              '▸ Check and report only. Never stop, uninstall or reconfigure a security solution on a real computer.'])

    activity_head(b, '7.1', 'Is It Installed? Coverage Check', 'Individual (hands-on)', '45 min',
                  'Check that every host has the enterprise security solutions the SOP requires, and find coverage gaps (PC 2.1).',
                  'assets/soc_status_sop.txt; assets/endpoint_inventory.csv; assets/coverage_report.csv (CTM Virtual Lab: ~/day7/)')
    b.h2('Instructions')
    b.numbered([
        'Read the required-solutions table: grep -A4 "Host type" ~/day7/soc_status_sop.txt',
        'List the hosts and their type: cut -d, -f1,3,4 ~/day7/endpoint_inventory.csv',
        'Read the console report: cat ~/day7/coverage_report.csv. Count both files with wc -l.',
        'For every host, decide: no gap, AV missing, EDR missing, SIEM agent missing, or not enrolled.',
        'Remember the Tier 3 rule before you mark a gap.',
    ])
    b.h2('Work Space')
    b.table(15, [[h, ''] for h in ['DC-01', 'FS-01', 'FS-02', 'CORE-DB-01', 'WEB-01', 'SCAN-01', 'PAY-PC-02', 'FIN-PC-03', 'HR-LT-07', 'ENG-PC-11', 'QA-PC-05', 'MKT-PC-09', 'LOAN-PC-08', 'LOAN-PC-03', 'IT-PC-01', 'ADM-PC-02', 'DEV-PC-02']],
            header=['Host', 'Coverage (gap or no gap)'])
    b.table(12, [['Number of hosts with a gap', ''], ['Tier 1 server with no SIEM agent (and why it matters)', ''], ['Why DEV-PC-02 is not a gap', '']])
    b.h2('Deliverable')
    b.p('Completed coverage check (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Compared the inventory with the console report, including the host never enrolled', 'Applied the required-solutions table correctly (Linux, Tier 3)', 'Found all four gaps'])

    activity_head(b, '7.2', 'Is It Operational? Health Check', 'Individual (hands-on)', '60 min',
                  'Check every agent against the six operational checks and record the check that fails (PC 2.2).',
                  'assets/agent_health.csv; assets/soc_status_sop.txt (CTM Virtual Lab: ~/day7/)')
    b.h2('Instructions')
    b.numbered([
        'Read checks B1–B6: grep -A8 "^B1" ~/day7/soc_status_sop.txt. "Now" is 09:30.',
        'Show the export: Import-Csv day7\\agent_health.csv | Format-Table',
        'Check each row: service, real-time, check-in, content date, version, tamper protection.',
        'Mark Operational or Not operational and write the first check that fails.',
        'Find the failure that Day 5\'s incident explains.',
    ])
    b.h2('Work Space')
    b.table(9, [[f'H-{n:02d}', '', '', '', ''] for n in range(1, 15)], header=['Check', 'Host / Solution', 'Status', 'Failed Check', 'Notes'])
    b.table(12, [['Number not operational', ''], ['Failure explained by Day 5 (and why)', '']])
    b.h2('Deliverable')
    b.p('Completed health check (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Applied all six checks to every row', 'Identified the six agents that are not operational with the correct check', 'Linked the FIN-PC-03 check-in failure to the Day 5 isolation'])

    activity_head(b, '7.3', 'Can It Clean or Delete the Issue?', 'Individual (hands-on)', '60 min',
                  'Decide for each open detection whether the security solution can clean or delete it, and what to report (PC 2.3).',
                  'assets/open_detections.csv; assets/security_policies.csv; assets/soc_status_sop.txt (CTM Virtual Lab: ~/day7/)')
    b.h2('Instructions')
    b.numbered([
        'Read the action codes and rules C1–C4: grep -A22 "^SECTION C" ~/day7/soc_status_sop.txt',
        'List the detections: Import-Csv day7\\open_detections.csv | Format-Table detection_id, host, threat, severity, last_action',
        'For each detection, find the host\'s policy (grep <host> ~/day7/security_policies.csv) and the action code for that severity.',
        'Check the exclusions and the threat type (ransomware, rootkit, boot sector = re-image).',
        'Choose: can clean (Yes / No / Re-image), the reason, and the next step.',
    ])
    b.h2('Work Space')
    b.table(9, [[f'D7-0{n}', '', '', '', ''] for n in range(1, 9)], header=['Detection', 'Can Clean?', 'Reason (C1–C4)', 'Next Step', 'Notes'])
    b.table(12, [['Host whose EDR cannot stop anything', '']])
    b.h2('Deliverable')
    b.p('Completed capability check (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Read the action code for the correct severity', 'Applied exclusions and the re-image rule', 'Chose the correct report for every detection that cannot be cleaned'])

    activity_head(b, '7.4', 'Check Your Own Workstation', 'Individual (hands-on)', '45 min',
                  'Run the full SOC-SOP-03 check on your own lab workstation and decide what to report.',
                  'CTM Virtual Lab: your WKS-LAB workstation (PowerShell)')
    b.h2('Instructions')
    b.numbered([
        'Services: Get-Service. Is CSFalconService there, and is it Running? Are WinDefend and WazuhSvc Running?',
        'Defender: Get-MpComputerStatus | Format-List RealTimeProtectionEnabled, IsTamperProtected, AntivirusSignatureLastUpdated',
        'Wazuh agent: Get-Content "C:\\Program Files (x86)\\ossec-agent\\ossec.log" -Tail 4',
        'Clean-up policy: Get-MpPreference | Format-List HighThreatDefaultAction, SevereThreatDefaultAction, ExclusionPath',
        'Decide what to report. Every seat is different.',
    ])
    b.h2('Work Space')
    b.table(12, [['Defender: installed and operational?', ''], ['Falcon EDR service', ''], ['Wazuh agent connected? Last keep-alive', ''],
                 ['HighThreatDefaultAction / ExclusionPath', ''], ['Can Defender clean a High threat in Downloads? Why?', ''], ['Report to the Shift Lead?', '']])
    b.h2('Deliverable')
    b.p('Completed workstation status check (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Checked installed, operational and clean-up capability for each solution', 'Read the agent log, not only the service status', 'Correct report decision with the reason'])

    b.h1('Self-Check', new_page=True)
    b.h2('A. Multiple Choice')
    b.p('Encircle the letter of the best answer.')
    b.mcq([
        ('A host is in the endpoint inventory but not in the console report. This means:', ['It is fully protected', 'It was never enrolled: a coverage gap', 'It is a Linux server', 'It is turned off']),
        ('The Wazuh service is Running but the log says "Lost connection with manager". The agent is:', ['Operational', 'Not operational', 'Not installed', 'Quarantined']),
        ('HighThreatDefaultAction is 6. A High threat will be:', ['Quarantined', 'Removed', 'Allowed', 'Re-imaged']),
        ('A rootkit was found in the boot sector. The correct action is:', ['Clean', 'Quarantine', 'Re-image', 'Allow']),
        ('EDR in "Detect only" mode can:', ['Block and remove threats', 'Raise alerts but not stop threats', 'Re-image the PC', 'Update signatures']),
    ])
    b.h2('B. True or False')
    b.p('Write TRUE if the statement is correct, FALSE if it is not.')
    b.table(17, [['1', 'No alerts from a host always means the host is safe.', ''],
                 ['2', 'Signatures dated 2026-10-28 pass the content check on 2026-11-05.', ''],
                 ['3', 'Excluding the Downloads folder makes it easier for malware to stay.', ''],
                 ['4', 'A Level I analyst may change the security policy to fix a problem.', '']], header=['No.', 'Statement', 'Answer'])
    b.h2('C. Short Answer')
    b.p('1. Name the three questions of Element 2 and one PowerShell command that helps answer each.')
    b.p('2. Why can ransomware not be "cleaned" even after the antivirus deletes the ransomware file?')
    b.h1('Reflection')
    b.p('What was the most important thing you learned today, and how will you apply it in a Security Operations Center?')
    b.h2('Trainer Sign-off')
    b.table(18, [['☐ Competent', '', ''], ['☐ Not Yet Competent', '', '']], header=['Overall Result', 'Trainer Remarks', 'Trainer Signature / Date'])
    b.save(os.path.join(OUT, 'Day07_Student_Activities.docx'))


if __name__ == '__main__':
    handout()
    activities()
