"""day09_data.py - writes the Day 9 (Case Follow-up and Escalation) lab files. Fictitious, training only.

Assets: soc_followup_sop.txt, case_results.csv, stakeholder_directory.csv, stakeholder_replies.txt, scan_logs.csv,
        escalation_template.txt
Demo:   demo_case_results.csv, demo_replies.txt, demo_scan_logs.csv
The cases continue the Day 5-8 story (same hosts and detections). CSV fields never contain commas.
Run once (python -I day09_data.py). Reads nothing, connects nowhere.
"""
import os

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DAY = os.path.join(REPO, 'Day_09_Case_Follow_up_and_Escalation')
ASSETS, DEMO = os.path.join(DAY, 'assets'), os.path.join(DAY, 'demo')


def write(folder, name, text):
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, name), 'w', encoding='utf-8', newline='\n') as f:
        f.write(text if text.endswith('\n') else text + '\n')


def csv(head, rows):
    for r in rows:
        assert all(',' not in str(x) for x in r), r
    return '\n'.join([head] + [','.join(map(str, r)) for r in rows])


SOP = r"""SOC-SOP-05  CASE FOLLOW-UP AND ESCALATION  (training SOP, lab.local)
Version 1.0  -  a case is not finished until the stakeholder confirms it, or it is escalated.

========================================================================
F1  VERIFY THE RESULTS WITH THE STAKEHOLDER  (PC 4.1)
========================================================================
F1.1  The stakeholder is the person responsible for the host: the user or
      the system owner in stakeholder_directory.csv. Call the DIRECTORY number.
F1.2  Tell them, in plain words: what was found, what the security solution
      did, and what they must do now (e.g. restart, change password).
F1.3  Ask them to confirm: are the symptoms gone? Anything unusual?
F1.4  Record the reply:
        Confirmed resolved ...... close the case (record who confirmed, when)
        Symptoms remain ......... RE-OPEN the case and re-check the host (Day 8)
        No reply ................ try again after 2 hours; after 2 tries,
                                  email the stakeholder's supervisor
F1.5  Never send passwords, and share only what the stakeholder needs
      (Data Privacy Act, RA 10173).

========================================================================
F2  CHECK THE SCAN LOGS FOR FAILED ACTIONS  (PC 4.2)
========================================================================
These Defender events are FAILED ACTIONS:
      1118  remediation action failed (non-critical)
      1119  remediation action failed (critical)
      1002  scan stopped before it finished
      1005  scan failed (engine error)
      2001  security intelligence update failed
These are NOT failures: 1000 scan started, 1001 scan finished, 1116 detected,
1117 action taken, 2000 update succeeded.

========================================================================
F3  ESCALATE A FAILED ACTION TO THE APPROPRIATE AUTHORITY  (PC 4.3)
========================================================================
Check the rules IN THIS ORDER; the FIRST rule that matches decides:
  E1  Ransomware, or confirmed data loss, affecting a Tier 1 asset
        -> Chief Information Security Officer (CISO)
  E2  Any other failed action on a red flag (ransomware, PE infection) or on
      a Tier 1 asset
        -> Information Security Manager
  E3  The security solution itself failed (events 1005 and 2001: engine
      error, update failure)
        -> Security solution vendor (open a vendor support case, and copy
           the IT department manager)
  E4  Any other failed action (file in use, access denied, scan stopped on a
      business computer)
        -> IT Department Manager
How: phone first, then the escalation record by email (escalation_template.txt).
Response targets: CISO 15 min - Information Security Manager 30 min -
IT Department Manager 2 hours - vendor support case: next business day.
Follow up if there is no response by the target time.
"""

