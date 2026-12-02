"""day08_data.py - writes the Day 8 (Manual Checking and Verification) lab files. Fictitious, training only.

The "samples" are harmless TEXT files that stand in for suspicious programs (no real malware, nothing executable).
Their SHA-256 hashes are computed here, so the console report, the threat-intelligence list and the vendor
known-good list always agree with the files. One console hash is deliberately different (file changed after detection).
Assets: soc_verification_sop.txt, detections_to_verify.csv, threat_intel_hashes.txt, known_good_hashes.txt,
        samples/*.sample, remediation_events.csv, post_action_check.csv, vendor_bulletin.txt, update_status.csv
Demo:   demo_detections.csv, demo_threat_intel.txt, samples/*.sample, demo_remediation_events.csv, demo_post_check.csv
Run once (python -I day08_data.py). Reads nothing, connects nowhere.
"""
import hashlib, os

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DAY = os.path.join(REPO, 'Day_08_Manual_Checking_and_Verification')
ASSETS, DEMO = os.path.join(DAY, 'assets'), os.path.join(DAY, 'demo')


def write(folder, name, text):
    os.makedirs(folder, exist_ok=True)
    with open(os.path.join(folder, name), 'w', encoding='utf-8', newline='\n') as f:
        f.write(text if text.endswith('\n') else text + '\n')


def csv(head, rows):
    for r in rows:
        assert all(',' not in str(x) for x in r), r
    return '\n'.join([head] + [','.join(map(str, r)) for r in rows])


def sample(name, host, salt):
    body = (f'CTM VIRTUAL LAB - SIMULATED SAMPLE (this is a text file, not malware)\n'
            f'Original file name : {name}\nCollected from     : {host}\n'
            f'Placeholder bytes  : ' + hashlib.sha256(f'{name}|{salt}'.encode()).hexdigest()[:48] + '\n')
    return body, hashlib.sha256(body.encode()).hexdigest()


SOP = r"""SOC-SOP-04  MANUAL CHECKING AND VERIFICATION  (training SOP, lab.local)
Version 1.0  -  never trust a single screen: check it yourself.

========================================================================
V1  CHECK THE DETECTION  (PC 3.1)
========================================================================
V1.1  Get the sample (or the file on the host) and compute its SHA-256 hash:
        Linux:   sha256sum <file>        Windows:  Get-FileHash <file>
V1.2  Compare it with the hash the console reported.
        Different hash -> the file CHANGED after the detection: verdict HASH MISMATCH.
V1.3  Look the hash up:
        in threat_intel_hashes.txt  -> VERIFIED MALICIOUS
        in known_good_hashes.txt    -> FALSE POSITIVE (the vendor publishes it)
        in neither                  -> UNKNOWN: escalate to Tier 2 for analysis

========================================================================
V2  CHECK THE ACTION  (PC 3.2)
========================================================================
V2.1  Find the action event in the Defender Operational log:
        1117 = action taken        1118 = action failed (non-critical)
        1119 = action failed (critical)
V2.2  Check the result on the host: the file must be GONE (Test-Path = False)
      after Quarantine or Remove. "Blocked" means it was never written.
V2.3  Event 1117 but the file is still there -> NOT VERIFIED.
      Event 1118 or 1119 -> FAILED.
      NOT VERIFIED or FAILED -> escalate the failed action to Tier 2 (Day 9).

========================================================================
V3  CHECK AND PATCH THE UPDATES  (PC 3.3)
========================================================================
V3.1  Compare signature, engine and platform versions with vendor_bulletin.txt.
V3.2  Older signatures   -> update now: Update-MpSignature, then verify the new
                             version (Get-MpComputerStatus) and event 2000.
      Older engine or platform -> request the update from IT (change needed).

========================================================================
V4  SCAN THE INFECTED SYSTEM  (PC 3.4)
========================================================================
V4.1  Update the signatures FIRST (V3), so the scan knows the newest threats.
V4.2  Run a FULL scan on an infected system:  Start-MpScan -ScanType FullScan
      (a quick scan only checks the usual hiding places).
V4.3  Verify: scan finished (event 1001), what it found (Get-MpThreat,
      event 1116) and the action (event 1117 or 1118, Test-Path).
V4.4  Record the result. An action that failed is escalated (Day 9).
"""

