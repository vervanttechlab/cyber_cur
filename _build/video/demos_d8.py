"""Day 8 demonstration videos (Manual Checking and Verification). Usage: python -I demos_d8.py [8.1|8.2|8.3|all]

Command output comes from the CTM Virtual Lab engine (labrun.lab) on the demo hosts. In Video 3 the commands run in one
session, so the update and the scans really change the demo workstation, exactly as in the Day 8 Practice mission.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import Beat as B, build  # noqa: E402
from labrun import lab as L, resolve  # noqa: E402

BEATS_ONLY = False
REPO = r'D:\cyber_cur'
OUT8 = os.path.join(REPO, 'Day_08_Manual_Checking_and_Verification', 'demo')
SHOTS = os.path.join(REPO, 'lab', 'e2e', 'shots')
UB = 'trainee@ubuntu-lab: ~/demo8   ·   Ubuntu 24.04 lab VM'
PS = 'Windows PowerShell  ·  WKS-TRN-07 (lab workstation)'
EV = "Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Windows Defender/Operational'; Id=1001,1116,1117} -MaxEvents 3 | Format-List TimeCreated, Id"


def finish(name, title, tag, beats):
    resolve(beats)
    return beats if BEATS_ONLY else build(name, title, tag, beats, OUT8, day=8)


def d8_demo1():
    beats = [
        B("A console says: malware found. Is it really? Today we check things ourselves. In this demonstration I verify three detections from the school using file hashes. A hash is a fingerprint of a file: change one byte and the whole fingerprint changes. Computing a hash only reads the file. It never runs it.",
          card={'kicker': 'DAY 8  ·  DEMONSTRATION 1 OF 3', 'title': 'Verify the Detection', 'sub': 'Hash it yourself · compare with the console\n· look it up', 'chips': ['Preview of Activity 8.1', 'About 4 minutes'],
                'code': ['$ cut -d, -f1,2,3,6 demo_detections.csv', '$ sha256sum samples/*', '$ grep 16f374d7 demo_threat_intel.txt']}),
        L("First, what the console reported: the detection ID, the host, the threat name, and the SHA-256 hash the console saw.",
          'linux', 'cut -d, -f1,2,3,6 ~/demo8/demo_detections.csv', window='ubuntu', title=UB, step='CONSOLE', hl=[(r'^DV-', 'blue')]),
        L("Now I compute the hashes myself with sha256sum. Remember, in this lab the samples are harmless text files that stand in for the real programs.",
          'linux', 'sha256sum ~/demo8/samples/*', step='HASH', hl=[(r'^2051', 'red')]),
        B("Compare them. DV-1 starts with one six f three seven: the same as the console. DV-2 starts with seven zero nine zero: the same. But DV-3 starts with two zero five one on disk, while the console saw zero e a seven. The file changed after it was detected. That is a hash mismatch: I cannot trust the old detection, so I record it and escalate it for a re-check.",
          note='DV-3: disk hash 2051... is different from the console hash 0ea7... = HASH MISMATCH'),
        L("Next, I look up the hashes that match in the threat intelligence list. DV-1, one six f three seven, is there: Ransom Win32 Crypt nine. A known ransomware file. Verified malicious.",
          'linux', 'grep 16f374d7 ~/demo8/demo_threat_intel.txt', clear=True, step='INTEL', hl=[(r'Ransom', 'red')], note='DV-1 is in the threat intelligence list = VERIFIED MALICIOUS'),
        L("DV-2, seven zero nine zero: grep prints nothing. It is not in the threat intelligence list, and the school has no known-good entry for it either. I cannot prove it is bad or good, so the SOP says: unknown, escalate to Tier 2 for analysis.",
          'linux', 'grep 7090719a ~/demo8/demo_threat_intel.txt', step='INTEL', note='DV-2: in neither list = UNKNOWN, escalate to Tier 2'),
        B("Here are my three verdicts. Three detections, three different answers, and none of them came from trusting the console alone.",
          window='editor', title='verification_demo8_1.txt', step='RESULT',
          editor="DETECTION  HASH = CONSOLE?  IN THREAT INTEL?  VERDICT\n"
                 "DV-1       Yes              Yes               {{darkred:Verified malicious}} (Ransom:Win32/Crypt9.A)\n"
                 "DV-2       Yes              No                Unknown - escalate to Tier 2\n"
                 "DV-3       {{darkred:No}}               No                Hash mismatch (file changed after detection)\n",
          note='Compute, compare, look up'),
        B("Your turn. In the CTM Virtual Lab, choose Day 8 and Activity 8.1. Five detections from the bank. Hash every sample, compare with the console, then look each hash up in the threat intelligence list and in the vendor's known-good list. One of them is a false positive.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 8.1\nin the CTM Virtual Lab', 'sub': 'sha256sum ~/day8/samples/*\nHash = console? · in threat intel? · verdict', 'chips': ['Day 8 in the day selector', 'Two reference lists'],
                'image': os.path.join(SHOTS, '28-day8-activity81.png'), 'caption': 'CTM Virtual Lab · Day 8 · Activity 8.1'}),
    ]
    return finish('Day08_Demo1_Verify_the_Detection', 'Demo 1  ·  Verify the Detection', 'D8-1', beats)


def d8_demo2():
    beats = [
        B("The security solution says it took action. Did it work? In this demonstration I check three actions from the school: first the event the antivirus wrote, then the host itself.",
          card={'kicker': 'DAY 8  ·  DEMONSTRATION 2 OF 3', 'title': 'Check the Action', 'sub': 'Event 1117, 1118 or 1119\n+ is the file really gone?', 'chips': ['Preview of Activity 8.2', 'About 3 minutes'],
                'code': ['> Import-Csv demo_remediation_events.csv', '  | Format-Table ...', '$ cat demo_post_check.csv']}),
        L("The action events, from the Defender Operational logs. Event 1117 means action taken. Event 1118 means the action failed: here, the file was in use by another process.",
          'win', r'Import-Csv demo8\demo_remediation_events.csv | Format-Table event_id, host, action, detail', window='powershell', title=PS, step='EVENTS', hl=[(r'^1118', 'red')]),
        L("Now the after-action check: someone looked on each computer for the file. On LIB-PC-02 the file is gone. On MKT-PC-04 the file is still present, even though event 1117 said quarantined. And on REG-PC-01 it is present, as you would expect after a failure.",
          'linux', 'cat ~/demo8/demo_post_check.csv', window='ubuntu', title=UB, step='HOST', hl=[(r',Yes,', 'red'), (r',No,', 'green')]),
        B("So only one action is verified. MKT-PC-04 is the dangerous one: the console looks fine, but the infected installer is still on the shared folder. An action you did not verify is an action you only hope happened. Both MKT-PC-04 and REG-PC-01 are escalated to Tier 2, which we will practise tomorrow.",
          window='editor', title='actions_demo8_2.txt', step='RESULT',
          editor="HOST       EVENT  FILE STILL PRESENT?  RESULT          NEXT STEP\n"
                 "LIB-PC-02  1117   No                   Action verified Record in the shift log\n"
                 "MKT-PC-04  1117   {{darkred:Yes}}                  {{darkred:Not verified}}    Escalate to Tier 2\n"
                 "REG-PC-01  1118   Yes                  {{darkred:Failed}}          Escalate to Tier 2\n",
          note='1117 + file still there = NOT VERIFIED'),
        B("Your turn. In the CTM Virtual Lab, choose Day 8 and Activity 8.2. Six actions on the bank's computers. For each one, read the event and the after-action check, and decide: verified, not verified, or failed.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 8.2\nin the CTM Virtual Lab', 'sub': 'Import-Csv day8\\remediation_events.csv\ncat ~/day8/post_action_check.csv', 'chips': ['Six actions', 'Check the host'],
                'image': os.path.join(SHOTS, '29-day8-activity82.png'), 'caption': 'CTM Virtual Lab · Day 8 · Activity 8.2'}),
    ]
    return finish('Day08_Demo2_Check_the_Action', 'Demo 2  ·  Check the Action', 'D8-2', beats)


def d8_demo3():
    beats = [
        B("WKS-TRN-07 is behaving strangely and we think it is infected. Performance criteria 3.3 and 3.4: check and patch the updates, then use the security solution to scan the infected system. Watch what happens if I take a shortcut first.",
          card={'kicker': 'DAY 8  ·  DEMONSTRATION 3 OF 3', 'title': 'Update, Then Scan\nthe Infected System', 'sub': 'A shortcut that misses it\n· the SOP way that finds it', 'chips': ['Preview of Activities 8.3 and 8.4', 'About 4 minutes'],
                'code': ['> Start-MpScan -ScanType QuickScan', '> Update-MpSignature', '> Start-MpScan -ScanType FullScan', '> Test-Path ...']}),
        L("First the versions. Signatures 1.421.112.0. The vendor bulletin says the latest is 1.421.130.0, so these signatures are out of date. The engine and platform versions match the bulletin.",
          'win', 'Get-MpComputerStatus | Format-List AntivirusSignatureVersion, AMEngineVersion, AMProductVersion', window='powershell', title=PS, step='VERSIONS', hl=[(r'1\.421\.112\.0', 'red')]),
        L("The shortcut: a quick scan with the old signatures. No threats found. It is tempting to write clean in the log, but a quick scan only looks in the usual hiding places, and yesterday's signatures do not know this week's threats.",
          'win', 'Start-MpScan -ScanType QuickScan', clear=True, step='SHORTCUT', hl=[(r'No threats found', 'amber')], note='Quick scan + old signatures: "No threats found" proves nothing'),
        L("The SOP way. Rule V3: update the signatures first. They go from 1.421.112.0 to 1.421.130.0.",
          'win', 'Update-MpSignature', clear=True, step='UPDATE', hl=[(r'1\.421\.130\.0', 'green')]),
        L("Rule V4: on an infected system, run a full scan. This time Defender finds a threat: Trojan Win32 Vigorf.",
          'win', 'Start-MpScan -ScanType FullScan', step='FULL SCAN', hl=[(r'1 threat detected', 'red')]),
        L("Now verify. The newest event first: scan finished, 1001. Then 1117, action taken. Then 1116, detection. The full scan found it and quarantined it.",
          'win', EV, clear=True, step='EVENTS', hl=[(r'Id\s+: 111[67]', 'amber')]),
        L("And the host itself: the file was in the user's AppData Roaming Updater folder, a place a quick scan does not check. Test-Path says False: the file is really gone. Now I can record the result with confidence.",
          'win', r'Test-Path C:\Users\trainee07\AppData\Roaming\Updater\uhelper.exe', clear=True, step='VERIFY', hl=[(r'False', 'green')],
          note='Update first, full scan, then verify: events + Test-Path'),
        B("Your turn. In the CTM Virtual Lab, choose Day 8. In Activity 8.3, check the bank's update versions and patch your own workstation. Then in Activity 8.4, your workstation is infected: update, run a full scan, and verify the result. On some seats the action fails. If yours does, escalate it.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activities 8.3 and 8.4\nin the CTM Virtual Lab', 'sub': 'Update-MpSignature · Start-MpScan -ScanType FullScan\nverify: events + Test-Path', 'chips': ['Update first', 'Your own seat'],
                'image': os.path.join(SHOTS, '31-day8-activity84.png'), 'caption': 'CTM Virtual Lab · Day 8 · Activity 8.4'}),
    ]
    return finish('Day08_Demo3_Update_and_Scan', 'Demo 3  ·  Update, Then Scan the Infected System', 'D8-3', beats)


DEMOS = {'8.1': d8_demo1, '8.2': d8_demo2, '8.3': d8_demo3}

if __name__ == '__main__':
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for k, fn in DEMOS.items():
        if which in ('all', 'day8', k): fn()
