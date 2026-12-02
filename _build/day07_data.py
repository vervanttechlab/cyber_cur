"""day07_data.py - writes the Day 7 (Security Solution Status Check) lab files. Fictitious, training only.

Assets (Day_07.../assets): soc_status_sop.txt, endpoint_inventory.csv, coverage_report.csv, agent_health.csv,
                           security_policies.csv, open_detections.csv
Demo files (Day_07.../demo): demo_endpoints.csv, demo_coverage.csv, demo_agent_health.csv
Activity 7.4 uses each seat's own workstation (Get-Service, Get-MpComputerStatus, Get-MpPreference, the Wazuh agent log).
Now = Thursday 2026-11-05 09:30 PHT (same lab day as Days 5-6). CSV fields never contain commas.
Run once (python -I day07_data.py); the outputs are committed. Reads nothing, connects nowhere.
"""
import os

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DAY = os.path.join(REPO, 'Day_07_Security_Solution_Status_Check')
ASSETS, DEMO = os.path.join(DAY, 'assets'), os.path.join(DAY, 'demo')


def write(folder, name, text):
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, name), 'w', encoding='utf-8', newline='\n') as f:
        f.write(text if text.endswith('\n') else text + '\n')


def csv(head, rows):
    for r in rows:
        assert all(',' not in str(x) for x in r), r
    return '\n'.join([head] + [','.join(map(str, r)) for r in rows])


SOP = r"""SOC-SOP-03  SECURITY SOLUTION STATUS CHECK  (training SOP, lab.local)
Version 1.0  -  run at the start of every shift and whenever an alert looks wrong.
Now (for this lab) = Thursday 2026-11-05 09:30 PHT.

========================================================================
SECTION A  IS IT INSTALLED?  (PC 2.1)  -  required security solutions
========================================================================
  Host type                         AV (Defender)   EDR (Falcon)   SIEM agent (Wazuh)
  Windows server or workstation     required        required       required
  Linux server                      -               required       required
  Tier 3 test PC (isolated VLAN)    required        not required   required
A host in endpoint_inventory.csv that is missing a required solution, or that
is not in the console's coverage report at all (never enrolled), is a
COVERAGE GAP: record it and report it to the Shift Lead.

========================================================================
SECTION B  IS IT OPERATIONAL?  (PC 2.2)  -  every check must pass
========================================================================
B1  Service ............ Running
B2  Real-time .......... On (antivirus only)
B3  Check-in ........... last check-in no more than 60 minutes before now
B4  Content ............ signatures / detection content dated 2026-11-02 or later
                         (no more than 3 days old)
B5  Version ............ at or above the minimum supported version:
                         Defender platform 4.18.24  -  Falcon sensor 7.10  -  Wazuh 4.7
B6  Tamper protection .. On
One failed check = NOT OPERATIONAL. Record the failed check and report it.

========================================================================
SECTION C  CAN IT CLEAN OR DELETE THE ISSUE?  (PC 2.3)
========================================================================
C1  Defender action codes (Get-MpPreference ...ThreatDefaultAction):
        1 = Clean   2 = Quarantine   3 = Remove   6 = Allow   8 = User defined
        9 = No action   10 = Block
    The solution CAN clean or delete only when the action for the threat's
    severity is 1, 2, 3 or 10.
C2  An exclusion (ExclusionPath) that covers the threat's folder means the
    solution will NOT act on it. User-writable folders (Downloads, Desktop,
    Temp, Documents) must never be excluded.
C3  EDR in "Detect only" mode raises alerts but cannot stop or remove
    anything. Required mode: "Prevent".
C4  Ransomware, rootkits and boot-sector infections cannot be trusted to a
    clean: the host must be RE-IMAGED by IT, even if the file was deleted.
Action words used by the consoles (Range of Variables): Failed, Clean,
Delete, Quarantine, Blocked, Re-image.
If the solution cannot clean or delete the issue, report it to the Shift Lead
with the reason (policy, exclusion, detect-only mode, re-image needed).
"""