# ------------------------------------------------------------------ 8.1 detections to verify
CASES = [  # id, host, threat, original file, verdict, console hash differs?
    ('V-01', 'LOAN-PC-08', 'Trojan:Win32/Wacatac.B!ml', 'invoice_scan.exe', 'intel', False),
    ('V-02', 'IT-PC-01', 'Virus:Win32/Expiro.gen!F', 'putty.exe', 'good', False),
    ('V-03', 'HR-LT-07', 'Trojan:Win32/Agent.QX', 'payslip_viewer.exe', 'intel', True),
    ('V-04', 'FIN-PC-03', 'Ransom:Win32/Lockd.A', 'svcupd.exe', 'intel', False),
    ('V-05', 'PAY-PC-02', 'Trojan:Win32/Phonzy.A!ml', 'sync.exe', 'none', False),
]
samples, det_rows, intel, good = {}, [], [], []
for i, (vid, host, threat, name, kind, changed) in enumerate(CASES):
    body, h = sample(name, host, vid)
    samples[f'{vid}_{name}.sample'] = body
    console = hashlib.sha256(f'earlier version of {name}'.encode()).hexdigest() if changed else h
    det_rows.append((vid, host, threat, name, f'samples/{vid}_{name}.sample', console))
    if kind == 'intel': intel.append((console if changed else h, threat))  # the threat feed knows the hash the console saw
    if kind == 'good': good.append((h, f'{name} 0.81 (official release)'))
intel += [(hashlib.sha256(f'feed{n}'.encode()).hexdigest(), f'Trojan:Win32/Feed.{n}') for n in range(3)]
good += [(hashlib.sha256(f'good{n}'.encode()).hexdigest(), f'vendor tool {n}') for n in range(2)]
intel.sort(); good.sort()

# ------------------------------------------------------------------ 8.2 check the action
R_HEAD = 'event_id,time,host,threat,path,action,detail'
REMED = [
    ('1117', '2026-11-05 08:06:12', 'HR-LT-07', 'Trojan:Win32/Agent.QX', 'C:\\Users\\mreyes\\Desktop\\payslip_viewer.exe', 'Quarantine', 'No additional actions required'),
    ('1117', '2026-11-05 09:02:33', 'QA-PC-05', 'Virus:Win32/Neshta.A', '\\\\FS-01\\Installers\\officetools_setup.exe', 'Quarantine', 'No additional actions required'),
    ('1118', '2026-11-05 09:47:55', 'LOAN-PC-08', 'Trojan:Win32/Wacatac.B!ml', 'C:\\Users\\aramos\\Downloads\\invoice_scan.exe', 'Quarantine', 'Error 0x80070020: file in use by another process'),
    ('1117', '2026-11-05 10:01:40', 'IT-PC-01', 'Virus:Win32/Expiro.gen!F', 'C:\\Users\\rmendoza\\Tools\\putty.exe', 'Remove', 'No additional actions required'),
    ('1119', '2026-11-05 10:12:08', 'PAY-PC-02', 'Trojan:Win32/Phonzy.A!ml', 'C:\\Users\\jreyes\\AppData\\Roaming\\sync.exe', 'Quarantine', 'Critical error 0x80070005: access denied'),
    ('1117', '2026-11-05 10:20:51', 'DEV-PC-02', 'PUA:Win32/Presenoker', 'C:\\Users\\dev\\Downloads\\FreeConverterSetup.exe', 'Block', 'No additional actions required'),
]
P_HEAD = 'host,path,file_present,checked_at'
POST = [
    ('HR-LT-07', 'C:\\Users\\mreyes\\Desktop\\payslip_viewer.exe', 'No', '2026-11-05 10:30'),
    ('QA-PC-05', '\\\\FS-01\\Installers\\officetools_setup.exe', 'No', '2026-11-05 10:30'),
    ('LOAN-PC-08', 'C:\\Users\\aramos\\Downloads\\invoice_scan.exe', 'Yes', '2026-11-05 10:31'),
    ('IT-PC-01', 'C:\\Users\\rmendoza\\Tools\\putty.exe', 'Yes', '2026-11-05 10:31'),
    ('PAY-PC-02', 'C:\\Users\\jreyes\\AppData\\Roaming\\sync.exe', 'Yes', '2026-11-05 10:32'),
    ('DEV-PC-02', 'C:\\Users\\dev\\Downloads\\FreeConverterSetup.exe', 'No', '2026-11-05 10:32'),
]

# ------------------------------------------------------------------ 8.3 updates
BULLETIN = """VENDOR BULLETIN  -  Microsoft Defender Antivirus  (training copy, 2026-11-05)
Latest security intelligence (signatures) : 1.421.130.0   released 2026-11-05 06:00
Latest engine version                     : 1.1.24090.11
Latest platform version                   : 4.18.24090.11
Older signatures: update now (Update-MpSignature). Older engine/platform: request the update from IT.
"""
U_HEAD = 'host,signature_version,engine_version,platform_version'
UPDATES = [
    ('DC-01', '1.421.130.0', '1.1.24090.11', '4.18.24090.11'), ('FS-01', '1.421.118.0', '1.1.24090.11', '4.18.24090.11'),
    ('PAY-PC-02', '1.421.130.0', '1.1.24090.11', '4.18.24090.11'), ('FIN-PC-03', '1.421.112.0', '1.1.24090.11', '4.18.24090.11'),
    ('HR-LT-07', '1.421.130.0', '1.1.24070.4', '4.18.24090.11'), ('QA-PC-05', '1.419.477.0', '1.1.24090.11', '4.18.24090.11'),
    ('LOAN-PC-08', '1.421.130.0', '1.1.24090.11', '4.18.24060.7'), ('IT-PC-01', '1.421.130.0', '1.1.24090.11', '4.18.24090.11'),
]

