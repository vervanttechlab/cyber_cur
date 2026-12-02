"""day06_data.py - writes the Day 6 (Alert Triage and Ticketing) lab files. Fictitious, training only.

Assets (Day_06.../assets): soc_triage_sop.txt, asset_inventory.csv, change_calendar.txt, alert_details.csv,
                           borderline_alerts.csv, ticket_template.txt
Demo files (Day_06.../demo): demo_assets.csv, demo_alert_details.csv, demo_borderline.csv, demo_changes.txt
Activity 6.1 continues the Day 5 story: it assesses the Day 5 queue (~/day5/alert_queue.csv) using alert_details.csv.
The demo files are deliberately different from the assets, so the videos never give away activity answers.
Run once (python -I day06_data.py); the outputs are committed. Reads nothing, connects nowhere.
CSV fields never contain commas (semicolons are used instead), so cut and awk work on every file.
"""
import os

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DAY = os.path.join(REPO, 'Day_06_Alert_Triage_and_Ticketing')
ASSETS, DEMO = os.path.join(DAY, 'assets'), os.path.join(DAY, 'demo')


def write(folder, name, text):
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, name), 'w', encoding='utf-8', newline='\n') as f:
        f.write(text if text.endswith('\n') else text + '\n')


def csv(head, rows):
    for r in rows:
        assert all(',' not in str(x) for x in r), r
    return '\n'.join([head] + [','.join(map(str, r)) for r in rows])


SOP = r"""SOC-SOP-02  ALERT ASSESSMENT AND TICKETING  (training SOP, lab.local)
Version 1.0  -  follows SOC-SOP-01 (intake). Applies to every Level I analyst.
All times are Philippine Standard Time (PHT, UTC+8).

Assess every received alert against the PRE-IDENTIFIED CRITERIA, in this order:
  STEP 1 ROUTINE   - is it expected, approved activity?
  STEP 2 DETECTION - what does the evidence show happened?
  STEP 3 THREAT    - how dangerous is it?
  STEP 4 ASSET     - how important is the affected computer? (asset_inventory.csv)
  STEP 5 PRIORITY and TICKET

========================================================================
STEP 1  ROUTINE CRITERIA  (check first; a routine match ends the assessment)
========================================================================
RT1  Security solution updates (Defender signatures, Wazuh rules).
RT2  Internal vulnerability scans from SCAN-01 (10.10.1.60),
     Tuesday and Thursday 08:00-10:00.
RT3  External vulnerability scan by the approved vendor from 198.51.100.23,
     Thursday 09:00-11:00 (change CHG-1142).
RT4  Backups by scbackup.exe (SafeCopy, signed).
RT5  Work covered by an APPROVED change in change_calendar.txt: same host,
     same person, inside the change window.
RT6  Agent keep-alive and health messages.
Routine = record it with the RT code. No ticket.

========================================================================
STEP 2  DETECTION CRITERIA  (read the details, not only the rule name)
========================================================================
CONFIRMED       the evidence shows the malicious activity HAPPENED: the
                program ran, the logon succeeded, data left, files changed.
                (also called a TRUE POSITIVE)
BLOCKED         a real malicious attempt, but a security solution STOPPED it
                before it took effect: denied, blocked, quarantined before
                it ran.
FALSE POSITIVE  the alert fired, but the evidence shows the activity was
                NOT malicious.
RED FLAGS (SOC-SOP-01 Section C: ransomware, PE infection) always count as
CONFIRMED, even when one of their steps was quarantined or blocked: the
ransomware or the infection is already on the network.

========================================================================
STEP 3  THREAT CRITERIA
========================================================================
Critical  a red flag from SOC-SOP-01 Section C (ransomware, PE infection).
High      a confirmed compromise of an account or a host, or sensitive data
          that left the organization.
Medium    an attack attempt against us that was blocked or failed; malware
          quarantined before it ran.
Low       nuisance: potentially unwanted apps (PUA), adware, internet noise
          blocked at the edge.

========================================================================
STEP 4  ASSET TIER  (asset_inventory.csv; use the AFFECTED computer)
========================================================================
Tier 1  business-critical (domain controller, core banking, payroll,
        servers, the public website, the internet firewall)
Tier 2  business computers (staff workstations and laptops)
Tier 3  low impact (isolated test and lab machines)

========================================================================
STEP 5  PRIORITY MATRIX and TICKET RULES
========================================================================
                 Tier 1   Tier 2   Tier 3
   Critical       P1       P1       P1
   High           P1       P2       P2
   Medium         P2       P3       P3
   Low            P3       P4       P4
Response target: P1 15 minutes (call the Shift Lead) - P2 1 hour - P3 4 hours
                 - P4 next business day.
Priority is set for CONFIRMED and BLOCKED alerts. False positives and
routine alerts get no priority.

TICKET RULES (PC 1.5: issue a ticket upon CONFIRMATION of detection)
T1  CONFIRMED -> issue an incident ticket (ticket_template.txt).
T2  ONE ticket per incident. Alerts and reports about the same incident
    (same host or same attacker, same story) are LINKED to that one ticket.
T3  BLOCKED -> record in the shift log with its priority. No ticket unless
    the Shift Lead asks.
T4  FALSE POSITIVE -> record in the shift log and request rule tuning.
T5  ROUTINE -> record in the shift log with the RT code.
"""