E_HEAD = 'host,os,type,tier'
ENDPOINTS = [
    ('DC-01', 'Windows Server 2022', 'Windows server', 1), ('FS-01', 'Windows Server 2022', 'Windows server', 1),
    ('FS-02', 'Windows Server 2019', 'Windows server', 1), ('CORE-DB-01', 'Ubuntu 22.04', 'Linux server', 1),
    ('WEB-01', 'Ubuntu 24.04', 'Linux server', 1), ('SCAN-01', 'Ubuntu 24.04', 'Linux server', 2),
    ('PAY-PC-02', 'Windows 11', 'Windows workstation', 1), ('FIN-PC-03', 'Windows 11', 'Windows workstation', 2),
    ('HR-LT-07', 'Windows 11', 'Windows workstation', 2), ('ENG-PC-11', 'Windows 10', 'Windows workstation', 2),
    ('QA-PC-05', 'Windows 10', 'Windows workstation', 2), ('MKT-PC-09', 'Windows 11', 'Windows workstation', 2),
    ('LOAN-PC-08', 'Windows 11', 'Windows workstation', 2), ('LOAN-PC-03', 'Windows 11', 'Windows workstation', 2),
    ('IT-PC-01', 'Windows 11', 'Windows workstation', 2), ('ADM-PC-02', 'Windows 11', 'Windows workstation', 2),
    ('DEV-PC-02', 'Windows 11', 'Tier 3 test PC', 3),
]
C_HEAD = 'host,av_defender,edr_falcon,siem_wazuh'
I, N, NA = 'Installed', 'Not installed', 'N/A'
COVERAGE = [  # LOAN-PC-03 is missing on purpose: never enrolled
    ('DC-01', I, I, I), ('FS-01', I, I, I), ('FS-02', I, N, I), ('CORE-DB-01', NA, I, N), ('WEB-01', NA, I, I),
    ('SCAN-01', NA, I, I), ('PAY-PC-02', I, I, I), ('FIN-PC-03', I, I, I), ('HR-LT-07', I, I, I), ('ENG-PC-11', I, N, I),
    ('QA-PC-05', I, I, I), ('MKT-PC-09', I, I, I), ('LOAN-PC-08', I, I, I), ('IT-PC-01', I, I, I), ('ADM-PC-02', I, I, I),
    ('DEV-PC-02', I, N, I),
]
H_HEAD = 'check_id,host,solution,version,service,realtime,last_checkin,content_date,tamper'
HEALTH = [
    ('H-01', 'DC-01', 'Defender', '4.18.24090', 'Running', 'On', '2026-11-05 09:24', '2026-11-05', 'Off'),
    ('H-02', 'DC-01', 'Falcon', '7.14', 'Running', '-', '2026-11-05 09:27', '2026-11-05', 'On'),
    ('H-03', 'FS-01', 'Defender', '4.18.24090', 'Running', 'On', '2026-11-05 09:21', '2026-11-04', 'On'),
    ('H-04', 'CORE-DB-01', 'Falcon', '7.12', 'Running', '-', '2026-11-05 09:29', '2026-11-05', 'On'),
    ('H-05', 'WEB-01', 'Wazuh', '4.7.5', 'Running', '-', '2026-11-05 09:28', '2026-11-05', 'On'),
    ('H-06', 'PAY-PC-02', 'Falcon', '7.02', 'Running', '-', '2026-11-05 09:26', '2026-11-05', 'On'),
    ('H-07', 'FIN-PC-03', 'Falcon', '7.14', 'Running', '-', '2026-11-05 08:21', '2026-11-05', 'On'),
    ('H-08', 'HR-LT-07', 'Defender', '4.18.24090', 'Running', 'Off', '2026-11-05 09:18', '2026-11-05', 'On'),
    ('H-09', 'ENG-PC-11', 'Defender', '4.18.24090', 'Running', 'On', '2026-11-05 09:25', '2026-11-05', 'On'),
    ('H-10', 'QA-PC-05', 'Defender', '4.18.24090', 'Running', 'On', '2026-11-05 09:22', '2026-10-28', 'On'),
    ('H-11', 'MKT-PC-09', 'Wazuh', '4.7.5', 'Stopped', '-', '2026-11-05 09:01', '2026-11-05', 'On'),
    ('H-12', 'LOAN-PC-08', 'Defender', '4.18.24090', 'Running', 'On', '2026-11-05 09:23', '2026-11-05', 'On'),
    ('H-13', 'IT-PC-01', 'Falcon', '7.14', 'Running', '-', '2026-11-05 09:28', '2026-11-05', 'On'),
    ('H-14', 'ADM-PC-02', 'Wazuh', '4.8.0', 'Running', '-', '2026-11-05 09:29', '2026-11-05', 'On'),
]
P_HEAD = 'host,low_action,moderate_action,high_action,severe_action,edr_mode,exclusions'
POLICIES = [
    ('FIN-PC-03', 2, 2, 2, 3, 'Prevent', 'none'),
    ('LOAN-PC-08', 2, 2, 2, 3, 'Prevent', 'C:\\Users\\aramos\\Downloads'),
    ('HR-LT-07', 2, 2, 2, 3, 'Prevent', 'none'),
    ('DEV-PC-02', 6, 2, 2, 3, '-', 'none'),
    ('IT-PC-01', 2, 2, 3, 3, 'Prevent', 'C:\\SecTest'),
    ('ADM-PC-02', 2, 2, 2, 3, 'Prevent', 'none'),
    ('PAY-PC-02', 2, 2, 2, 9, 'Prevent', 'none'),
    ('QA-PC-05', 2, 2, 2, 3, 'Detect only', 'none'),
]
D_HEAD = 'detection_id,host,threat,severity,path,last_action'
DETECTIONS = [
    ('D7-01', 'FIN-PC-03', 'Ransom:Win32/Lockd.A', 'Severe', 'C:\\Users\\lmanalo\\AppData\\Local\\Temp\\svcupd.exe', 'Blocked (process stopped)'),
    ('D7-02', 'LOAN-PC-08', 'Trojan:Win32/Wacatac.B!ml', 'High', 'C:\\Users\\aramos\\Downloads\\invoice_scan.exe', 'None'),
    ('D7-03', 'HR-LT-07', 'Trojan:Win32/Agent.QX', 'High', 'C:\\Users\\mreyes\\Desktop\\payslip_viewer.exe', 'Quarantine'),
    ('D7-04', 'DEV-PC-02', 'PUA:Win32/Presenoker', 'Low', 'C:\\Users\\dev\\Downloads\\FreeConverterSetup.exe', 'Allowed'),
    ('D7-05', 'IT-PC-01', 'Virus:Win32/Expiro.gen!F', 'High', 'C:\\Users\\rmendoza\\Tools\\putty.exe', 'Remove'),
    ('D7-06', 'ADM-PC-02', 'Rootkit:Win64/Zerobit.A', 'Severe', 'Boot sector (disk 0)', 'Failed'),
    ('D7-07', 'PAY-PC-02', 'Trojan:Win32/Phonzy.A!ml', 'Severe', 'C:\\Users\\jreyes\\AppData\\Roaming\\sync.exe', 'None'),
    ('D7-08', 'QA-PC-05', 'Virus:Win32/Neshta.A', 'High', '\\\\FS-01\\Installers\\officetools_setup.exe', 'Quarantine'),
]

