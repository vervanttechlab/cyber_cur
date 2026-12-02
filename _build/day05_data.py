"""day05_data.py - writes the Day 5 (Checking for Alerts) lab files. Fictitious, training only.

Assets (Day_05.../assets): soc_alert_sop.txt, alert_queue.csv, incident_reports.txt, edr_file_events.csv
Demo files (Day_05.../demo): demo_alert_queue.csv, demo_incident_reports.txt, demo_edr_events.csv
The demo files are deliberately different from the assets, so the demo videos never give away activity answers.
Run once (python -I day05_data.py); the outputs are committed. Reads nothing, connects nowhere.
All times are Philippine Standard Time (PHT, UTC+8). IPs use documentation and private ranges only.
"""
import os

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DAY = os.path.join(REPO, 'Day_05_Checking_for_Alerts')
ASSETS, DEMO = os.path.join(DAY, 'assets'), os.path.join(DAY, 'demo')


def write(folder, name, text):
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, name), 'w', encoding='utf-8', newline='\n') as f:
        f.write(text if text.endswith('\n') else text + '\n')


# ------------------------------------------------------------------ the SOP (shared by Activities 5.1-5.4 and the demos)
SOP = r"""SOC-SOP-01  ALERT AND REPORT INTAKE  (training SOP, lab.local)
Version 1.2  -  applies to every Level I monitoring analyst
All times are Philippine Standard Time (PHT, UTC+8).

========================================================================
SECTION A  -  DETECTION ALERTS (SIEM, AV, Firewall, WAF, DLP, EDR, NDR)
========================================================================
A1  Check the alert queue at the start of the shift and every 15 minutes.
A2  ACKNOWLEDGE each new alert (set status to Acknowledged) within:
        Critical ........ 15 minutes
        High ............ 30 minutes
        Medium .......... 120 minutes
        Low ............. 480 minutes (8 hours)
        Informational ... no acknowledgment needed (auto-closed)
    Waiting time = now - received time. Over the limit = SLA BREACH:
    acknowledge it at once and tell the Shift Lead.
A3  RECORD the receipt: alert ID, time received, source, host, rule, severity, status.
A4  CHECK FOR RED FLAGS at once (Section C). Red flags go first, whatever the queue order.
A5  Do NOT close, delete or re-rate an alert. Assessment and ticketing follow SOC-SOP-02 (Day 6).

========================================================================
SECTION B  -  INCIDENT REPORTS FROM PEOPLE
            (phone call, walk-in, email, SMS, chat, video conference)
========================================================================
B1  Record: report ID, channel, date/time received, reporter name, department,
    callback number, what they saw (their own words), affected computer/account,
    and anything they already did.
B2  Verify the reporter. For phone, SMS and chat, call back on the number in the
    company directory, not the number that contacted you.
B3  NEVER ask for, or give, a password or one-time PIN (OTP). A request to share
    a password or OTP, or to bypass a control, is itself a possible SOCIAL
    ENGINEERING attempt: do not comply, verify by callback, and report it.
B4  Not a security matter (for example, printer, projector or hardware faults):
    record it and redirect the person to the IT Helpdesk (local 4100).
B5  If the report matches a Section C red flag, escalate immediately.

========================================================================
SECTION C  -  RED FLAG DETECTIONS  (escalate IMMEDIATELY to the Shift Lead
            by phone, local 4401, then record it)
========================================================================
RANSOMWARE red flags
  R1  Many files renamed with the same new extension in a short time.
  R2  A ransom note file appears (names like README_RESTORE_FILES.txt,
      HOW_TO_DECRYPT.txt).
  R3  Shadow copy or backup deletion attempt (vssadmin delete shadows,
      wbadmin delete catalog).
  R4  A detection name that contains "Ransom".
PE INFECTION / VIRUS red flags  (PE = Portable Executable: .exe, .dll files)
  V1  Many .exe or .dll files modified that should not change (installer
      folders, System32) by a process that is not an approved updater.
  V2  A detection name that starts with "Virus:" (a file infector).
  V3  The same detection on several hosts that used the same shared folder.
NOT a red flag: the same kind of activity by APPROVED software that is signed
  by its vendor:
      scbackup.exe  (SafeCopy Backup Agent, signer: SafeCopy Software Inc.)
      TiWorker.exe  (Windows Update, signer: Microsoft Windows)
FIRST RESPONSE for ransomware (Level I): ask the user to unplug the network
  cable or turn off Wi-Fi. Do NOT shut the PC down (evidence is lost). Never
  pay or contact the attacker. The Shift Lead decides on isolation.
"""