ASSET_HEAD = 'host,ip,role,department,tier'
ASSETS_ROWS = [
    ('DC-01', '10.10.1.10', 'Domain controller', 'IT', 1),
    ('FS-01', '10.10.1.20', 'File server (Finance and Installers shares)', 'IT', 1),
    ('FS-02', '10.10.1.21', 'Backup server', 'IT', 1),
    ('CORE-DB-01', '10.10.1.30', 'Core banking database', 'IT', 1),
    ('SCAN-01', '10.10.1.60', 'Internal vulnerability scanner', 'IT', 2),
    ('WEB-01', '172.16.10.5', 'Public loan application website', 'Digital', 1),
    ('EDGE-FW-01', '203.0.113.10', 'Internet firewall', 'IT', 1),
    ('VPN-GW-01', '203.0.113.20', 'Company VPN gateway (Davao data center)', 'IT', 1),
    ('PAY-PC-02', '10.10.20.42', 'Payroll workstation', 'HR', 1),
    ('FIN-PC-03', '10.10.20.43', 'Accounting workstation', 'Finance', 2),
    ('HR-LT-07', '10.10.20.47', 'HR laptop', 'HR', 2),
    ('ENG-PC-11', '10.10.20.61', 'Engineering workstation', 'Engineering', 2),
    ('QA-PC-05', '10.10.20.65', 'QA workstation', 'Engineering', 2),
    ('MKT-PC-09', '10.10.20.66', 'Marketing workstation', 'Marketing', 2),
    ('LOAN-PC-08', '10.10.20.78', 'Loans workstation', 'Loans', 2),
    ('LOAN-PC-03', '10.10.20.73', 'Loans workstation', 'Loans', 2),
    ('IT-PC-01', '10.10.20.11', 'IT security workstation', 'IT', 2),
    ('ADM-PC-02', '10.10.20.12', 'IT admin workstation', 'IT', 2),
    ('WKS-LAB-*', '10.10.20.101-140', 'Training lab workstations', 'Training', 2),
    ('DEV-PC-02', '10.10.40.12', 'Developer test PC (isolated lab VLAN)', 'Engineering', 3),
]

CHANGES = r"""CHANGE CALENDAR  -  approved changes for Thursday 2026-11-05  (lab.local)
Only APPROVED changes count as routine (SOC-SOP-02 RT5): same host, same person, inside the window.

CHG-1142  APPROVED   External vulnerability scan by the contracted vendor
          Source 198.51.100.23 -> WEB-01, EDGE-FW-01     every Thursday 09:00-11:00
CHG-2201  APPROVED   Monthly antivirus test with the EICAR test file
          IT-PC-01, by rmendoza (IT Security)            2026-11-05 10:00-10:30
CHG-2203  APPROVED   Patch deployment with deploy_patches.ps1 (signed: LAB IT Code Signing)
          ADM-PC-02, by ajimenez (IT Operations)         2026-11-05 09:00-12:00
CHG-2209  PENDING    New help-desk accounts on DC-01 (not yet approved - do NOT treat as routine)
          DC-01, by jtorres (IT Operations)              2026-11-06 13:00-14:00
"""

