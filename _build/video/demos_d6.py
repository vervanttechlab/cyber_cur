"""Day 6 demonstration videos (Alert Triage and Ticketing). Usage: python -I demos_d6.py [6.1|6.2|6.3|all]

Command output comes from the CTM Virtual Lab engine (labrun.lab) on the demo hosts, exactly what trainees see in the
Day 6 Practice missions. The demo files (a school) differ from the activity assets (a bank), so the videos teach the
method without giving away the answers to Activities 6.1–6.4.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import Beat as B, build  # noqa: E402
from labrun import lab as L, resolve  # noqa: E402

BEATS_ONLY = False
REPO = r'D:\cyber_cur'
OUT6 = os.path.join(REPO, 'Day_06_Alert_Triage_and_Ticketing', 'demo')
SHOTS = os.path.join(REPO, 'lab', 'e2e', 'shots')
UB = 'trainee@ubuntu-lab: ~/demo6   ·   Ubuntu 24.04 lab VM'
PS = 'Windows PowerShell  ·  WKS-TRN-07 (lab workstation)'


def finish(name, title, tag, beats):
    resolve(beats)
    return beats if BEATS_ONLY else build(name, title, tag, beats, OUT6, day=6)


def d6_demo1():
    beats = [
        B("Welcome back! Yesterday we received the school's alerts and checked them for red flags. Today we assess them. Assessing means asking the same five questions, in the same order, for every alert: is it routine, what really happened, how dangerous is it, how important is the computer, and therefore what priority, and does it need a ticket. Let's do it for the six demo alerts.",
          card={'kicker': 'DAY 6  ·  DEMONSTRATION 1 OF 3', 'title': 'Assess Alerts Against\nPre-identified Criteria', 'sub': 'Routine · Detection · Threat · Asset tier\n-> Priority and ticket', 'chips': ['Preview of Activity 6.1', 'About 5 minutes'],
                'code': ['$ grep -A6 "PRIORITY MATRIX" ...', '> Import-Csv demo_alert_details.csv', '> Import-Csv demo_assets.csv', '  -> P1 · P2 · P3 · P4']}),
        L("This is the priority matrix from SOC-SOP-02. The threat level is the row, the asset tier is the column. A critical threat is P1 everywhere. A high threat is P1 on a Tier 1 computer but P2 on a Tier 2 workstation.",
          'linux', 'grep -A6 "PRIORITY MATRIX" ~/day6/soc_triage_sop.txt', window='ubuntu', title=UB, step='MATRIX', hl=[(r'Critical|High', 'amber')],
          note='Priority = threat (row) x asset tier (column)'),
        L("Now what really happened. The rule name only says what the tool suspected. The details say what happened. Format-List shows every alert in full, so the long details are not cut off.",
          'win', r'Import-Csv demo6\demo_alert_details.csv | Format-List alert_id, result, details', window='powershell', title=PS, step='DETAILS', hl=[(r'Executed|Allowed', 'red'), (r'Denied', 'green')]),
        B("D5-06 is a Wazuh agent keep-alive: routine, rule RT6. Record it and move on. D5-01 looked like a brute force, but the details say the registrar typed her password at her own desk with Caps Lock on, and she confirmed it by phone. Nothing malicious happened: a false positive. No priority, no ticket. D5-03, inbound SSH from the internet, was denied: a blocked attempt, low threat.",
          note='D5-06 Routine (RT6) · D5-01 False positive · D5-03 Blocked, Low'),
        B("Three alerts are confirmed. D5-02 and D5-05 are red flags, ransomware and a file-infecting virus: always confirmed, always critical. And D5-04: the student grades file really left the school, because the DLP policy only watches. Sensitive data that left the organization is a high threat.",
          hl=[(r'D5-0[245]', 'red')], note='Confirmed: D5-02 (Critical) · D5-04 (High, data left) · D5-05 (Critical)'),
        L("Last criterion: how important is each computer? The asset list gives the tier. REG-PC-01 holds student records, so it is Tier 1. LIB-PC-02 and MKT-PC-04 are Tier 2. The internet firewall is Tier 1.",
          'win', r'Import-Csv demo6\demo_assets.csv | Format-Table host, role, tier', clear=True, step='TIERS', hl=[(r'REG-PC-01', 'amber')]),
        B("Here is the finished assessment. Notice D5-04: a high threat on a Tier 1 computer is P1, the same as the ransomware. And D5-03 is only P3 even though the firewall is Tier 1, because the attempt was blocked and the threat is low. Three confirmed detections are three different incidents, so I open three tickets.",
          window='editor', title='assessment_demo6_1.txt', step='RESULT',
          editor="ALERT  DETECTION       THREAT    TIER  PRIORITY  TICKET\n"
                 "D5-01  False positive  -         1     -         No   (shift log: Caps Lock, confirmed by phone)\n"
                 "D5-02  {{darkred:Confirmed}}       Critical  2     {{darkred:P1}}        Yes  (ransomware, LIB-PC-02)\n"
                 "D5-03  Blocked         Low       1     P3        No   (shift log)\n"
                 "D5-04  {{darkred:Confirmed}}       High      1     {{darkred:P1}}        Yes  (student grades left the school)\n"
                 "D5-05  {{darkred:Confirmed}}       Critical  2     {{darkred:P1}}        Yes  (PE infection, MKT-PC-04)\n"
                 "D5-06  Routine (RT6)   -         2     -         No   (shift log)\n\n"
                 "3 confirmed detections = 3 incidents = 3 tickets",
          hl=[(r'^3 confirmed', 'green')], note='Ticket only upon confirmation (PC 1.5)'),
        B("Your turn. In the CTM Virtual Lab, choose Day 6 and Activity 6.1. Assess all thirteen alerts from yesterday's queue: detection, threat, tier, priority and ticket. Careful: alerts about the same incident share one ticket.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 6.1\nin the CTM Virtual Lab', 'sub': 'Import-Csv day6\\alert_details.csv\nDetection · Threat · Tier · Priority · Ticket', 'chips': ['Day 6 in the day selector', 'One ticket per incident'],
                'image': os.path.join(SHOTS, '20-day6-activity61.png'), 'caption': 'CTM Virtual Lab · Day 6 · Activity 6.1'}),
    ]
    return finish('Day06_Demo1_Assess_Alerts', 'Demo 1  ·  Assess Alerts Against Pre-identified Criteria', 'D6-1', beats)


def d6_demo2():
    beats = [
        B("Some alerts look scary but are harmless, and some look harmless but are real. In this demonstration I check three borderline alerts against evidence, the change calendar and the routine list, before I decide whether each one is a true positive, a false positive, or routine.",
          card={'kicker': 'DAY 6  ·  DEMONSTRATION 2 OF 3', 'title': 'True Positive, False\nPositive or Routine?', 'sub': 'Evidence first: change calendar · asset owner\n· routine list', 'chips': ['Preview of Activity 6.2', 'About 4 minutes'],
                'code': ['> Import-Csv demo_borderline.csv | Format-List', '$ cat demo_changes.txt', '$ grep "^RT" soc_triage_sop.txt']}),
        L("Format-List shows each alert in full. DB-1, a virus detected on a computer lab PC. DB-2, impossible travel: a teacher logged in from the campus and five minutes later from Iloilo. DB-3, a new administrator account on the student information system.",
          'win', r'Import-Csv demo6\demo_borderline.csv | Format-List alert_id, rule_name, host, user, details', window='powershell', title=PS, step='READ', hl=[(r'rule_name', 'blue')]),
        L("Now the change calendar. CHG-3101 is an approved antivirus test with the EICAR test file, on LAB-PC-15, by jcruz, from one to one thirty. DB-1 matches all three: same host, same person, inside the window. It is routine, rule RT5. And the note says 203.0.113.35 is the school's own VPN gateway.",
          'linux', 'cat ~/demo6/demo_changes.txt', window='ubuntu', title=UB, step='CHANGES', hl=[(r'APPROVED|VPN gateway', 'green')],
          note='DB-1 = Routine (RT5, CHG-3101): same host, same person, inside the window'),
        B("So DB-2 is not travel at all. The teacher's second logon came through the school VPN, whose address is placed in Iloilo. The alert fired, but nothing malicious happened: a false positive. I record it and ask for the rule to be tuned.",
          note='DB-2 = False positive: 203.0.113.35 is the school VPN gateway'),
        L("DB-3 has no approved change, and it is not on the routine list. Let me show the routine list to be sure.",
          'linux', 'grep "^RT" ~/day6/soc_triage_sop.txt', clear=True, step='ROUTINE', hl=[(r'^RT5', 'amber')]),
        B("Nothing there explains it. The account enroll underscore bot only imports enrollment files, yet it created a new account and made it an administrator on the student information system. That is a confirmed compromise of an account, a high threat, on a Tier 1 server: P1, ticket now.",
          window='editor', title='verdicts_demo6_2.txt', step='RESULT',
          editor="ALERT  VERDICT              EVIDENCE                                          TICKET\n"
                 "DB-1   Routine (RT5)        CHG-3101 approved: LAB-PC-15, jcruz, 13:00-13:30   No\n"
                 "DB-2   False positive       203.0.113.35 = school VPN gateway (Iloilo)         No (tuning request)\n"
                 "DB-3   {{darkred:Confirmed}}            enroll_bot made sysadm2 an admin; no change        {{darkred:Yes - P1}}\n",
          note='Evidence beats the rule name'),
        B("Your turn. In the CTM Virtual Lab, choose Day 6 and Activity 6.2. Eight borderline alerts. Check the change calendar, look up every IP address in the asset inventory, and read the routine list. Only approved changes count. Watch out for one that is still pending.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 6.2\nin the CTM Virtual Lab', 'sub': 'cat ~/day6/change_calendar.txt\nVerdict · Evidence or RT code · Ticket', 'chips': ['Eight alerts', 'Only APPROVED changes'],
                'image': os.path.join(SHOTS, '21-day6-activity62.png'), 'caption': 'CTM Virtual Lab · Day 6 · Activity 6.2'}),
    ]
    return finish('Day06_Demo2_True_or_False_Positive', 'Demo 2  ·  True Positive, False Positive or Routine?', 'D6-2', beats)


def d6_demo3():
    beats = [
        B("A detection is confirmed, so now we issue the ticket. That is Performance Criterion 1.5. A ticket is the official record of one incident. It must contain every alert and report about that incident, and facts, not guesses. I will write the ticket for the ransomware on the school library PC.",
          card={'kicker': 'DAY 6  ·  DEMONSTRATION 3 OF 3', 'title': 'Issue the Ticket', 'sub': 'Collect every alert and report\n-> one ticket with facts', 'chips': ['Preview of Activity 6.3', 'About 4 minutes'],
                'code': ['$ cat ticket_template.txt', '$ grep LIB-PC-02 demo_alert_queue.csv', '$ grep D5-02 demo_alert_details.csv', '$ grep -A7 "REPORT DR-1" ...']}),
        L("First the template. Ticket ID, title, opened, linked alerts, affected asset, category, priority, evidence, actions taken, assigned to, and status.",
          'linux', 'cat ~/day6/ticket_template.txt', window='ubuntu', title=UB, step='TEMPLATE', hl=[(r'Linked alerts|Evidence', 'amber')]),
        L("Rule T2 says one ticket per incident, so I collect everything about LIB-PC-02. In the queue there are two alerts. D5-02 is the ransom note. D5-06 is the agent keep-alive, routine, so it does not belong on this ticket.",
          'linux', 'grep LIB-PC-02 ~/demo5/demo_alert_queue.csv', clear=True, step='ALERTS', hl=[(r'^D5-02', 'red')]),
        L("The details of D5-02 give me the evidence: five files renamed to dot crypt nine by winhelper dot exe, unsigned, and the ransom note.",
          'linux', 'grep D5-02 ~/demo6/demo_alert_details.csv', step='EVIDENCE', hl=[(r'crypt9|winhelper', 'red')]),
        L("And the librarian's phone call, report DR-1, is about the same PC. It is linked to the same ticket. During that call I told her to unplug the network cable and not to shut down, and I phoned the Shift Lead. Those are my actions taken.",
          'linux', 'grep -A7 "REPORT DR-1" ~/demo5/demo_incident_reports.txt', clear=True, step='REPORT', hl=[(r'LIB-PC-02', 'amber')]),
        B("Here is the finished ticket. Critical threat, so P1, assigned to the Shift Lead. Status New: Level I opens and hands over, and never closes an incident ticket. Notice what is not in it: no passwords, and only the personal data we need, because of the Data Privacy Act.",
          window='editor', title='INC-20261105-201.txt', step='TICKET',
          editor="Ticket ID ......... INC-20261105-201\n"
                 "Title ............. Ransomware activity on LIB-PC-02\n"
                 "Opened ............ 2026-11-05 08:20 (PHT)\n"
                 "Linked alerts ..... D5-02 (EDR ransom note) · report DR-1 (phone, library)\n"
                 "Affected asset .... LIB-PC-02 · library workstation · Tier 2\n"
                 "Category .......... Ransomware\n"
                 "Priority .......... {{darkred:P1}}  (Critical threat)\n"
                 "Evidence .......... 5 files renamed to .crypt9 in 24 s by winhelper.exe (unsigned,\n"
                 "                    AppData\\Roaming); HOW_TO_GET_FILES_BACK.txt on the desktop\n"
                 "Actions taken ..... caller told to unplug the network cable, not to shut down;\n"
                 "                    Shift Lead phoned at 08:19\n"
                 "Assigned to ....... Shift Lead\n"
                 "Status ............ New",
          hl=[(r'^Linked', 'green')], note='One incident, one ticket, all evidence linked'),
        B("Your turn. In the CTM Virtual Lab, choose Day 6. In Activity 6.3, issue the ticket for the ransomware on FIN-PC-03: find every alert and the report about it first. Then in Activity 6.4, triage the five alerts on your own workstation. Every seat is different.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activities 6.3 and 6.4\nin the CTM Virtual Lab', 'sub': 'grep FIN-PC-03 ~/day5/alert_queue.csv\nOne ticket · then your own five alerts', 'chips': ['INC-20261105-101', 'Your own seat'],
                'image': os.path.join(SHOTS, '22-day6-activity63.png'), 'caption': 'CTM Virtual Lab · Day 6 · Activity 6.3'}),
    ]
    return finish('Day06_Demo3_Write_the_Ticket', 'Demo 3  ·  Issue the Ticket', 'D6-3', beats)


DEMOS = {'6.1': d6_demo1, '6.2': d6_demo2, '6.3': d6_demo3}

if __name__ == '__main__':
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for k, fn in DEMOS.items():
        if which in ('all', 'day6', k): fn()
