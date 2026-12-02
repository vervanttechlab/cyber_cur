"""day08_docs.py - Day 8 Student Handout and Student Activities (content), built with daydocs.py.
Usage: python -X utf8 -I day08_docs.py   then   powershell -File tools/docx2pdf.ps1 -Docx <the two .docx>
Content follows TESDA CS-ICT251101 Element 3 (PC 3.1-3.4) and day08_data.py.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from daydocs import Builder, header_block, TPL_ACT, TPL_HO, REPO  # noqa: E402

DAY = 8
OUT = os.path.join(REPO, 'Day_08_Manual_Checking_and_Verification')
TITLE = 'Manual Checking and Verification'
SUB = 'Checking detections and actions yourself, patching security solution updates, and scanning infected systems'
UNIT = 'CS-ICT251101 Monitor and Report Cyber Threats'
COVERAGE = ('Element 3 Perform manual checking and verification: Performance Criteria 3.1–3.4; Range of Variables: Action; '
            'Required Knowledge 3.1 Log and detection management, 3.2 Security solution scan and operations procedure, '
            '3.3 Knowledge in organization SOP; Required Skill 3.6 Verification skills')
OBJECTIVES = [
    'Check a detection yourself with its file hash, the console report and threat intelligence (PC 3.1).',
    'Check the action of the security solution in its logs and on the host (PC 3.2).',
    'Check security solution updates against the vendor bulletin and patch signatures as required (PC 3.3).',
    'Use the security solution to scan an infected system, following the update-then-full-scan procedure (PC 3.4).',
    'Record verified results and recognize failed actions that must be escalated.',
]
REFS = [
    'TESDA Competency Standards — Cyber Threat Monitoring Level I (ICT Sector), unit CS-ICT251101, Element 3.',
    'Microsoft Learn — Microsoft Defender Antivirus: Update-MpSignature, Start-MpScan, Get-MpThreatDetection and event IDs 1000–1119, 2000.',
    'Microsoft Learn — Get-FileHash; GNU coreutils — sha256sum.',
    'NIST FIPS 180-4, Secure Hash Standard (SHA-256).',
    'NIST SP 800-83 Rev. 1, Guide to Malware Incident Prevention and Handling for Desktops and Laptops.',
]


def handout():
    b = Builder(TPL_HO, DAY, 'Handout', '', TITLE)
    header_block(b, 0, 1, DAY, 'Handout', TITLE, SUB, UNIT, COVERAGE)
    b.h1('Learning Objectives')
    b.p('At the end of this session, you should be able to:')
    b.numbered(OBJECTIVES)

    b.h1('1. Trust, but Verify')
    b.p('Security consoles summarise. A good analyst checks the facts behind the summary: is the file really malicious, did the '
        'action really work, are the signatures really current, and is the infected computer really clean? Element 3 of the '
        'Competency Standards turns these checks into four performance criteria. In the lab you follow SOC-SOP-04 Manual Checking '
        'and Verification (~/day8/soc_verification_sop.txt).')

    b.h1('2. Check the Detection (PC 3.1)')
    b.p('A hash is a fingerprint of a file. SHA-256 turns any file into a 64-character code; change one byte and the code is '
        'completely different. Hashes let you check a detection without opening the file.')
    b.table(2, [
        ['V1.1 Compute the hash', 'sha256sum <file> (Linux)', 'Get-FileHash <file> (Windows)'],
        ['V1.2 Compare with the console', 'Different = the file changed after the detection', 'Verdict: hash mismatch'],
        ['V1.3 Look it up', 'Threat intelligence list = verified malicious', 'Vendor known-good list = false positive; neither = unknown, escalate'],
    ], header=['Step (SOC-SOP-04)', 'How', 'Result'])
    b.box(3, ['NOTE — Safe handling of samples',
              'Never open, run or upload a suspicious file. Hashing reads the file without running it. In the lab the "samples" are '
              'harmless text files. In a real SOC, samples stay in a locked, isolated location, and only Tier 2 analyses them.'])

    b.h1('3. Check the Action (PC 3.2)')
    b.p('Microsoft Defender writes every action to its Operational event log. The event alone is not proof: check the host too.')
    b.table(4, [['1116', 'Malware detected'], ['1117', 'Action taken (Quarantine, Remove, Block)'], ['1118', 'Action failed (non-critical), e.g. file in use'],
                ['1119', 'Action failed (critical), e.g. access denied'], ['1000 / 1001', 'Scan started / finished'], ['2000', 'Security intelligence (signatures) updated']],
            header=['Event ID', 'Meaning'])
    b.bullets(['After Quarantine or Remove the file must be gone: Test-Path <file> returns False.',
               'Event 1117 but the file is still there = NOT VERIFIED. Events 1118 / 1119 = FAILED.',
               'Get-MpThreatDetection shows ActionSuccess (True/False) and ThreatStatusID (3 = quarantined, 102 = quarantine failed).',
               'Not verified or failed actions are escalated to Tier 2 (Day 9, PC 4.3).'])

    b.h1('4. Check and Patch the Updates (PC 3.3)')
    b.p('A security solution is only as good as its latest update. Compare three versions with the vendor bulletin:')
    b.table(2, [
        ['Security intelligence (signatures)', 'Descriptions of known threats; updated several times a day', 'Older: update now with Update-MpSignature'],
        ['Engine', 'The scanning program that uses the signatures', 'Older: request the update from IT'],
        ['Platform', 'The Defender product itself', 'Older: request the update from IT'],
    ], header=['Version', 'What It Is', 'If Older Than the Bulletin'])
    b.box(6, ['TIP — Verify the patch',
              'After Update-MpSignature, check Get-MpComputerStatus (AntivirusSignatureVersion) and the Defender event 2000. '
              'An update you did not verify is an update you only hope happened.'])

    b.h1('5. Scan the Infected System (PC 3.4)')
    b.numbered([
        'Update the signatures first, so the scan knows the newest threats.',
        'Run a FULL scan: Start-MpScan -ScanType FullScan. A quick scan only checks the usual hiding places (memory, startup, Temp).',
        'Verify what was found and what happened: Get-MpThreat, Get-MpThreatDetection, events 1001, 1116, 1117/1118, Test-Path.',
        'Record the result. A failed action is escalated (Day 9).',
    ])
    b.p('Why the order matters: in Demo 3 a quick scan with yesterday\'s signatures found nothing, while the same computer, '
        'updated and fully scanned, had a trojan in AppData\\Roaming. "No threats found" only means "nothing this scan knew about, '
        'in the places it looked."')

    b.h1('Key Terms')
    b.table(7, [
        ['Hash (SHA-256)', 'A fixed-length fingerprint of a file; any change gives a different hash'],
        ['Threat intelligence', 'Lists of known-bad indicators (hashes, IPs, domains) shared by security teams and vendors'],
        ['Known-good list', 'Hashes of genuine files published by their software vendor'],
        ['Verification', 'Checking a result yourself with independent evidence'],
        ['Signatures (security intelligence)', 'The definitions the antivirus uses to recognise threats'],
        ['Quick scan / full scan', 'A scan of common hiding places / of every file on every drive'],
        ['Quarantine', 'Moving a malicious file to a locked place where it cannot run'],
        ['Failed action', 'The solution tried to act and could not: it must be escalated'],
    ], header=['Term', 'Meaning'])
    b.h1('References')
    b.bullets(REFS)
    b.save(os.path.join(OUT, 'Day08_Student_Handout.docx'))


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
        ['8.1', 'Verify the Detection', 'Individual (hands-on)', '60 min', 'detections_to_verify.csv, samples/, threat_intel_hashes.txt, known_good_hashes.txt (lab: ~/day8)'],
        ['8.2', 'Check the Action', 'Individual (hands-on)', '45 min', 'remediation_events.csv, post_action_check.csv (lab: ~/day8)'],
        ['8.3', 'Check and Patch the Updates', 'Individual (hands-on)', '45 min', 'vendor_bulletin.txt, update_status.csv (lab: ~/day8); your WKS-LAB workstation'],
        ['8.4', 'Scan the Infected System', 'Individual (hands-on)', '60 min', 'CTM Virtual Lab: your WKS-LAB workstation (Update-MpSignature, Start-MpScan)'],
    ], header=['No.', 'Activity', 'Type', 'Time', 'Assets Needed'])
    b.box(4, ['CAUTION — Lab Rules',
              '▸ Work only on the lab machines, virtual machines and files provided by your trainer.',
              '▸ Never scan, probe or test any system outside the authorized training network.',
              '▸ Treat all sample logs and data as confidential, as if they belonged to a real client.',
              '▸ The samples are harmless text files. Never download, open or run real malware samples.'])

    activity_head(b, '8.1', 'Verify the Detection', 'Individual (hands-on)', '60 min',
                  'Check five detections yourself with their SHA-256 hashes (PC 3.1).',
                  'assets/detections_to_verify.csv; assets/samples/; assets/threat_intel_hashes.txt; assets/known_good_hashes.txt (CTM Virtual Lab: ~/day8/)')
    b.h2('Instructions')
    b.numbered([
        'Read rule V1: grep -A12 "^V1  CHECK" ~/day8/soc_verification_sop.txt',
        'Read the console report: cut -d, -f1,2,3,6 ~/day8/detections_to_verify.csv',
        'Hash every sample: sha256sum ~/day8/samples/* (or Get-FileHash on Windows).',
        'Compare each hash with console_sha256, then grep it in threat_intel_hashes.txt and known_good_hashes.txt.',
        'Choose the verdict: verified malicious, false positive, hash mismatch, or unknown (escalate).',
    ])
    b.h2('Work Space')
    b.table(9, [[f'V-0{n}', '', '', '', ''] for n in range(1, 6)], header=['Detection', 'Hash = Console?', 'In Threat Intel?', 'Verdict', 'Notes'])
    b.table(12, [['Sample that changed after detection (meaning)', ''], ['False positive and its proof', '']])
    b.h2('Deliverable')
    b.p('Completed detection verification (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Computed and compared every hash', 'Used both reference lists correctly', 'Recognized the changed file and escalated the unknown one'])

    activity_head(b, '8.2', 'Check the Action', 'Individual (hands-on)', '45 min',
                  'Check the action of the security solution in its event log and on the host (PC 3.2).',
                  'assets/remediation_events.csv; assets/post_action_check.csv (CTM Virtual Lab: ~/day8/)')
    b.h2('Instructions')
    b.numbered([
        'Read rule V2: grep -A10 "^V2  CHECK" ~/day8/soc_verification_sop.txt',
        'Show the action events: Import-Csv day8\\remediation_events.csv | Format-Table event_id, host, action, detail',
        'Read the after-action check: cat ~/day8/post_action_check.csv',
        'For each host: action verified, not verified, or failed.',
        'Choose the next step: record, or escalate to Tier 2.',
    ])
    b.h2('Work Space')
    b.table(9, [[h, '', '', '', ''] for h in ['HR-LT-07', 'QA-PC-05', 'LOAN-PC-08', 'IT-PC-01', 'PAY-PC-02', 'DEV-PC-02']], header=['Host', 'Event ID', 'File Still Present?', 'Result', 'Next Step'])
    b.table(12, [['Why IT-PC-01 is not verified', '']])
    b.h2('Deliverable')
    b.p('Completed action verification (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Read the event ID for every action', 'Checked the host result, not only the event', 'Escalated the failed and unverified actions'])

    activity_head(b, '8.3', 'Check and Patch the Updates', 'Individual (hands-on)', '45 min',
                  'Check the security solution versions against the vendor bulletin, patch your own workstation and verify it (PC 3.3).',
                  'assets/vendor_bulletin.txt; assets/update_status.csv (CTM Virtual Lab: ~/day8/); your WKS-LAB workstation')
    b.h2('Instructions')
    b.numbered([
        'Read the bulletin: cat ~/day8/vendor_bulletin.txt',
        'Show the fleet versions: Import-Csv day8\\update_status.csv | Format-Table',
        'Mark each host up to date or out of date (signatures, engine or platform) and choose the action.',
        'On your workstation: Get-MpComputerStatus | Format-List AntivirusSignatureVersion, AMEngineVersion, AMProductVersion, then Update-MpSignature.',
        'Verify: the new version, and event 2000 in the Defender Operational log.',
    ])
    b.h2('Work Space')
    b.table(9, [[h, '', '', '', ''] for h in ['DC-01', 'FS-01', 'PAY-PC-02', 'FIN-PC-03', 'HR-LT-07', 'QA-PC-05', 'LOAN-PC-08', 'IT-PC-01']], header=['Host', 'Signatures', 'Engine / Platform', 'Status', 'Action'])
    b.table(12, [['My signature version before', ''], ['My signature version after', ''], ['Event ID that records the update', '']])
    b.h2('Deliverable')
    b.p('Completed update check and verified patch (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Compared all three versions with the bulletin', 'Updated signatures and routed engine/platform updates to IT', 'Verified the patch with the version and event 2000'])

    activity_head(b, '8.4', 'Scan the Infected System', 'Individual (hands-on)', '60 min',
                  'Use the security solution to scan your infected workstation following SOC-SOP-04 V4, and verify the result (PC 3.4).',
                  'CTM Virtual Lab: your WKS-LAB workstation (PowerShell)')
    b.h2('Instructions')
    b.numbered([
        'Update first: Update-MpSignature (if you did not in Activity 8.3).',
        'Full scan: Start-MpScan -ScanType FullScan',
        'What was found: Get-MpThreatDetection | Format-List Resources, ActionSuccess, ThreatStatusID',
        'Events: Get-WinEvent for Ids 1001, 1116, 1117, 1118 on the Defender Operational log. Then Test-Path "<file path>".',
        'Record the result. Every seat is different.',
    ])
    b.h2('Work Space')
    b.table(12, [['Threat name', ''], ['File path', ''], ['Scan type used', ''], ['Action result (event ID)', ''], ['File still present?', ''], ['Next step', '']])
    b.h2('Deliverable')
    b.p('Completed scan record (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Updated before scanning and used a full scan', 'Verified the action with events and Test-Path', 'Correct next step for the result'])

    b.h1('Self-Check', new_page=True)
    b.h2('A. Multiple Choice')
    b.p('Encircle the letter of the best answer.')
    b.mcq([
        ('The hash of a file on disk is different from the hash the console reported. This means:', ['The detection is verified', 'The file changed after the detection', 'The file is a false positive', 'The console is broken']),
        ('Defender event 1118 means:', ['Malware detected', 'Action taken', 'Action failed (non-critical)', 'Signatures updated']),
        ('Event 1117 says quarantined, but Test-Path returns True. The action is:', ['Verified', 'Not verified', 'Routine', 'A false positive']),
        ('The signatures are older than the vendor bulletin. You should:', ['Ignore it', 'Run Update-MpSignature and verify', 'Re-image the PC', 'Uninstall Defender']),
        ('On an infected system the SOP requires:', ['A quick scan with old signatures', 'An update, then a full scan', 'No scan', 'Deleting files by hand']),
    ])
    b.h2('B. True or False')
    b.p('Write TRUE if the statement is correct, FALSE if it is not.')
    b.table(17, [['1', 'Computing a file\'s hash runs the file.', ''],
                 ['2', '"No threats found" after a quick scan proves the computer is clean.', ''],
                 ['3', 'A hash found in the vendor\'s known-good list points to a false positive.', ''],
                 ['4', 'Engine and platform updates are requested from IT.', '']], header=['No.', 'Statement', 'Answer'])
    b.h2('C. Short Answer')
    b.p('1. Why must you check the host (Test-Path) and not only the action event?')
    b.p('2. Why update the signatures BEFORE scanning an infected computer?')
    b.h1('Reflection')
    b.p('What was the most important thing you learned today, and how will you apply it in a Security Operations Center?')
    b.h2('Trainer Sign-off')
    b.table(18, [['☐ Competent', '', ''], ['☐ Not Yet Competent', '', '']], header=['Overall Result', 'Trainer Remarks', 'Trainer Signature / Date'])
    b.save(os.path.join(OUT, 'Day08_Student_Activities.docx'))


if __name__ == '__main__':
    handout()
    activities()