# ------------------------------------------------------------------ Activity 5.1: the shift's alert queue (now = 09:30)
Q_HEAD = 'alert_id,received,source,product,rule_name,severity,host,status,acknowledged'
QUEUE = [
    ('Q-5001', '08:02:14', 'SIEM', 'Wazuh SIEM', 'Brute force: 18 logon failures then success', 'High', 'DC-01', 'Acknowledged', '08:21:40'),
    ('Q-5002', '08:05:31', 'AV', 'Microsoft Defender Antivirus', 'Trojan:Win32/Wacatac.B!ml quarantined', 'Medium', 'HR-LT-07', 'Acknowledged', '08:40:02'),
    ('Q-5003', '08:11:09', 'Firewall', 'FortiGate NGFW', 'Inbound RDP denied (64 attempts in 5 min)', 'Low', 'EDGE-FW-01', 'Acknowledged', '09:02:30'),
    ('Q-5004', '08:18:47', 'WAF', 'ModSecurity WAF', 'SQL injection blocked on /loan/apply.php', 'Medium', 'WEB-01', 'Acknowledged', '08:52:15'),
    ('Q-5005', '08:26:03', 'EDR', 'CrowdStrike Falcon EDR', 'Mass file rename by unsigned process', 'Critical', 'FIN-PC-03', 'Acknowledged', '08:49:55'),
    ('Q-5006', '08:33:40', 'DLP', 'Symantec DLP', 'Payroll file uploaded to personal cloud storage', 'High', 'PAY-PC-02', 'New', ''),
    ('Q-5007', '08:41:12', 'NDR', 'Darktrace NDR', 'Unusual SMB writes to \\\\FS-01\\Installers', 'High', 'ENG-PC-11', 'New', ''),
    ('Q-5008', '08:47:59', 'AV', 'Microsoft Defender Antivirus', 'Virus:Win32/Neshta.A in vpnclient_setup.exe', 'High', 'QA-PC-05', 'New', ''),
    ('Q-5009', '09:05:20', 'SIEM', 'Wazuh SIEM', 'Windows Defender signatures updated', 'Informational', 'DC-01', 'New', ''),
    ('Q-5010', '09:12:44', 'Firewall', 'FortiGate NGFW', 'Outbound connection to threat-feed IP blocked', 'Medium', 'EDGE-FW-01', 'New', ''),
    ('Q-5011', '09:18:05', 'EDR', 'CrowdStrike Falcon EDR', 'Shadow copy deletion attempt blocked (vssadmin)', 'Critical', 'FIN-PC-03', 'New', ''),
    ('Q-5012', '09:24:36', 'WAF', 'ModSecurity WAF', 'Directory scan from 198.51.100.23 (404 burst)', 'Low', 'WEB-01', 'New', ''),
    ('Q-5013', '09:27:10', 'AV', 'Microsoft Defender Antivirus', 'PUA:Win32/Presenoker blocked', 'Low', 'DEV-PC-02', 'New', ''),
]


def queue_csv(rows, day='2026-11-05'):
    out = [Q_HEAD]
    for a, rec, src, prod, rule, sev, host, status, ack in rows:
        out.append(','.join([a, f'{day} {rec}', src, prod, rule, sev, host, status, f'{day} {ack}' if ack else '']))
    return '\n'.join(out)


# ------------------------------------------------------------------ Activity 5.2: incident reports from people
def report(rid, channel, received, frm, contact, body):
    return (f'=== REPORT {rid} ===\nCHANNEL : {channel}\nRECEIVED: 2026-11-05 {received}\nFROM    : {frm}\n'
            f'CONTACT : {contact}\nMESSAGE :\n' + '\n'.join('  ' + ln for ln in body.strip('\n').split('\n')) + '\n')