# ------------------------------------------------------------------ demo files (the school from Days 5-6)
DEMO_ENDPOINTS = [
    ('SIS-01', 'Windows Server 2022', 'Windows server', 1), ('REG-PC-01', 'Windows 11', 'Windows workstation', 1),
    ('LIB-PC-02', 'Windows 10', 'Windows workstation', 2), ('MKT-PC-04', 'Windows 11', 'Windows workstation', 2),
    ('PORTAL-01', 'Ubuntu 24.04', 'Linux server', 1), ('LAB-PC-15', 'Windows 11', 'Tier 3 test PC', 3),
]
DEMO_COVERAGE = [  # MKT-PC-04 never enrolled
    ('SIS-01', I, I, I), ('REG-PC-01', I, I, I), ('LIB-PC-02', I, N, I), ('PORTAL-01', NA, I, N), ('LAB-PC-15', I, N, I),
]
DEMO_HEALTH = [
    ('DH-1', 'SIS-01', 'Defender', '4.18.24090', 'Running', 'On', '2026-11-05 09:26', '2026-11-05', 'On'),
    ('DH-2', 'REG-PC-01', 'Defender', '4.18.24090', 'Running', 'On', '2026-11-05 09:12', '2026-10-30', 'On'),
    ('DH-3', 'REG-PC-01', 'Falcon', '7.14', 'Stopped', '-', '2026-11-05 06:40', '2026-11-05', 'On'),
    ('DH-4', 'LIB-PC-02', 'Wazuh', '4.7.5', 'Running', '-', '2026-11-05 09:27', '2026-11-05', 'On'),
]

if __name__ == '__main__':
    write(ASSETS, 'soc_status_sop.txt', SOP)
    write(ASSETS, 'endpoint_inventory.csv', csv(E_HEAD, ENDPOINTS))
    write(ASSETS, 'coverage_report.csv', csv(C_HEAD, COVERAGE))
    write(ASSETS, 'agent_health.csv', csv(H_HEAD, HEALTH))
    write(ASSETS, 'security_policies.csv', csv(P_HEAD, POLICIES))
    write(ASSETS, 'open_detections.csv', csv(D_HEAD, DETECTIONS))
    write(DEMO, 'demo_endpoints.csv', csv(E_HEAD, DEMO_ENDPOINTS))
    write(DEMO, 'demo_coverage.csv', csv(C_HEAD, DEMO_COVERAGE))
    write(DEMO, 'demo_agent_health.csv', csv(H_HEAD, DEMO_HEALTH))
    print('Day 7 files written:', len(ENDPOINTS), 'endpoints,', len(HEALTH), 'health checks,', len(DETECTIONS), 'detections')