# ------------------------------------------------------------------ demo (the school)
DEMO_CASES = [('DV-1', 'LIB-PC-02', 'Ransom:Win32/Crypt9.A', 'winhelper.exe', 'intel', False),
              ('DV-2', 'REG-PC-01', 'Trojan:Win32/Uwamson.A!ml', 'gradebook_sync.exe', 'none', False),
              ('DV-3', 'MKT-PC-04', 'Virus:Win32/Sality.AT', 'photoeditor_setup.exe', 'intel', True)]
d_samples, d_det, d_intel = {}, [], []
for vid, host, threat, name, kind, changed in DEMO_CASES:
    body, h = sample(name, host, vid)
    d_samples[f'{vid}_{name}.sample'] = body
    console = hashlib.sha256(f'earlier version of {name}'.encode()).hexdigest() if changed else h
    d_det.append((vid, host, threat, name, f'samples/{vid}_{name}.sample', console))
    if kind == 'intel': d_intel.append((console if changed else h, threat))
d_intel.sort()
DEMO_REMED = [
    ('1117', '2026-11-05 08:16:02', 'LIB-PC-02', 'Ransom:Win32/Crypt9.A', 'C:\\Users\\jsantos\\AppData\\Roaming\\winhelper.exe', 'Quarantine', 'No additional actions required'),
    ('1117', '2026-11-05 09:22:10', 'MKT-PC-04', 'Virus:Win32/Sality.AT', 'D:\\Shared\\Marketing\\photoeditor_setup.exe', 'Quarantine', 'No additional actions required'),
    ('1118', '2026-11-05 09:40:31', 'REG-PC-01', 'Trojan:Win32/Uwamson.A!ml', 'C:\\Users\\tess\\AppData\\Local\\gradebook_sync.exe', 'Quarantine', 'Error 0x80070020: file in use by another process'),
]
DEMO_POST = [
    ('LIB-PC-02', 'C:\\Users\\jsantos\\AppData\\Roaming\\winhelper.exe', 'No', '2026-11-05 10:05'),
    ('MKT-PC-04', 'D:\\Shared\\Marketing\\photoeditor_setup.exe', 'Yes', '2026-11-05 10:05'),
    ('REG-PC-01', 'C:\\Users\\tess\\AppData\\Local\\gradebook_sync.exe', 'Yes', '2026-11-05 10:06'),
]

if __name__ == '__main__':
    D_HEAD = 'detection_id,host,threat,original_name,sample,console_sha256'
    write(ASSETS, 'soc_verification_sop.txt', SOP)
    write(ASSETS, 'detections_to_verify.csv', csv(D_HEAD, det_rows))
    write(ASSETS, 'threat_intel_hashes.txt', '# Threat intelligence feed (lab): SHA-256  detection\n' + '\n'.join(f'{h}  {t}' for h, t in intel))
    write(ASSETS, 'known_good_hashes.txt', '# Vendor-published known-good files (lab): SHA-256  file\n' + '\n'.join(f'{h}  {t}' for h, t in good))
    for n, b in samples.items(): write(os.path.join(ASSETS, 'samples'), n, b)
    write(ASSETS, 'remediation_events.csv', csv(R_HEAD, REMED))
    write(ASSETS, 'post_action_check.csv', csv(P_HEAD, POST))
    write(ASSETS, 'vendor_bulletin.txt', BULLETIN)
    write(ASSETS, 'update_status.csv', csv(U_HEAD, UPDATES))
    write(DEMO, 'demo_detections.csv', csv(D_HEAD, d_det))
    write(DEMO, 'demo_threat_intel.txt', '# Threat intelligence feed (school demo): SHA-256  detection\n' + '\n'.join(f'{h}  {t}' for h, t in d_intel))
    for n, b in d_samples.items(): write(os.path.join(DEMO, 'samples'), n, b)
    write(DEMO, 'demo_remediation_events.csv', csv(R_HEAD, DEMO_REMED))
    write(DEMO, 'demo_post_check.csv', csv(P_HEAD, DEMO_POST))
    print('Day 8 files written:', len(samples), 'samples,', len(REMED), 'action events,', len(UPDATES), 'update rows;', len(d_samples), 'demo samples')