REPORTS = [
    report('IR-01', 'Phone call', '08:29', 'Liza Manalo, Accounting', 'local 2215 (matches the directory)', '''
"Hello, SOC? My Excel files on the Finance shared drive will not open. Their
names now end in .lockd, like Budget_Q4.xlsx.lockd. A text file named
README_RESTORE_FILES.txt also appeared on my desktop. My PC is FIN-PC-03.
I have not touched anything yet. What should I do?"'''),
    report('IR-02', 'Walk-in', '08:52', 'Paolo Cruz, Engineering', 'local 3120 (matches the directory)', '''
Paolo came to the SOC desk in person. He says that at about 08:39 he ran
pdfreader_setup.exe from his Downloads folder on ENG-PC-11. Since then,
the antivirus on his teammate's PC (QA-PC-05) has shown "Virus" pop-ups
for installers they both copied from \\\\FS-01\\Installers.'''),
    report('IR-03', 'Email', '09:01', 'Grace Lim, Branch Operations (Cebu)', 'grace.lim@lab.local, local 5230', '''
Subject: FW: Mailbox verification required
"I received the email below from 'IT Support <it-support@lab-mail-verify.example>'.
It says my mailbox will be deleted today unless I log in at the link.
I did NOT click the link. Forwarding it to you as an attachment."'''),
    report('IR-04', 'SMS', '09:07', 'Unknown mobile number (+63 9xx xxx 4417)', 'The SMS says: "Sir Ramon, IT Infrastructure"', '''
"Good morning SOC, this is Sir Ramon from IT. I am locked out of the admin
console and I am in a meeting. A one-time PIN will arrive on the SOC phone
in a minute. Please text it to me right away. Urgent, thanks."'''),
    report('IR-05', 'Chat', '09:15', 'Mark Villanueva, Customer Service', 'chat ID mvillanueva (local 2290)', '''
"Hi SOC! The printer on the 3rd floor keeps saying paper jam and our
team cannot print the customer forms. Can you please fix it?"'''),
    report('IR-06', 'Video conference', '09:22', 'Ana Ramos, Loans Department', 'Google Meet with the SOC, local 2340', '''
During the call Ana shared her screen. Her browser showed a full-screen
pop-up: "WARNING! Your computer is infected. Call Microsoft Support at
the number below." Her PC is LOAN-PC-08. She has not called the number.'''),
]

# ------------------------------------------------------------------ Activity 5.3: EDR file events
E_HEAD = 'time,host,process,signer,action,path,new_path,detection'
EV = []
fin_files = ['Budget_Q4', 'Payroll_Nov', 'Vendors_2026', 'Loans_Aging', 'Cash_Forecast', 'Audit_Notes', 'Branch_Sales', 'Collections',
             'GL_Export', 'Tax_Returns', 'Petty_Cash', 'Asset_Register']
proc_r = r'C:\Users\lmanalo\AppData\Local\Temp\svcupd.exe'
t = 8 * 3600 + 24 * 60 + 51  # 08:24:51
def hms(s): return f'{s // 3600:02d}:{s % 3600 // 60:02d}:{s % 60:02d}'
for i, n in enumerate(fin_files):  # 12 on the share + 12 in Documents = 24 renames
    for folder in (r'\\FS-01\Finance', r'C:\Users\lmanalo\Documents'):
        ext = 'docx' if n in ('Audit_Notes', 'Tax_Returns') else 'xlsx'
        EV.append((hms(t), 'FIN-PC-03', proc_r, 'Unsigned', 'Rename', f'{folder}\\{n}.{ext}', f'{folder}\\{n}.{ext}.lockd', ''))
        t += 4
    if i == 5:
        EV.append((hms(t), 'FIN-PC-03', proc_r, 'Unsigned', 'Create', r'\\FS-01\Finance\README_RESTORE_FILES.txt', '', '')); t += 2