R_HEAD = 'case_id,host,ticket,finding,action_result'
CASES = [
    ('C-01', 'HR-LT-07', 'INC-20261105-104', 'Trojan:Win32/Agent.QX in payslip_viewer.exe', 'Quarantined and verified (file gone)'),
    ('C-02', 'QA-PC-05', 'INC-20261105-102', 'Virus:Win32/Neshta.A in installers from FS-01', 'Quarantined and verified (file gone)'),
    ('C-03', 'DEV-PC-02', 'INC-20261105-107', 'PUA:Win32/Presenoker installer', 'Blocked before install'),
    ('C-04', 'IT-PC-01', 'INC-20261105-105', 'Virus:Win32/Expiro.gen!F in putty.exe (false positive confirmed)', 'Detection excluded for the official putty.exe hash'),
    ('C-05', 'ADM-PC-02', 'INC-20261105-106', 'Rootkit:Win64/Zerobit.A in the boot sector', 'Re-imaged by IT at 11:40'),
]
DIR_HEAD = 'host,stakeholder,role,department,directory_phone'
DIRECTORY = [
    ('HR-LT-07', 'Maria Reyes', 'HR Specialist', 'HR', 'local 2410'), ('QA-PC-05', 'Carlo Diaz', 'QA Engineer', 'Engineering', 'local 3155'),
    ('DEV-PC-02', 'Dev Team (owner: Leo Uy)', 'Test PC owner', 'Engineering', 'local 3170'), ('IT-PC-01', 'Rosa Mendoza', 'IT Security Officer', 'IT', 'local 4120'),
    ('ADM-PC-02', 'Alvin Jimenez', 'IT Operations Lead', 'IT', 'local 4135'), ('LOAN-PC-08', 'Ana Ramos', 'Loans Officer', 'Loans', 'local 2340'),
    ('PAY-PC-02', 'Jun Reyes', 'Payroll Officer', 'HR', 'local 2415'), ('FIN-PC-03', 'Liza Manalo', 'Accountant', 'Finance', 'local 2215'),
    ('FS-01', 'Ben Cruz (system owner)', 'File server owner', 'IT', 'local 4140'), ('ENG-PC-11', 'Paolo Cruz', 'Engineer', 'Engineering', 'local 3120'),
    ('MKT-PC-09', 'Joy Lim', 'Marketing Associate', 'Marketing', 'local 2290'), ('LOAN-PC-03', 'Mia Tan', 'Loans Officer', 'Loans', 'local 2335'),
]
REPLIES = """=== CASE C-01 ===  called Maria Reyes (local 2410) at 13:05
"Yes, the payslip viewer is gone and my laptop is normal. I restarted it as you asked. Thank you!"

=== CASE C-02 ===  called Carlo Diaz (local 3155) at 13:12
"The installers are blocked now, but every time I open the QA tools folder the antivirus pop-up
comes back with the same virus name. It happened again five minutes ago."

=== CASE C-03 ===  called Leo Uy (local 3170) at 13:20, no answer; tried again at 15:25, no answer

=== CASE C-04 ===  called Rosa Mendoza (local 4120) at 13:31
"Confirmed. putty works again and no more alerts. I checked the hash myself: it is the official release."

=== CASE C-05 ===  called Alvin Jimenez (local 4135) at 13:40
"The PC was re-imaged and restored from the clean image. It boots normally and the new scan is clean."
"""

S_HEAD = 'time,host,event_id,detail'
SCANS = [
    ('2026-11-05 11:02', 'HR-LT-07', 1001, 'Full scan finished; 0 threats remaining'),
    ('2026-11-05 11:05', 'LOAN-PC-08', 1118, 'Quarantine failed for Trojan:Win32/Wacatac.B!ml: file in use by another process'),
    ('2026-11-05 11:09', 'PAY-PC-02', 1119, 'Quarantine failed for Trojan:Win32/Phonzy.A!ml: access denied (critical)'),
    ('2026-11-05 11:12', 'LOAN-PC-03', 1005, 'Scan failed: engine error 0x80508023'),
    ('2026-11-05 11:15', 'IT-PC-01', 1117, 'Action taken: exclusion added for the official putty.exe hash'),
    ('2026-11-05 11:20', 'FIN-PC-03', 1118, 'Remove failed for Ransom:Win32/Lockd.A: file in use; \\\\FS-01\\Finance share still encrypted'),
    ('2026-11-05 11:24', 'DEV-PC-02', 1001, 'Quick scan finished; 0 threats'),
    ('2026-11-05 11:27', 'MKT-PC-09', 2001, 'Security intelligence update failed: error 0x80072ee2 (connection timed out)'),
    ('2026-11-05 11:31', 'ENG-PC-11', 1002, 'Full scan stopped before it finished: the user restarted the PC'),
    ('2026-11-05 11:34', 'DC-01', 2000, 'Security intelligence updated to 1.421.130.0'),
    ('2026-11-05 11:38', 'FS-01', 1117, 'Action taken: Quarantine of 9 infected installers'),
    ('2026-11-05 11:42', 'ADM-PC-02', 1000, 'Full scan started after re-image'),
    ('2026-11-05 11:58', 'ADM-PC-02', 1001, 'Full scan finished; 0 threats'),
]