# Activity 6.1: details for every Day 5 queue alert (alert_id matches ~/day5/alert_queue.csv)
D_HEAD = 'alert_id,affected_asset,result,details'
DETAILS = [
    ('Q-5001', 'DC-01', 'Success', '18 failed logons for svc_backup from 10.10.30.41 (VPN) then a SUCCESSFUL logon at 08:01:58; svc_backup never logs on from VPN'),
    ('Q-5002', 'HR-LT-07', 'Quarantined', 'invoice_nov.exe quarantined on download at 08:05:31; the file never ran'),
    ('Q-5003', 'EDGE-FW-01', 'Denied', '64 inbound RDP attempts from the internet (192.0.2.8) all denied; nothing reached the LAN'),
    ('Q-5004', 'WEB-01', 'Blocked', "SQL injection ' OR 1=1 on /loan/apply.php blocked with 403; no data returned"),
    ('Q-5005', 'FIN-PC-03', 'Executed', '24 files renamed to .lockd by svcupd.exe (unsigned); README_RESTORE_FILES.txt created (red flags R1 R2)'),
    ('Q-5006', 'PAY-PC-02', 'Allowed', 'Payroll_Nov.xlsx (2.3 MB; 312 employee salaries) uploaded to a personal cloud drive by jreyes; DLP policy is monitor-only'),
    ('Q-5007', 'ENG-PC-11', 'Executed', 'pdfreader_setup.exe (unsigned) modified 9 installers on \\\\FS-01\\Installers (red flag V1)'),
    ('Q-5008', 'QA-PC-05', 'Quarantined', 'Virus:Win32/Neshta.A in vpnclient_setup.exe from \\\\FS-01\\Installers; same detection again at 09:02 (red flags V2 V3)'),
    ('Q-5009', 'DC-01', 'Information', 'Defender security intelligence updated to 1.421.130.0 (scheduled update)'),
    ('Q-5010', 'MKT-PC-09', 'Denied', 'MKT-PC-09 (10.10.20.66) tried to reach threat-feed IP 203.0.113.140:443; denied by the firewall'),
    ('Q-5011', 'FIN-PC-03', 'Blocked', 'svcupd.exe ran vssadmin delete shadows /all /quiet; blocked by EDR (red flag R3); same process as Q-5005'),
    ('Q-5012', 'WEB-01', 'Logged', '412 requests for random paths (404) from 198.51.100.23 starting 09:24 on Thursday'),
    ('Q-5013', 'DEV-PC-02', 'Blocked', 'PUA:Win32/Presenoker installer blocked before it ran'),
]

# Activity 6.2: borderline alerts (true positive, false positive or routine?)
B_HEAD = 'alert_id,time,source,rule_name,host,user,details'
BORDER = [
    ('B-01', '2026-11-05 10:12:40', 'AV', 'Virus:DOS/EICAR_Test_File detected', 'IT-PC-01', 'rmendoza', 'C:\\SecTest\\eicar.com quarantined; rmendoza ran the monthly antivirus test'),
    ('B-02', '2026-11-05 09:41:07', 'EDR', 'PowerShell script changes settings on many computers', 'ADM-PC-02', 'ajimenez', 'deploy_patches.ps1 signed by LAB IT Code Signing; pushed updates to 40 PCs'),
    ('B-03', '2026-11-05 09:33:15', 'SIEM', 'Impossible travel: Cebu then Davao in 10 minutes', 'MAIL-01', 'grace.lim', 'Logon from the Cebu office (10.10.50.14) at 09:23; then from 203.0.113.20 (geolocated to Davao) at 09:33'),
    ('B-04', '2026-11-05 02:14:22', 'SIEM', 'User added to Domain Admins', 'DC-01', 'svc_backup', 'Account helpdesk3 created and added to Domain Admins by svc_backup at 02:14'),
    ('B-05', '2026-11-05 08:20:03', 'IDS', 'ET SCAN Nmap scan detected', 'CORE-DB-01', '-', 'Port scan of 10.10.1.0/24 from 10.10.1.60 between 08:20 and 08:47'),
    ('B-06', '2026-11-05 09:47:51', 'AV', 'Trojan:Win32/Wacatac.B!ml detected', 'LOAN-PC-08', 'aramos', 'aramos restored invoice_scan.exe from quarantine at 09:44 and ran it; the process now connects to 203.0.113.140 every 60 seconds'),
    ('B-07', '2026-11-05 10:05:36', 'DLP', 'Credit card numbers in file upload', 'LOAN-PC-03', 'mtan', 'Loan_Accounts.xlsx uploaded to the core banking portal; the 16-digit values are loan account numbers; none passes the card-number (Luhn) check'),
    ('B-08', '2026-11-05 10:21:09', 'WAF', 'SQL injection: SELECT keyword in parameter', 'WEB-01', '-', 'GET /search?q=select+committee+loan+rates from 10.10.20.88; normal search page returned (200); no SQL syntax in the request'),
]

TICKET = r"""INCIDENT TICKET TEMPLATE  (SOC-SOP-02 T1, T2)       lab ticketing system: SOC Desk
Ticket ID ......... INC-20261105-NNN   (NNN = next number, starting at 101)
Title ............. <what happened> on <host>             e.g. "Ransomware activity on FIN-PC-03"
Opened ............ date and time (PHT)
Linked alerts ..... every alert ID and report ID about this incident (rule T2)
Affected asset .... host, role and tier (asset_inventory.csv)
Category .......... Ransomware / PE infection / Account compromise / Data leak / Malware / Other
Priority .......... P1-P4 from the priority matrix (STEP 5)
Evidence .......... the facts that CONFIRM the detection (counts, names, times)
Actions taken ..... what you (Level I) already did, e.g. "user told to unplug the network cable"
Assigned to ....... Shift Lead (P1) / Tier 2 analyst (P2-P3) / IT Helpdesk (P4)
Status ............ New
Write facts, not guesses. Do not include passwords or full personal data (Data Privacy Act, RA 10173).
"""