EV.append((hms(t), 'FIN-PC-03', proc_r, 'Unsigned', 'Create', r'C:\Users\lmanalo\Documents\README_RESTORE_FILES.txt', '', '')); t += 3
EV.append((hms(t), 'FIN-PC-03', proc_r, 'Unsigned', 'Create', r'C:\Users\lmanalo\Desktop\README_RESTORE_FILES.txt', '', ''))
EV.append(('09:18:02', 'FIN-PC-03', proc_r, 'Unsigned', 'ProcessStart', r'C:\Windows\System32\vssadmin.exe delete shadows /all /quiet', '', 'Behavior:Win32/Ransom.ShadowDelete (blocked)'))

eng = r'C:\Users\pcruz\Downloads\pdfreader_setup.exe'
EV.append(('08:39:02', 'ENG-PC-11', r'C:\Windows\explorer.exe', 'Microsoft Windows', 'ProcessStart', eng, '', ''))
inst = ['vpnclient_setup', 'officetools_setup', 'printerdriver_setup', 'chatapp_setup', 'zipper_setup', 'browser_setup', 'meetings_setup', 'scanner_setup', 'pdfviewer_setup']
for i, n in enumerate(inst):
    EV.append((f'08:{39 + (i * 17 + 30) // 60:02d}:{(i * 17 + 30) % 60:02d}', 'ENG-PC-11', eng, 'Unsigned', 'Modify', rf'\\FS-01\Installers\{n}.exe', '', ''))
EV.append(('08:47:58', 'QA-PC-05', r'C:\Windows\explorer.exe', 'Microsoft Windows', 'ProcessStart', r'\\FS-01\Installers\vpnclient_setup.exe', '', ''))
EV.append(('08:47:59', 'QA-PC-05', r'C:\ProgramData\Microsoft\Windows Defender\MsMpEng.exe', 'Microsoft Windows', 'Quarantine', r'\\FS-01\Installers\vpnclient_setup.exe', '', 'Virus:Win32/Neshta.A'))
EV.append(('09:02:31', 'QA-PC-05', r'C:\ProgramData\Microsoft\Windows Defender\MsMpEng.exe', 'Microsoft Windows', 'Quarantine', r'\\FS-01\Installers\officetools_setup.exe', '', 'Virus:Win32/Neshta.A'))

bk = r'C:\Program Files\SafeCopy\scbackup.exe'
for i, n in enumerate(['Finance', 'HR', 'Loans', 'Operations', 'Legal', 'Marketing', 'IT', 'Audit']):
    EV.append((f'08:0{i // 2}:{(i * 23) % 60:02d}', 'FS-02', bk, 'SafeCopy Software Inc.', 'Create', rf'D:\Backup\2026-11-05\{n}_share.scbak', '', ''))
tw = r'C:\Windows\WinSxS\amd64_tiworker\TiWorker.exe'
for i, n in enumerate(['ntdll.dll', 'kernelbase.dll', 'win32k.sys', 'mshtml.dll', 'edgehtml.dll']):
    EV.append((f'08:5{i}:1{i}', 'HR-LT-07', tw, 'Microsoft Windows', 'Modify', rf'C:\Windows\System32\{n}', '', ''))
EV.sort(key=lambda e: (e[0], e[1]))


def events_csv(rows, day='2026-11-05'):
    return '\n'.join([E_HEAD] + [','.join([f'{day} {r[0]}', *r[1:]]) for r in rows])


