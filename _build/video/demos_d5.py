"""Day 5 demonstration videos (Checking for Alerts). Usage: python -I demos_d5.py [5.1|5.2|5.3|all]

Every command's output comes from the CTM Virtual Lab engine (labrun.lab) on the demo hosts, exactly what trainees
see in the Day 5 Practice missions. Demo files live in Day_05…/demo and differ from the activity assets, so the
videos teach the method without giving away the answers to Activities 5.1–5.4.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import Beat as B, build  # noqa: E402
from labrun import lab as L, resolve  # noqa: E402

BEATS_ONLY = False  # True: return the beat lists without rendering (used by docgen for the live-demo script)
REPO = r'D:\cyber_cur'
OUT5 = os.path.join(REPO, 'Day_05_Checking_for_Alerts', 'demo')
SHOTS = os.path.join(REPO, 'lab', 'e2e', 'shots')
UB = 'trainee@ubuntu-lab: ~/demo5   ·   Ubuntu 24.04 lab VM'
PS = 'Windows PowerShell  ·  WKS-TRN-07 (lab workstation)'


def finish(name, title, tag, beats):
    resolve(beats)
    return beats if BEATS_ONLY else build(name, title, tag, beats, OUT5, day=5)


def d5_demo1():
    beats = [
        B("Good morning, trainees! Today we start the heart of the job: checking for alerts. In this demonstration it is nine thirty on my shift. I open the SOC alert queue, compare every alert with the time limits in our SOP, and decide what I must handle first. The demo alerts are different from the ones in Activity 5.1, so watch the method.",
          card={'kicker': 'DAY 5  ·  DEMONSTRATION 1 OF 3', 'title': 'Receive Alerts\nas per SOP', 'sub': 'Read the SOP limits · list the New alerts\n· minutes waiting · red flags first', 'chips': ['Preview of Activity 5.1', 'About 5 minutes'],
                'code': ['$ grep -A7 "^A2" soc_alert_sop.txt', '> Import-Csv demo_alert_queue.csv', '  | Where-Object status -eq New', '$ grep -E "Ransom|Virus" ...']}),
        L("First, the SOP. SOC-SOP-01, rule A2, says how fast I must acknowledge a new alert. Critical within fifteen minutes, High within thirty, Medium within one hundred twenty, Low within four hundred eighty. Informational alerts need no acknowledgment. Waiting time is now minus the time received. Over the limit is an SLA breach.",
          'linux', 'grep -A7 "^A2" ~/day5/soc_alert_sop.txt', window='ubuntu', title=UB, step='SOP', hl=[(r'Critical|High \.', 'amber')],
          note='SOP A2: Critical 15 · High 30 · Medium 120 · Low 480 minutes'),
        L("Now the demo queue on the Windows workstation. Import-Csv reads the export, and Format-Table shows only the columns I need: ID, time received, severity, host and status. Six alerts. Two are already Acknowledged, four are still New.",
          'win', r'Import-Csv demo5\demo_alert_queue.csv | Format-Table alert_id, received, severity, host, status', window='powershell', title=PS, step='QUEUE', hl=[(r'\bNew\b', 'blue')]),
        B("Let me check the two acknowledged alerts first. D5-01 is Medium: received eight oh four, acknowledged eight thirty. Twenty-six minutes, well within one hundred twenty. D5-02 is Critical: received eight fifteen forty, acknowledged eight thirty-six. That is almost twenty-one minutes, but the limit for Critical is fifteen. That acknowledgment was late, an SLA breach, and I tell the Shift Lead.",
          hl=[(r'D5-02', 'red')], note='D5-02: Critical, 20 min 38 s to acknowledge > 15 = SLA breach'),
        L("Now only the New alerts. Where-Object keeps the rows where status equals New.",
          'win', r'Import-Csv demo5\demo_alert_queue.csv | Where-Object status -eq New | Format-Table alert_id, received, severity, rule_name', clear=True, step='NEW', hl=[(r'D5-04|D5-05', 'amber')]),
        B("It is nine thirty. D5-03 is Low and has waited thirty-eight minutes: fine, the limit is eight hours. D5-04 is High and has waited twenty-six minutes: only about three minutes left! D5-05 is High and has waited eight minutes. D5-06 is Informational: no acknowledgment needed.",
          note='At 09:30: D5-03 38 min (Low, OK) · D5-04 26 min (High, 3 min left) · D5-05 8 min · D5-06 Info'),
        L("But time is not the only rule. Rule A4 says red flags go first, whatever the queue order. On Linux I search the queue for the two red flag families in the SOP: ransomware and virus.",
          'linux', 'grep -E "Ransom|Virus" ~/demo5/demo_alert_queue.csv', window='ubuntu', title=UB, clear=True, step='RED FLAGS', hl=[(r'Ransom|Virus', 'red')],
          note='Red flags: D5-02 ransom note (R2) · D5-05 Virus: (V2)'),
        B("Here is my receipt log. D5-05 is a red flag, a file-infecting virus, so I escalate it to the Shift Lead immediately. Then, in the same minute, I acknowledge D5-04 before its limit runs out. D5-02 was already handled, but late, so I report the breach. Notice that I did not close, delete, or change the severity of anything. Assessment and ticketing come tomorrow.",
          window='editor', title='receipt_log_demo5_1.txt', step='RESULT',
          editor="ALERT  SEV      STATUS  MINUTES        WITHIN SLA?          RED FLAG\n"
                 "D5-01  Medium   Ack     26 (to ack)    Yes                  -\n"
                 "D5-02  Critical Ack     20 (to ack)    {{darkred:No - breach}}          R2 ransom note\n"
                 "D5-03  Low      New     38 waiting     Yes                  -\n"
                 "D5-04  High     New     26 waiting     Yes (3 min left!)    -\n"
                 "D5-05  High     New      8 waiting     Yes                  {{darkred:V2 Virus: -> escalate NOW}}\n"
                 "D5-06  Info     New      3 waiting     N/A (Informational)  -\n\n"
                 "ORDER: 1) escalate D5-05 (red flag)  2) acknowledge D5-04  3) report the D5-02 breach",
          hl=[(r'^ORDER', 'green')], note='Red flags first, then the alert closest to its limit'),
        B("Your turn. In the CTM Virtual Lab, choose Day 5 and Activity 5.1. Your queue has thirteen alerts. For each one, work out the minutes, decide whether it is within the SLA, and mark the red flags. Then answer: which alert must you handle first at nine thirty?",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 5.1\nin the CTM Virtual Lab', 'sub': 'Import-Csv day5\\alert_queue.csv\nMinutes · Within SLA? · Red flags · Handle first', 'chips': ['Day 5 in the day selector', 'Check my answers'],
                'image': os.path.join(SHOTS, '16-day5-activity51.png'), 'caption': 'CTM Virtual Lab · Day 5 · Activity 5.1'}),
    ]
    return finish('Day05_Demo1_Receive_Alerts_per_SOP', 'Demo 1  ·  Receive Detection Alerts as per SOP', 'D5-1', beats)


def d5_demo2():
    beats = [
        B("Not every threat comes from a tool. People call, walk in, email, text, chat, or tell us during a video call. In this demonstration I receive three reports from a school, record each one the way our SOP requires, and decide what to do with it. One of them is a trap.",
          card={'kicker': 'DAY 5  ·  DEMONSTRATION 2 OF 3', 'title': 'Receive an\nIncident Report', 'sub': 'Channel · reporter · callback · what they saw\n· red flag, social engineering, or not security?', 'chips': ['Preview of Activity 5.2', 'About 4 minutes'],
                'code': ['$ grep -E "^(=== REPORT|CHANNEL)" ...', '$ grep -A7 "REPORT DR-1" ...', '$ grep -A3 "^B3" soc_alert_sop.txt']}),
        L("First, which channel did each report come from? grep with dash E finds the report headers and the CHANNEL lines. A phone call, an SMS, and a chat message.",
          'linux', 'grep -E "^(=== REPORT|CHANNEL)" ~/demo5/demo_incident_reports.txt', window='ubuntu', title=UB, step='CHANNELS', hl=[(r'CHANNEL', 'blue')]),
        L("Report DR-1, a phone call from the school library. Grep dash A seven shows the header and the next seven lines. The caller's Word files now end in dot crypt nine, and a file called HOW TO GET FILES BACK appeared on the desktop. Files renamed with one new extension, plus a ransom note: those are red flags R1 and R2. Ransomware.",
          'linux', 'grep -A7 "REPORT DR-1" ~/demo5/demo_incident_reports.txt', clear=True, step='DR-1', hl=[(r'crypt9|HOW_TO_GET_FILES_BACK', 'red')],
          note='DR-1: .crypt9 + ransom note = ransomware red flag -> escalate now'),
        B("For a ransomware red flag the SOP is clear. I ask the caller to unplug the network cable or turn off the Wi-Fi, and not to shut the PC down, because evidence in memory would be lost. Never pay, never contact the attacker. Then I phone the Shift Lead right away, and record it.",
          note='First response: unplug network · do NOT shut down · never pay · call the Shift Lead'),
        L("Report DR-2 is an SMS. Someone who says she is Ma'am Tess from the Registrar asks me to reset her password and text her the new password and the OTP.",
          'linux', 'grep -A7 "REPORT DR-2" ~/demo5/demo_incident_reports.txt', clear=True, step='DR-2', hl=[(r'password|OTP', 'red')]),
        L("Rule B3 of the SOP answers this. Never ask for or give a password or a one-time PIN. A request like this is itself a possible social engineering attempt. So I do not comply. I call back on the number in the school directory, not the number that texted me, and I report it.",
          'linux', 'grep -A3 "^B3" ~/day5/soc_alert_sop.txt', step='RULE B3', hl=[(r'NEVER|SOCIAL', 'amber')],
          note='DR-2 = social engineering (B3): do not comply, call back on the directory number'),
        L("Report DR-3, a chat. The projector in Room 204 has no display. That is a hardware problem, not a security matter. Rule B4: record it and redirect the person to the IT Helpdesk.",
          'linux', 'grep -A6 "REPORT DR-3" ~/demo5/demo_incident_reports.txt', clear=True, step='DR-3', hl=[(r'projector', 'green')]),
        B("Here are my three intake records. For every report I wrote the channel, the reporter and a callback number from the directory, the affected device, the type, and the next step from the SOP. I record only the personal data the SOP needs, because of the Data Privacy Act.",
          window='editor', title='intake_demo5_2.txt', step='RESULT',
          editor="REPORT CHANNEL  REPORTER / CALLBACK        DEVICE     TYPE                     NEXT STEP\n"
                 "DR-1   Phone    Joy Santos, Library 1802  LIB-PC-02  {{darkred:Security - red flag}}      Escalate NOW (unplug, no shutdown)\n"
                 "DR-2   SMS      unknown; 'Tess, Registrar' -          {{darkred:Social engineering}}       Do not comply; call back; report\n"
                 "DR-3   Chat     Ben Aquino, Faculty 1940  Room 204   Not a security matter    Redirect to IT Helpdesk\n",
          note='Every report recorded; only DR-1 is escalated as a red flag'),
        B("Your turn. In the CTM Virtual Lab, choose Day 5 and Activity 5.2. There are six reports, one for each channel in the Competency Standards. Record each one, classify it, and choose the SOP next step. Two of them match alerts from Activity 5.1. Can you find them?",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 5.2\nin the CTM Virtual Lab', 'sub': 'grep -A9 "REPORT IR-01" ~/day5/incident_reports.txt\nChannel · Reporter · Type · Next step', 'chips': ['Six channels', 'Two match Activity 5.1'],
                'image': os.path.join(SHOTS, '17-day5-activity52.png'), 'caption': 'CTM Virtual Lab · Day 5 · Activity 5.2'}),
    ]
    return finish('Day05_Demo2_Incident_Report_Intake', 'Demo 2  ·  Receive an Incident Report', 'D5-2', beats)


def d5_demo3():
    beats = [
        B("The Competency Standards name two red flag detections we must check at once: ransomware, and PE infection, which is a virus that infects program files. In this demonstration I read endpoint file events from three school computers and decide which shows ransomware, which shows a PE infection, and which is normal approved software.",
          card={'kicker': 'DAY 5  ·  DEMONSTRATION 3 OF 3', 'title': 'Red Flags: Ransomware\nor PE Infection?', 'sub': 'Count the actions · read the renames\n· check the signer · read the detections', 'chips': ['Preview of Activities 5.3 and 5.4', 'About 5 minutes'],
                'code': ['$ cut -d, -f2,5 demo_edr_events.csv | sort | uniq -c', '$ grep -c "crypt9" ...', '> ... | Group-Object signer', '> ... | Where-Object detection -like "Virus*"']}),
        L("First, a summary. cut keeps column two, the host, and column five, the action. sort and uniq dash c count each pair. LIB-PC-02 renamed five files and created one. MKT-PC-04 modified three files and had a quarantine. REG-PC-01 modified three files.",
          'linux', 'cut -d, -f2,5 ~/demo5/demo_edr_events.csv | sort | uniq -c', window='ubuntu', title=UB, step='COUNT', hl=[(r'Rename|Modify', 'amber')]),
        L("Let's look at the renames on LIB-PC-02. Fields one, three, six and seven: time, process, old name and new name. Every file got the same new extension, dot crypt nine, within twenty-four seconds, done by winhelper dot exe running from the AppData Roaming folder.",
          'linux', 'grep ",Rename," ~/demo5/demo_edr_events.csv | cut -d, -f1,3,6,7', clear=True, step='RENAMES', hl=[(r'crypt9', 'red')],
          note='R1: 5 files renamed to .crypt9 in 24 seconds by winhelper.exe'),
        L("grep dash c counts the matching lines: five files. And the next event, the one that created HOW TO GET FILES BACK dot txt on the desktop, is the ransom note, red flag R2. LIB-PC-02 is a ransomware red flag. Escalate immediately.",
          'linux', 'grep -c "crypt9" ~/demo5/demo_edr_events.csv', step='COUNT', hl=[(r'^5$', 'red')]),
        L("Now the other two hosts. Both modified files, so I ask: which program did it, and who signed that program? On Windows, Import-Csv and Group-Object signer group the events by the company that signed the process.",
          'win', r'Import-Csv demo5\demo_edr_events.csv | Group-Object signer', window='powershell', title=PS, clear=True, step='SIGNER', hl=[(r'Unsigned', 'red'), (r'Microsoft Windows', 'green')]),
        B("Unsigned processes made nine changes: the five renames, the ransom note, and three modified executables on MKT-PC-04. Microsoft Windows signed four events. One is the antivirus engine, and three are TiWorker dot exe on REG-PC-01. TiWorker is Windows Update, which replaces DLL files in System32. It is on the SOP's approved list, so REG-PC-01 is not a red flag.",
          note='REG-PC-01: TiWorker.exe signed by Microsoft Windows = Windows Update, approved'),
        L("Last, the antivirus detection. Where-Object keeps the rows whose detection starts with Virus. On MKT-PC-04, a program called keygen dot exe modified three installers in the shared Marketing folder, and then Defender found Virus Win32 Sality in one of them. Executables modified by a non-updater, plus a Virus detection: red flags V1 and V2. A PE infection.",
          'win', r'Import-Csv demo5\demo_edr_events.csv | Where-Object detection -like "Virus*" | Format-Table time, host, path, detection', clear=True, step='VIRUS', hl=[(r'Virus:Win32/Sality\.AT', 'red')],
          note='MKT-PC-04: keygen.exe modified installers + Virus: detection = PE infection (V1, V2)'),
        B("Here is my red flag check. Two red flags, both escalated immediately, with the evidence and the SOP codes. One normal host, ruled out by its process and its signer. That last step matters: if we escalated every Windows Update, the Shift Lead would stop trusting our red flags.",
          window='editor', title='red_flags_demo5_3.txt', step='RESULT',
          editor="HOST       VERDICT                 CODES   EVIDENCE\n"
                 "LIB-PC-02  {{darkred:Ransomware red flag}}     R1 R2   5 files -> .crypt9 in 24 s; HOW_TO_GET_FILES_BACK.txt\n"
                 "MKT-PC-04  {{darkred:PE infection red flag}}   V1 V2   keygen.exe modified 3 installers; Virus:Win32/Sality.AT\n"
                 "REG-PC-01  No red flag             none    TiWorker.exe (Windows Update), signed Microsoft Windows\n\n"
                 "ACTION: escalate LIB-PC-02 and MKT-PC-04 to the Shift Lead now (local 4401), then record.",
          hl=[(r'^ACTION', 'green')], note='Verdict + SOP codes + evidence for every host'),
        B("Your turn. In the CTM Virtual Lab, choose Day 5. In Activity 5.3, check the file events of five hosts with these same commands. Then, in Activity 5.4, check your own WKS-LAB workstation. Every seat has different evidence, so trust your own screen, not your classmate's.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activities 5.3 and 5.4\nin the CTM Virtual Lab', 'sub': 'cut -d, -f2,5 ~/day5/edr_file_events.csv | sort | uniq -c\nVerdict · codes · evidence · your own workstation', 'chips': ['Five hosts', 'Your own seat'],
                'image': os.path.join(SHOTS, '18-day5-activity53.png'), 'caption': 'CTM Virtual Lab · Day 5 · Activity 5.3'}),
    ]
    return finish('Day05_Demo3_Red_Flags_Ransomware_PE', 'Demo 3  ·  Red Flags: Ransomware or PE Infection?', 'D5-3', beats)


DEMOS = {'5.1': d5_demo1, '5.2': d5_demo2, '5.3': d5_demo3}

if __name__ == '__main__':
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for k, fn in DEMOS.items():
        if which in ('all', 'day5', k): fn()