# ------------------------------------------------------------------ demo files (a school, different from the bank in the assets)
DEMO_ASSETS = [
    ('SIS-01', '10.20.1.15', 'Student information system (grades and records)', 'Registrar', 1),
    ('REG-PC-01', '10.20.10.21', 'Registrar workstation (student records)', 'Registrar', 1),
    ('LIB-PC-02', '10.20.10.32', 'Library workstation', 'Library', 2),
    ('MKT-PC-04', '10.20.10.44', 'Marketing workstation', 'Marketing', 2),
    ('EDGE-FW-01', '203.0.113.30', 'Internet firewall', 'IT', 1),
    ('LAB-PC-15', '10.20.40.15', 'Computer laboratory PC (isolated student lab)', 'IT', 3),
]
DEMO_DETAILS = [
    ('D5-01', 'REG-PC-01', 'Success', "7 failed logons for tess at the registrar's own desk (logon type 2) then success; Caps Lock confirmed by phone"),
    ('D5-02', 'LIB-PC-02', 'Executed', '5 files renamed to .crypt9 by winhelper.exe (unsigned) and HOW_TO_GET_FILES_BACK.txt created (red flags R1 R2)'),
    ('D5-03', 'EDGE-FW-01', 'Denied', '12 inbound SSH attempts from the internet (198.51.100.77) all denied'),
    ('D5-04', 'REG-PC-01', 'Allowed', 'Grades_2026.xlsx (1 840 student grades) emailed to a personal gmail.com address; DLP policy is monitor-only'),
    ('D5-05', 'MKT-PC-04', 'Executed', 'keygen.exe modified 3 installers in D:\\Shared\\Marketing; Virus:Win32/Sality.AT found (red flags V1 V2)'),
    ('D5-06', 'LIB-PC-02', 'Information', 'Wazuh agent keep-alive restored after a network restart'),
]
DEMO_BORDER = [
    ('DB-1', '2026-11-05 13:05:10', 'AV', 'Virus:DOS/EICAR_Test_File detected', 'LAB-PC-15', 'jcruz', 'eicar.com quarantined; jcruz (IT) ran the semester antivirus test'),
    ('DB-2', '2026-11-05 13:22:41', 'SIEM', 'Impossible travel: Manila then Iloilo in 5 minutes', 'MAIL-01', 'baquino', 'Logon from the campus (10.20.10.77) at 13:17; then from 203.0.113.35 (geolocated to Iloilo) at 13:22'),
    ('DB-3', '2026-11-05 13:40:02', 'SIEM', 'User added to Administrators', 'SIS-01', 'enroll_bot', 'Account sysadm2 created and added to Administrators by enroll_bot; enroll_bot normally only imports enrollment files'),
]
DEMO_CHANGES = r"""CHANGE CALENDAR  -  approved changes for 2026-11-05  (school demo)
CHG-3101  APPROVED   Semester antivirus test with the EICAR test file
          LAB-PC-15, by jcruz (IT)                        2026-11-05 13:00-13:30
NOTE: 203.0.113.35 is the school's VPN gateway (Iloilo campus data room).
"""

if __name__ == '__main__':
    write(ASSETS, 'soc_triage_sop.txt', SOP)
    write(ASSETS, 'asset_inventory.csv', csv(ASSET_HEAD, ASSETS_ROWS))
    write(ASSETS, 'change_calendar.txt', CHANGES)
    write(ASSETS, 'alert_details.csv', csv(D_HEAD, DETAILS))
    write(ASSETS, 'borderline_alerts.csv', csv(B_HEAD, BORDER))
    write(ASSETS, 'ticket_template.txt', TICKET)
    write(DEMO, 'demo_assets.csv', csv(ASSET_HEAD, DEMO_ASSETS))
    write(DEMO, 'demo_alert_details.csv', csv(D_HEAD, DEMO_DETAILS))
    write(DEMO, 'demo_borderline.csv', csv(B_HEAD, DEMO_BORDER))
    write(DEMO, 'demo_changes.txt', DEMO_CHANGES)
    print('Day 6 files written:', len(DETAILS), 'alert details,', len(BORDER), 'borderline alerts,', len(ASSETS_ROWS), 'assets')