# ------------------------------------------------------------------ demo files (different hosts, numbers and names)
DEMO_QUEUE = [
    ('D5-01', '08:04:12', 'SIEM', 'Wazuh SIEM', 'Logon failures on REG-PC-01 (7 in 2 min)', 'Medium', 'REG-PC-01', 'Acknowledged', '08:30:05'),
    ('D5-02', '08:15:40', 'EDR', 'CrowdStrike Falcon EDR', 'Ransom note file created on desktop', 'Critical', 'LIB-PC-02', 'Acknowledged', '08:36:18'),
    ('D5-03', '08:52:03', 'Firewall', 'FortiGate NGFW', 'Inbound SSH denied (12 attempts)', 'Low', 'EDGE-FW-01', 'New', ''),
    ('D5-04', '09:03:27', 'DLP', 'Symantec DLP', 'Student records emailed to external address', 'High', 'REG-PC-01', 'New', ''),
    ('D5-05', '09:21:50', 'AV', 'Microsoft Defender Antivirus', 'Virus:Win32/Sality.AT in setup files', 'High', 'MKT-PC-04', 'New', ''),
    ('D5-06', '09:26:31', 'SIEM', 'Wazuh SIEM', 'Agent keep-alive restored', 'Informational', 'LIB-PC-02', 'New', ''),
]
DEMO_REPORTS = [
    report('DR-1', 'Phone call', '08:17', 'Joy Santos, Library (school)', 'local 1802 (matches the directory)', '''
"Good morning! On the library PC, LIB-PC-02, all my Word files now end
in .crypt9, and a file called HOW_TO_GET_FILES_BACK.txt is on the desktop."'''),
    report('DR-2', 'SMS', '08:44', 'Unknown mobile number (+63 9xx xxx 0961)', 'The SMS says: "Ma\'am Tess, Registrar"', '''
"SOC, this is Ma'am Tess. Please reset my password and text me the new one
and the OTP. I cannot log in and enrollment starts at 9. Salamat!"'''),
    report('DR-3', 'Chat', '09:10', 'Ben Aquino, Faculty', 'chat ID baquino (local 1940)', '''
"Hello, the projector in Room 204 has no display. Can the SOC send someone?"'''),
]
DEMO_EV = []
lp = r'C:\Users\jsantos\AppData\Roaming\winhelper.exe'
for i, n in enumerate(['Thesis_Ch1', 'Thesis_Ch2', 'Book_List', 'Fines_2026', 'Inventory']):
    DEMO_EV.append((f'08:14:{10 + i * 6:02d}', 'LIB-PC-02', lp, 'Unsigned', 'Rename', rf'C:\Users\jsantos\Documents\{n}.docx', rf'C:\Users\jsantos\Documents\{n}.docx.crypt9', ''))
DEMO_EV.append(('08:14:44', 'LIB-PC-02', lp, 'Unsigned', 'Create', r'C:\Users\jsantos\Desktop\HOW_TO_GET_FILES_BACK.txt', '', ''))
for i, n in enumerate(['photoeditor_setup', 'fonts_setup', 'posterkit_setup']):
    DEMO_EV.append((f'09:2{i}:05', 'MKT-PC-04', r'C:\Users\rdizon\Downloads\keygen.exe', 'Unsigned', 'Modify', rf'D:\Shared\Marketing\{n}.exe', '', ''))
DEMO_EV.append(('09:21:50', 'MKT-PC-04', r'C:\ProgramData\Microsoft\Windows Defender\MsMpEng.exe', 'Microsoft Windows', 'Quarantine', r'D:\Shared\Marketing\photoeditor_setup.exe', '', 'Virus:Win32/Sality.AT'))
for i, n in enumerate(['user32.dll', 'shell32.dll', 'wininet.dll']):
    DEMO_EV.append((f'08:3{i}:40', 'REG-PC-01', r'C:\Windows\WinSxS\amd64_tiworker\TiWorker.exe', 'Microsoft Windows', 'Modify', rf'C:\Windows\System32\{n}', '', ''))
DEMO_EV.sort(key=lambda e: (e[0], e[1]))

if __name__ == '__main__':
    write(ASSETS, 'soc_alert_sop.txt', SOP)
    write(ASSETS, 'alert_queue.csv', queue_csv(QUEUE))
    write(ASSETS, 'incident_reports.txt', '\n'.join(REPORTS))
    write(ASSETS, 'edr_file_events.csv', events_csv(EV))
    write(DEMO, 'demo_alert_queue.csv', queue_csv(DEMO_QUEUE))
    write(DEMO, 'demo_incident_reports.txt', '\n'.join(DEMO_REPORTS))
    write(DEMO, 'demo_edr_events.csv', events_csv(DEMO_EV))
    print('Day 5 files written:', len(QUEUE), 'alerts,', len(REPORTS), 'reports,', len(EV), 'EDR events;', len(DEMO_EV), 'demo events')