TEMPLATE = r"""ESCALATION RECORD  (SOC-SOP-05 F3)                  send by email AFTER the phone call
Ticket ............ INC-20261105-NNN
Escalated to ...... name / role (CISO, Information Security Manager, IT Department Manager, vendor)
Rule .............. E1 / E2 / E3 / E4
Called at ......... time of the phone call (PHT)
Host and asset .... host, role, tier
What failed ....... event ID and detail from the scan log
Impact ............ what is still at risk
What is needed .... the decision or action you need from them
Response target ... from SOP F3 (15 min / 30 min / 2 hours / next business day)
Follow-up at ...... when you will check again if there is no response
Write facts. No passwords. Only the personal data needed (RA 10173).
"""

# ------------------------------------------------------------------ demo (the school)
DEMO_CASES = [
    ('DC-1', 'LIB-PC-02', 'INC-20261105-201', 'Ransom:Win32/Crypt9.A in winhelper.exe', 'Quarantined; library PC re-imaged by IT at 12:10'),
    ('DC-2', 'LAB-PC-15', 'INC-20261105-203', 'PUA:Win32/Presenoker installer', 'Blocked before install'),
]
DEMO_REPLIES = """=== CASE DC-1 ===  called Joy Santos, Library (local 1802, directory) at 13:02
"The PC is back and my files were restored from last night's backup. Everything opens normally."

=== CASE DC-2 ===  called Jose Cruz, IT lab custodian (local 1955, directory) at 13:10
"Students still see a 'Free Converter' window when they log in on LAB-PC-15."
"""
DEMO_SCANS = [
    ('2026-11-05 12:30', 'LIB-PC-02', 1001, 'Full scan finished; 0 threats'),
    ('2026-11-05 12:34', 'REG-PC-01', 1118, 'Quarantine failed for Trojan:Win32/Uwamson.A!ml: file in use by another process'),
    ('2026-11-05 12:40', 'MKT-PC-04', 1005, 'Scan failed: engine error 0x80508023'),
    ('2026-11-05 12:45', 'SIS-01', 2000, 'Security intelligence updated to 1.421.130.0'),
]

if __name__ == '__main__':
    write(ASSETS, 'soc_followup_sop.txt', SOP)
    write(ASSETS, 'case_results.csv', csv(R_HEAD, CASES))
    write(ASSETS, 'stakeholder_directory.csv', csv(DIR_HEAD, DIRECTORY))
    write(ASSETS, 'stakeholder_replies.txt', REPLIES)
    write(ASSETS, 'scan_logs.csv', csv(S_HEAD, SCANS))
    write(ASSETS, 'escalation_template.txt', TEMPLATE)
    write(DEMO, 'demo_case_results.csv', csv(R_HEAD, DEMO_CASES))
    write(DEMO, 'demo_replies.txt', DEMO_REPLIES)
    write(DEMO, 'demo_scan_logs.csv', csv(S_HEAD, DEMO_SCANS))
    print('Day 9 files written:', len(CASES), 'cases,', len(SCANS), 'scan log rows')
