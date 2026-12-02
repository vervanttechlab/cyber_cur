"""Day 3 and Day 4 demonstration videos. Usage: python -I demos_d34.py [3.1|3.2|3.3|4.1|4.2|4.3|4.4|day3|day4|all]
(4.4 = the supplemental Activity 4.1 video, Day04_Demo4_Which_Tool_Would_Catch_It.)

Every command's output comes from the CTM Virtual Lab engine (labrun.lab), run on the same demo hosts the
trainees get in the lab's Practice missions and Workspace. Demo files live in Day_03…/demo and Day_04…/demo,
separate from the activity assets, so the videos never reveal activity answers.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import Beat as B, build  # noqa: E402
from labrun import lab as L, resolve  # noqa: E402

BEATS_ONLY = False  # True: return the beat lists without rendering (used by docgen for the live-demo scripts)
REPO = r'D:\cyber_cur'
OUT3 = os.path.join(REPO, 'Day_03_Threat_Landscape_and_Attack_Frameworks', 'demo')
OUT4 = os.path.join(REPO, 'Day_04_Security_Solutions_and_Log_Management', 'demo')
SHOTS = os.path.join(REPO, 'lab', 'e2e', 'shots')
SHOT_D3 = os.path.join(SHOTS, '09-day3-activity31.png')
SHOT_D4_43 = os.path.join(SHOTS, '10-day4-activity43.png')
SHOT_D4_44 = os.path.join(SHOTS, '11-day4-activity44.png')
SHOT_D4_41 = os.path.join(SHOTS, '41-day4-activity41.png')
UB = 'trainee@ubuntu-lab: ~/demo   ·   Ubuntu 24.04 lab VM'
PS = 'Windows PowerShell  ·  WKS-TRN-07 (lab workstation)'


def finish(name, title, tag, beats, out, day):
    resolve(beats)
    return beats if BEATS_ONLY else build(name, title, tag, beats, out, day=day)


# ================================================================== DAY 3
def d3_demo1():
    beats = [
        B("Hi trainees! An alert never tells you: this is a worm. It describes what a tool saw. In this demonstration I read three behavior cards and decide, for each one, the malware type, the ATT&CK tactic, and the urgency. These cards are different from the ones in Activity 3.1, so watch the method.",
          card={'kicker': 'DAY 3  ·  DEMONSTRATION 1 OF 3', 'title': 'From Behavior\nto Malware Type', 'sub': 'Read what the tool saw, match it to the malware table,\nname the attacker\'s goal, rate the urgency', 'chips': ['Preview of Activity 3.1', 'About 4 minutes'],
                'code': ['$ cat demo_behavior_cards.txt', '$ cat malware_types_cheatsheet.txt', '$ grep -A2 "^DEMO A " ...', '  -> type · tactic · urgency']}),
        L("Here are the three demo cards. Each card is one host and what was observed on it. Read the whole card before you decide anything.",
          'linux', 'cat ~/demo3/demo_behavior_cards.txt', window='ubuntu', title=UB, step='READ', hl=[(r'^DEMO [ABC]', 'blue')]),
        L("This is the malware table from your Day 3 handout, in a text file. The right-hand column, behaviors you may see, is what we match against. At the bottom are the fourteen ATT&CK tactics: the attacker's goal at that moment.",
          'linux', 'cat ~/demo3/malware_types_cheatsheet.txt', clear=True, step='MATCH', hl=[(r'^ATT&CK TACTICS', 'amber')],
          note='Match the card to the "behaviors you may see" column'),
        L("Card A. I show only this card with grep dash A two, which prints the matching line and the two lines after it. Sixty-one executable files in a shared installers folder changed, and later the antivirus on nine other PCs found the same code inside them. Malware that attaches to files and spreads when those files are run is a virus. Its goal here is to reach other computers through a shared folder, so the tactic is Lateral Movement. Urgency: high, because it is still spreading.",
          'linux', 'grep -A2 "^DEMO A " ~/demo3/demo_behavior_cards.txt', clear=True, step='CARD A', hl=[(r'Installers|same code', 'amber')],
          note='A = Virus · Lateral Movement · High (infected installers on a share)'),
        L("Card B. A kiosk PC floods one website with four thousand requests per second, right after it received a command from an outside server on port 6667, which is IRC. A computer taking orders from an attacker's server and joining a flood is a botnet agent. The goal of the flood is to knock the website offline, so the tactic is Impact, a denial of service. Urgency: high.",
          'linux', 'grep -A2 "^DEMO B " ~/demo3/demo_behavior_cards.txt', step='CARD B', hl=[(r'4,000|6667', 'amber')],
          note='B = Botnet agent · Impact (denial of service) · High'),
        L("Card C. A new Windows service starts a program that listens on port 8443 and accepts commands from an outside address. That gives the attacker remote control, so it is a backdoor, or RAT. Installing it as a service means it survives a reboot: the tactic is Persistence. Urgency: critical, because someone can control this computer right now.",
          'linux', 'grep -A2 "^DEMO C " ~/demo3/demo_behavior_cards.txt', step='CARD C', hl=[(r'service|accepts commands', 'red')],
          note='C = Backdoor / RAT · Persistence · Critical (remote control)'),
        B("Here is my finished table. For every card I wrote the key clue, the exact detail that proves my answer. Sometimes two tactics are reasonable. Card C also does command and control. Pick the one that best fits the main goal, and let your key clue justify it.",
          window='editor', title='findings_demo3_1.txt', step='RESULT',
          editor="CARD  MALWARE TYPE      ATT&CK TACTIC      URGENCY   KEY CLUE\n"
                 "A     Virus             Lateral Movement   High      61 installers on a share changed; same code on 9 PCs\n"
                 "B     Botnet agent      Impact (DoS)       High      4,000 req/s flood after IRC (6667) command\n"
                 "C     Backdoor / RAT    Persistence        {{darkred:Critical}}  new service; rcmd.exe accepts remote commands\n\n"
                 "RULE: the key clue is a detail copied from the card, not an opinion.",
          hl=[(r'^C ', 'red')], note='Always write the key clue that proves your choice'),
        B("Your turn. In the CTM Virtual Lab, choose Day 3 and Activity 3.1. Open the eight cards with cat tilde slash day3 slash malware underscore behavior underscore cards dot txt, and fill in the matching table in your Lab Notebook: type, tactic, urgency and key clue for each card. Then press Check my answers.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 3.1\nin the CTM Virtual Lab', 'sub': 'cat ~/day3/malware_behavior_cards.txt\nType · Tactic · Urgency · Key clue for 8 cards', 'chips': ['Day 3 in the day selector', 'Check my answers'], 'image': SHOT_D3, 'caption': 'CTM Virtual Lab · Day 3 · Activity 3.1'}),
    ]
    return finish('Day03_Demo1_Malware_Behavior', 'Demo 1  ·  From Behavior to Malware Type', 'D3-1', beats, OUT3, 3)


def d3_demo2():
    beats = [
        B("In this demonstration I map an incident, event by event, to the seven phases of the Cyber Kill Chain, and then find the earliest point where a Level 1 monitor could have stopped it. The case is a fictitious college, and it is different from the Payroll Email case in your activity.",
          card={'kicker': 'DAY 3  ·  DEMONSTRATION 2 OF 3', 'title': 'Mapping an Incident\nto the Kill Chain', 'sub': 'Reconnaissance · Weaponization · Delivery · Exploitation\nInstallation · Command & Control · Actions on Objectives', 'chips': ['Preview of Activity 3.2', 'About 4 minutes'],
                'code': ['$ cat demo_incident_narrative.txt', '$ grep -n "log:" ...', '  -> phase · event · evidence', '  -> earliest stop?']}),
        L("Here is the narrative: seven numbered events over four days at Sta. Elena Community College. I read it once from top to bottom before mapping anything.",
          'linux', 'cat ~/demo3/demo_incident_narrative.txt', window='ubuntu', title=UB, step='READ', hl=[(r'^\d\s', 'blue')]),
        L("Before mapping, I ask: which tool saw each event? grep dash N for the word log, colon, lists every event that came from a log, with its line number: the email gateway, the EDR twice, the proxy and DLP. Events 1 and 2 have no log at all. Reconnaissance and weaponization usually happen outside the victim's network, so we rarely see them.",
          'linux', 'grep -n "log:" ~/demo3/demo_incident_narrative.txt', clear=True, step='EVIDENCE', hl=[(r'EDR log', 'amber')],
          note='Events 1–2 have no log: recon and weaponization are usually invisible'),
        B("Now the map. Event 1, collecting staff emails from Facebook and the directory, is Reconnaissance. Event 2, packing the JavaScript into a zip, is Weaponization. Event 3, the email, is Delivery. Event 4, the user double-clicking and wscript running the file, is Exploitation. Event 5, the scheduled task that runs at every logon, is Installation. Event 6, calling home every ten minutes, is Command and Control. And event 7, the student records leaving, is Actions on Objectives.",
          window='editor', title='killchain_demo3_2.txt', step='MAP',
          editor="PHASE                    EVENT  EVIDENCE / LOG SOURCE\n"
                 "1 Reconnaissance          1      (none: outside the network)\n"
                 "2 Weaponization           2      (none: done by the attacker)\n"
                 "3 Delivery                3      Email gateway log\n"
                 "4 Exploitation            4      EDR log (wscript.exe runs Enrollment_Form.js)\n"
                 "5 Installation            5      EDR log (scheduled task EdgeUpdateCheck)\n"
                 "6 Command & Control       6      Proxy log (HTTPS every 10 min to 203.0.113.140)\n"
                 "7 Actions on Objectives   7      DLP log (1,200 student records uploaded)\n",
          hl=[(r'^[1-7] ', 'blue')], note='One event per phase here; in your activity some phases have more than one'),
        B("Now the most important question: where could we have stopped it? At Delivery, the email gateway could have quarantined a zip that contains a script. And at Exploitation, at 08:26, the EDR saw wscript running a JavaScript file from Downloads. A Level 1 monitor who acts on that alert within minutes, and isolates REG-PC02, stops the attack more than a day before the data leaves on September 5.",
          hl=[(r'^3 |^4 ', 'red')], hold=0.5, note='Earliest stop: Delivery (gateway) or Exploitation (EDR alert at 08:26)'),
        B("Your turn. In the CTM Virtual Lab, choose Day 3 and Activity 3.2. Read the Payroll Email narrative with cat tilde slash day3 slash Incident underscore Narrative underscore Kill underscore Chain dot txt. With your group, place every event in its phase, name the log source, and write the earliest point the attack could have been stopped.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 3.2\nin the CTM Virtual Lab', 'sub': 'cat ~/day3/Incident_Narrative_Kill_Chain.txt\nPhase · Event no(s). · Evidence · Earliest stop', 'chips': ['Group of 3–4', 'Each member fills a notebook'], 'image': SHOT_D3}),
    ]
    return finish('Day03_Demo2_Kill_Chain_Mapping', 'Demo 2  ·  Mapping an Incident to the Kill Chain', 'D3-2', beats, OUT3, 3)


def d3_demo3():
    beats = [
        B("In this last Day 3 demonstration we do two things. First, sort indicators into IOCs and IOAs. Second, the method for finding the right MITRE ATT&CK technique ID, which you will do on the real ATT&CK website in Activity 3.3.",
          card={'kicker': 'DAY 3  ·  DEMONSTRATION 3 OF 3', 'title': 'IOC or IOA,\nand Finding ATT&CK IDs', 'sub': 'Evidence left behind, or behavior in progress?\nThen: tactic, technique, ID on attack.mitre.org', 'chips': ['Preview of Activities 3.3 and 3.4', 'About 4 minutes'],
                'code': ['$ cat demo_indicators.txt', '  IOC = evidence left behind', '  IOA = behavior in progress', '  T1059.007 · T1053.005 · ...']}),
        L("These six indicators all come from the Enrollment Form case. Remember the two definitions from the handout. An IOC, indicator of compromise, is evidence that something bad already happened: a file hash, a known bad IP, a file name. An IOA, indicator of attack, is behavior that shows an attack in progress.",
          'linux', 'cat ~/demo3/demo_indicators.txt', window='ubuntu', title=UB, step='READ', hl=[(r'^[1-6] ', 'blue')]),
        B("Here is my sorting. The blocklisted IP, the scheduled task's name and path, and the attachment's file name are IOCs: they are artifacts the attacker left behind. wscript running a script from Downloads, one account logging in from two countries twenty minutes apart, and wscript starting a hidden PowerShell are IOAs: they describe what the attacker is doing.",
          window='editor', title='ioc_ioa_demo3_3.txt', step='SORT',
          editor="#  INDICATOR                                              IOC / IOA\n"
                 "1  203.0.113.140 on the threat-intelligence blocklist     IOC\n"
                 "2  wscript.exe running a .js file from Downloads          {{darkgreen:IOA}}\n"
                 "3  Scheduled task EdgeUpdateCheck -> C:\\ProgramData\\eupd.exe   IOC\n"
                 "4  Same account logs in from two countries in 20 min      {{darkgreen:IOA}}\n"
                 "5  Attachment name Enrollment_Form.zip                    IOC\n"
                 "6  powershell.exe started by wscript.exe with -w hidden   {{darkgreen:IOA}}\n",
          hl=[(r'IOA$', 'green')], note='IOC = artifact left behind · IOA = behavior in progress'),
        B("Why do analysts love IOAs? Because the attacker can change an IP address, a file name or a hash in seconds. But the behavior, an office script engine launching hidden PowerShell, is much harder to change. A detection rule built on behavior keeps working when the attacker moves to a new server.",
          hl=[(r'IOA$', 'green')], note='IOAs are durable: behavior is hard for attackers to change'),
        B("Now the ATT&CK method. On attack dot mitre dot org, open Matrices, Enterprise. First decide the tactic, the attacker's goal. Then find the technique in that column, or use the search box. Copy the ID exactly, including the sub-technique after the dot. For example, wscript running JavaScript is Execution, T1059 dot 007. A scheduled task at logon is Persistence, T1053 dot 005. Calling home over HTTPS is Command and Control, T1071 dot 001. On the technique page, scroll to Detection and Mitigations for your recommendation.",
          window='editor', title='attack_lookup_demo3_3.txt', step='ATT&CK',
          editor="HOW TO LOOK UP A TECHNIQUE ON attack.mitre.org\n"
                 "1  Matrices > Enterprise   2  Decide the TACTIC (the goal)   3  Find the technique (or search)\n"
                 "4  Copy the ID exactly, with the sub-technique   5  Read Detection / Mitigations\n\n"
                 "BEHAVIOR (demo case)                 TACTIC                TECHNIQUE\n"
                 "wscript.exe runs a .js file          Execution             T1059.007 Command and Scripting Interpreter: JavaScript\n"
                 "Scheduled task at every logon        Persistence           T1053.005 Scheduled Task/Job: Scheduled Task\n"
                 "HTTPS to 203.0.113.140 every 10 min  Command and Control   T1071.001 Application Layer Protocol: Web Protocols\n"
                 "Records uploaded to file sharing     Exfiltration          T1567.002 Exfiltration Over Web Service: Exfiltration to Cloud Storage\n",
          hl=[(r'T1059\.007|T1053\.005|T1071\.001', 'blue')], note='Tactic first, then technique, then the exact ID'),
        B("Your turn. Activity 3.3 uses the real ATT&CK website in your browser: look up the six behaviors and record the tactic, ID and name in your Lab Notebook. Activity 3.4: sort the six indicators into IOC or IOA with your partner, and explain why IOAs last longer. Both worksheets are in the CTM Virtual Lab, Day 3.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activities 3.3 and 3.4\nin the CTM Virtual Lab', 'sub': '3.3: attack.mitre.org in your browser, answers in the notebook\n3.4: IOC or IOA? with your partner', 'chips': ['Tactic · Technique ID · Name', 'IOC / IOA'], 'image': SHOT_D3}),
    ]
    return finish('Day03_Demo3_IOC_IOA_and_ATTACK', 'Demo 3  ·  IOC or IOA, and Finding ATT&CK IDs', 'D3-3', beats, OUT3, 3)


# ================================================================== DAY 4
def d4_demo1():
    beats = [
        B("A SIEM receives alerts from many security tools, and each tool rates severity in its own way. In this demonstration I read a demo alert export, identify the source of each alert, convert every vendor severity to one common scale, and rank the alerts by urgency. The alerts are different from the ones in Activity 4.2.",
          card={'kicker': 'DAY 4  ·  DEMONSTRATION 1 OF 3', 'title': 'Identify the Alert Source\nand Normalize Severity', 'sub': 'Product -> source · vendor severity -> common scale\n-> rank by what is still happening', 'chips': ['Preview of Activity 4.2', 'About 5 minutes'],
                'code': ['> Import-Csv demo_alerts.csv', '  | Select-Object ... | Format-Table', '> ... | Where-Object alert_id -eq D-01', '$ cut -d, -f1,3,5,6 demo_alerts.csv']}),
        L("On the Windows workstation, Import-Csv turns each row of the export into an object, and Select-Object keeps just four columns: the alert ID, the product, the vendor severity and the host. Eight alerts from seven different products.",
          'win', r'Import-Csv demo4\demo_alerts.csv | Select-Object alert_id, product, vendor_severity, host | Format-Table', window='powershell', title=PS, step='READ', hl=[(r'^D-0', 'blue')]),
        B("First question: which kind of tool raised each alert? The product name tells us. Microsoft Defender Antivirus is AV. Wazuh is our SIEM. FortiGate is a next-generation firewall. ModSecurity protects web applications, so it is a WAF. Symantec DLP is data loss prevention. Darktrace watches network behavior, NDR. And CrowdStrike Falcon is EDR, on the endpoint.",
          hl=[(r'Wazuh', 'amber')], hold=0.3, note='Product -> source: Defender=AV, Wazuh=SIEM, FortiGate=Firewall, ModSecurity=WAF, DLP, Darktrace=NDR, CrowdStrike=EDR'),
        B("Second: look at the severity column. Severe, 12, High, Critical, Medium seventy-one percent, 7. Different scales! Our handout maps them to one common scale. Wazuh levels 10 to 12 are High and 7 to 9 are Medium. Darktrace's medium score stays Medium. Vendor words like Severe and Critical become our High or Critical, but only after we check the details.",
          hl=[(r'\s(12|7)\s', 'amber')], note='Normalize: Wazuh 12 = High, Wazuh 7 = Medium; check details before trusting vendor words'),
        L("Here is why we check the details. Where-Object picks alert D-01, and Format-List shows every field. The vendor says Severe, but the file is the EICAR test file, a harmless standard file used to test antivirus, and it was already quarantined. After checking, I normalize it to Low. A tool's severity is a starting point, not the final answer.",
          'win', r'Import-Csv demo4\demo_alerts.csv | Where-Object alert_id -eq D-01 | Format-List', clear=True, step='DETAILS', hl=[(r'EICAR|test file|Quarantined', 'green')],
          note='D-01: vendor says Severe, but it is a quarantined test file -> Low'),
        L("You can read the same export on Linux. cut with a comma delimiter keeps fields 1, 3, 5 and 6: ID, product, severity and host.",
          'linux', 'cut -d, -f1,3,5,6 ~/demo4/demo_alerts.csv', window='ubuntu', title=UB, step='LINUX'),
        B("Now the ranking. I rank by what is still happening and by the asset. D-02 and D-08 are on the same file server and the same account, svc_print: a password spray that succeeded, then a new scheduled task. Together that is a compromise in progress, so they are first and second. D-03 shows a PC trying to reach a known bad IP. It was blocked, but that PC may be infected. The blocked attacks and the test file go to the bottom.",
          window='editor', title='ranking_demo4_1.txt', step='RANK',
          editor="RANK ALERT SOURCE    ASSET       NORMALIZED  WHY\n"
                 "1    D-02  SIEM      FILE-01     High        password spray SUCCEEDED (svc_print)\n"
                 "2    D-08  EDR       FILE-01     High        same account creates a scheduled task\n"
                 "3    D-03  Firewall  10.10.20.66 High        PC tried to reach a threat-feed IP\n"
                 "4    D-06  NDR       CCTV-03     Medium      IoT camera scanning SMB\n"
                 "5    D-05  DLP       MAIL-01     High        student records, but blocked\n"
                 "6    D-07  SIEM      HR-PC02     Medium      agent offline = blind spot\n"
                 "7    D-04  WAF       WEB-01      Medium      XSS blocked (vendor: Critical)\n"
                 "8    D-01  AV        WKS-TRN-07  Low         EICAR test file, quarantined\n",
          hl=[(r'^1 |^2 ', 'red')], note='Correlate: D-02 + D-08 = same host, same account -> top of the queue'),
        B("Your turn. In the CTM Virtual Lab, choose Day 4 and Activity 4.2. Load the ten alerts with Import-Csv, or cut on Linux, and fill in the source, affected asset, normalized severity and urgency rank for each one. Use the severity table in your handout, and remember to read the details.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 4.2\nin the CTM Virtual Lab', 'sub': 'Import-Csv day4\\multi_source_alerts.csv\nSource · Asset · Normalized severity · Rank', 'chips': ['Day 4 in the day selector', 'Read the details'], 'image': SHOT_D4_43}),
    ]
    return finish('Day04_Demo1_Alert_Sources', 'Demo 1  ·  Identify the Alert Source and Normalize Severity', 'D4-1', beats, OUT4, 4)


def d4_demo2():
    beats = [
        B("In this demonstration I follow one attack across two log sources, a firewall log and a Windows security event export, from the first failed logon to what the attacker did after getting in. The demo attack is a password spray, which is different from the brute force in Activity 4.3.",
          card={'kicker': 'DAY 4  ·  DEMONSTRATION 2 OF 3', 'title': 'Log Hunt:\nPassword Spray', 'sub': 'Firewall log -> who connected?\nWindows events -> who failed, who got in, what next?', 'chips': ['Preview of Activity 4.3', 'About 5 minutes'],
                'code': ["$ grep ':445 ' demo_firewall.log | ...", "$ awk -F, '$3 == 4625 ...'", '$ grep -E ",(4624|5140|4698),"', '> Import-Csv ... | Group-Object']}),
        L("First, the firewall log. Each line has the date and time, the firewall, the action, the protocol, the source and destination with ports, and the rule that matched.",
          'linux', 'head -3 ~/demo4/demo_firewall.log', window='ubuntu', title=UB, step='READ', hl=[(r'VPN-Portal', 'blue')]),
        L("Who connected to the file server on port 445, SMB? I grep for colon 445, print field 6, the source, cut away the src equals and the port, then count with sort and uniq dash C. One address made ten connections: 10.10.30.25. That is in the branch VPN range, so someone came in through the VPN. The second line in the head output shows the VPN login from 203.0.113.88.",
          'linux', "grep ':445 ' ~/demo4/demo_firewall.log | awk '{print $6}' | cut -d= -f2 | cut -d: -f1 | sort | uniq -c", clear=True, step='FIREWALL', hl=[(r'10\.10\.30\.25', 'amber')],
          note='10.10.30.25 (VPN pool) made 10 SMB connections to FILE-01'),
        L("Now the Windows events. awk with a comma separator keeps rows where field 3, the event ID, is 4625, a failed logon, and prints field 5, the account. Look at the pattern: nine different accounts, and each failed only once. Brute force is many passwords against one account. This is the opposite, one password tried against many accounts. That is a password spray, and it is designed to avoid account lockouts.",
          'linux', "awk -F, '$3 == 4625 {print $5}' ~/demo4/demo_security_events.csv | sort | uniq -c", clear=True, step='FAILURES', hl=[(r'^\s+1 ', 'amber')],
          note='9 accounts × 1 failure each = password SPRAY (not brute force)'),
        L("Did it work? I search for the success and the follow-up events. 4624: svc_print logged on successfully from the same VPN address at 08:19:58. Then 5140, the Payroll share was accessed. Then 4688, schtasks was run, and 4698, a scheduled task called PrintSpoolCheck was created. The attacker got in, looked at payroll, and set up persistence.",
          'linux', 'grep -E ",(4624|5140|4688|4698)," ~/demo4/demo_security_events.csv', clear=True, step='SUCCESS', hl=[(r'4624,An account was successfully logged on,svc_print', 'red'), (r'4698', 'red')],
          note='4624 svc_print 08:19:58 -> 5140 Payroll share -> 4698 scheduled task'),
        L("The same count works in PowerShell. Import-Csv, keep event ID 4625 with Where-Object, then Group-Object account. Nine groups, each with a count of one.",
          'win', r'Import-Csv demo4\demo_security_events.csv | Where-Object event_id -eq 4625 | Group-Object account', window='powershell', title=PS, step='POWERSHELL'),
        B("Here are my findings. The attacker came in through the VPN from 203.0.113.88, sprayed nine accounts from 10.10.30.25, got in with svc_print, opened the Payroll share and created a scheduled task. That reaches the Installation phase of the Kill Chain. FILE-01 is compromised: escalate now. And notice, this matches alerts D-02 and D-08 from the first demo.",
          window='editor', title='findings_demo4_2.txt', step='FINDINGS',
          editor="ATTACKER SOURCE      203.0.113.88 (VPN login) -> 10.10.30.25 (VPN address)\n"
                 "FAILED ATTEMPTS      9 (one per account: password spray)\n"
                 "TARGETED ACCOUNTS    jdoe, mreyes, backup, scanner, asantos, guest, training, hr_user, admin2\n"
                 "SUCCESSFUL LOGON     2026-11-05 08:19:58 · svc_print · logon type 3 (network)\n"
                 "ACTIONS AFTER LOGON  5140 Payroll share · 4688 schtasks.exe · 4698 task PrintSpoolCheck\n"
                 "KILL CHAIN           Exploitation -> Installation\n"
                 "VERDICT              {{darkred:FILE-01 compromised: escalate}}  (matches alerts D-02 and D-08)\n",
          hl=[(r'^VERDICT', 'red')], note='Always connect the logs back to the alerts'),
        B("Your turn. In the CTM Virtual Lab, choose Day 4 and Activity 4.3. Use firewall dot log and windows underscore security underscore events dot csv in tilde slash day4. Find the attacking IP, count the failed attempts, find the successful logon and what happened after it. Is that pattern a spray or a brute force?",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 4.3\nin the CTM Virtual Lab', 'sub': '~/day4/firewall.log + windows_security_events.csv\nIP · failures · success · actions after logon', 'chips': ['Spray or brute force?', 'grep · awk · Import-Csv'], 'image': SHOT_D4_43, 'caption': 'CTM Virtual Lab · Day 4 · Activity 4.3'}),
    ]
    return finish('Day04_Demo2_Log_Hunt_Password_Spray', 'Demo 2  ·  Log Hunt: Password Spray', 'D4-2', beats, OUT4, 4)


def d4_demo3():
    beats = [
        B("On a real Windows PC you would open Windows Security and Event Viewer. In the CTM Virtual Lab we read the same information with PowerShell, the way many analysts do. In this demonstration I check Microsoft Defender's status, its protection history, its event log, my own logon, and the Wazuh agent on the demo workstation.",
          card={'kicker': 'DAY 4  ·  DEMONSTRATION 3 OF 3', 'title': 'Explore a Security Console\nwith PowerShell', 'sub': 'Defender status · Protection history · Event logs\nOwn logon (4624) · Wazuh agent', 'chips': ['Preview of Activity 4.4', 'About 5 minutes'],
                'code': ['> Get-MpComputerStatus', '> Get-MpThreat', '> Get-MpThreatDetection', '> Get-WinEvent -FilterHashtable ...', '> Get-Service Wazuh*']}),
        L("First, is the antivirus healthy? Get-MpComputerStatus, piped to Format-List with three properties. Real-time protection is True, and the signature version and last update time are shown. If real-time protection were False, that alone would be an alert.",
          'win', 'Get-MpComputerStatus | Format-List RealTimeProtectionEnabled, AntivirusSignatureVersion, AntivirusSignatureLastUpdated', window='powershell', title=PS, step='STATUS', hl=[(r'RealTimeProtectionEnabled', 'green')],
          note='Defender healthy: real-time protection True, signatures updated'),
        L("Protection history. Get-MpThreat lists what Defender has found. One threat: the EICAR test file, with severity ID 5. It is not active any more.",
          'win', 'Get-MpThreat', clear=True, step='HISTORY', hl=[(r'ThreatName', 'amber')], note='Get-MpThreat = Protection history: EICAR test file'),
        L("Get-MpThreatDetection adds the details an analyst needs: which user, when it was first detected, which process wrote the file, and the exact path, in the Downloads folder of trainee07.",
          'win', 'Get-MpThreatDetection', clear=True, step='DETAILS', hl=[(r'InitialDetectionTime|Resources', 'amber')], note='Who, when, which file: from Get-MpThreatDetection'),
        L("The same detection is written to Defender's event log. Get-WinEvent with a filter hashtable picks the Defender Operational log and event IDs 1116, detected, and 1117, action taken. Format-List shows the full message: the threat name, severity, path, and the action, quarantined.",
          'win', "Get-WinEvent -FilterHashtable @{LogName='Microsoft-Windows-Windows Defender/Operational'; Id=1116,1117} | Format-List TimeCreated, Id, Message", clear=True, step='DEFENDER LOG', hl=[(r'^Id\s', 'blue'), (r'Action:', 'green')],
          note='Event 1116 = detected, 1117 = action taken'),
        L("Now the Security log. I filter event ID 4624 and take only the newest event. Logon type 2 means someone logged on at the keyboard, and the account is trainee07. In Activity 4.4 you record your own logon this way.",
          'win', "Get-WinEvent -FilterHashtable @{LogName='Security'; Id=4624} -MaxEvents 1 | Format-List TimeCreated, Message", clear=True, step='SECURITY LOG', hl=[(r'Logon Type:\s+2', 'amber'), (r'trainee07', 'amber')],
          note='Own logon: Event 4624, logon type 2, trainee07'),
        L("Last: is the SIEM still receiving logs from this PC? Get-Service Wazuh star shows the Wazuh agent is Running. A stopped agent means the SOC is blind on that computer.",
          'win', 'Get-Service Wazuh*', clear=True, step='AGENT', hl=[(r'Running', 'green')], note='Wazuh agent Running = the SIEM can see this PC'),
        B("On a real Windows computer the same information is in these places. Protection history is in Windows Security, Virus and threat protection. The event logs are in Event Viewer. If your trainer provides the Wazuh dashboard, you can check agent status there too.",
          window='editor', title='where_on_a_real_pc.txt', step='REAL PC',
          editor="LAB (PowerShell)                 REAL WINDOWS PC\n"
                 "Get-MpComputerStatus             Windows Security > Virus & threat protection\n"
                 "Get-MpThreat / Detection         Windows Security > Virus & threat protection > Protection history\n"
                 "Get-WinEvent ... Defender ...    Event Viewer > Applications and Services Logs > Microsoft > Windows\n"
                 "                                   > Windows Defender > Operational  (1116 / 1117)\n"
                 "Get-WinEvent ... Security 4624   Event Viewer > Windows Logs > Security  (filter 4624)\n"
                 "Get-Service Wazuh*               Services app, or the Wazuh dashboard (agent status)\n",
          note='Same data, two ways: PowerShell or the Windows consoles'),
        B("Your turn. In the CTM Virtual Lab, choose Day 4 and Activity 4.4. On your own WKS-LAB workstation, run these commands and record what you find: Defender status, the threat in your protection history, the time of event 1116, your own 4624 logon, and the Wazuh agent status. Your workstation has a different detection from mine.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 4.4\nin the CTM Virtual Lab', 'sub': 'Your own WKS-LAB workstation:\nstatus · history · 1116 · own 4624 · Wazuh agent', 'chips': ['Get-MpThreat', 'Get-WinEvent', 'Get-Service'], 'image': SHOT_D4_44, 'caption': 'CTM Virtual Lab · Day 4 · Activity 4.4'}),
    ]
    return finish('Day04_Demo3_Security_Console_PowerShell', 'Demo 3  ·  Explore a Security Console with PowerShell', 'D4-3', beats, OUT4, 4)


def d4_demo4():
    """Supplemental video for Activity 4.1 (a worksheet activity: no commands). The three school scenarios
    use IPS, NDR and threat intelligence as primary tools, none of which is a primary answer in Activity 4.1."""
    beats = [
        B("Every security tool watches one place and sees one kind of evidence. In this demonstration I take three situations at a school and decide which tool would catch each one, and which second tool would still catch it if the first one failed. That second tool is defense in depth. The situations are different from the eight in Activity 4.1, so watch the method, not the answers.",
          card={'kicker': 'DAY 4  ·  SUPPLEMENTAL DEMONSTRATION', 'title': 'Which Tool\nWould Catch It?', 'sub': 'Where does it happen? What evidence does it leave?\nWhich tool watches there? Which tool is the backup?', 'chips': ['Preview of Activity 4.1', 'About 4 minutes'],
                'code': ['1  WHERE does it happen?', '2  WHAT evidence does it leave?', '3  WHICH tool watches there?', '4  BACKUP: a different tool']}),
        B("Start from the Layers of Defense table in your Day 4 handout. I grouped it by where each tool looks. Anti-virus looks at files on a computer. EDR watches what programs do on that computer. Firewalls, IDS and IPS sit where traffic enters the network. A WAF guards only the website. DLP watches data leaving. NDR studies traffic inside the network. The SIEM collects logs from all of them. Threat intelligence is a list of known bad addresses, domains and file hashes. And OT and IoT security guard special devices.",
          window='editor', title='layers_of_defense_by_place.txt', step='THE MAP',
          editor="WHERE IT HAPPENS                    TOOL THAT WATCHES THERE\n"
                 "A file on a computer                AV (anti-virus)\n"
                 "What a program DOES on a computer   EDR\n"
                 "Traffic at the network edge         Firewall / NGFW · IDS (alerts only) · IPS (blocks)\n"
                 "The website itself                  WAF\n"
                 "Sensitive data leaving              DLP\n"
                 "Traffic patterns INSIDE the network NDR\n"
                 "Many logs from many tools           SIEM · XDR\n"
                 "A known-bad IP, domain or hash      Threat intelligence\n"
                 "Factory, water, power devices       OT/ICS security\n"
                 "Cameras, sensors, smart TVs         IoT security\n",
          hl=[(r'IDS \(alerts only\)|IPS \(blocks\)', 'amber')], note='Source: Day 4 Student Handout, 1. Layers of Defense'),
        B("Scenario one. An attacker on the internet sends a known exploit to the school's mail server, MAIL-01, and the school wants it stopped before it arrives. Where does it happen? At the network edge. What evidence? A packet that matches a known attack signature. Both IDS and IPS can recognize it, but an IDS only raises an alert. An IPS sits in-line and drops the packet. Because the school wants it stopped, the primary is IPS. Second layer: the SIEM, which keeps the IPS log and can connect it with anything that happens on MAIL-01 later.",
          window='editor', title='scenario_1.txt', step='SCENARIO 1',
          editor="SITUATION  Internet attacker sends a known exploit to MAIL-01. The school wants it STOPPED.\n\n"
                 "WHERE      network edge (traffic coming in)\n"
                 "EVIDENCE   a packet that matches a known attack signature\n"
                 "TOOL       IDS sees it but only alerts  ->  IPS sees it AND drops it\n\n"
                 "PRIMARY    {{darkred:IPS}}\n"
                 "SECOND     SIEM (keeps the IPS log, correlates with later events on MAIL-01)\n",
          hl=[(r'^PRIMARY', 'red')], note='IDS = alarm only · IPS = alarm + block'),
        B("Scenario two. Every night from midnight to five, a computer-lab PC, LAB-PC-14, sends a small message to the same rare outside domain every ten minutes. No file was flagged. Where does it happen? On the network. What evidence? A pattern: the same small connection, again and again, on a timer. That pattern is called beaconing, and it is what NDR is built to notice, because it studies traffic behavior over time. Second layer: EDR on LAB-PC-14, which can show which program is making those connections.",
          window='editor', title='scenario_2.txt', step='SCENARIO 2',
          editor="SITUATION  LAB-PC-14 contacts the same rare domain every 10 minutes, 00:00-05:00.\n"
                 "           No file was flagged.\n\n"
                 "WHERE      network traffic\n"
                 "EVIDENCE   a repeating pattern over time (beaconing)\n"
                 "TOOL       a tool that studies traffic BEHAVIOR\n\n"
                 "PRIMARY    {{darkred:NDR}}\n"
                 "SECOND     EDR on LAB-PC-14 (which program is calling out?)\n",
          hl=[(r'^PRIMARY', 'red')], note='A pattern over time, with no bad file = network behavior = NDR'),
        B("Scenario three. An advisory from CERT-PH, the Philippines' national computer emergency response team, lists a malicious domain, cdn-sync dot example. Our DNS logs show a faculty PC looked it up this morning. Where does it happen? A lookup leaving the network. What evidence? A name that is already on a published list of known bad indicators. That matching job belongs to threat intelligence: the feed is loaded into our tools, and they compare every lookup against it. Second layer: the next-generation firewall, using the same feed to block the connection.",
          window='editor', title='scenario_3.txt', step='SCENARIO 3',
          editor="SITUATION  A CERT-PH advisory lists cdn-sync.example as malicious.\n"
                 "           FAC-PC-03 looked it up this morning.\n\n"
                 "WHERE      a lookup leaving the network\n"
                 "EVIDENCE   a name that is already on a known-bad list\n"
                 "TOOL       the feed of known-bad IPs, domains and hashes\n\n"
                 "PRIMARY    {{darkred:Threat intelligence}}\n"
                 "SECOND     NGFW (uses the same feed to block the connection)\n",
          hl=[(r'^PRIMARY', 'red')], note='Already on a published list = threat intelligence'),
        B("Two common mistakes. First, answering anti-virus for everything. Anti-virus looks at files. In scenario two no file was flagged, so anti-virus would stay quiet. Second, choosing the same tool twice. The second layer must be a different tool that sees the situation from a different place. Then if one tool is switched off, out of date, or fooled, the other one still catches it. That is defense in depth.",
          window='editor', title='common_mistakes.txt', step='MISTAKES',
          editor="MISTAKE 1  \"AV catches everything.\"\n"
                 "           AV looks at FILES. No file -> AV stays quiet (scenario 2).\n\n"
                 "MISTAKE 2  Primary and second layer are the same tool.\n"
                 "           The second layer must be a DIFFERENT tool, looking from a DIFFERENT place.\n\n"
                 "DEFENSE IN DEPTH = if one layer is off, outdated or fooled, another still catches it.\n",
          hl=[(r'^MISTAKE', 'amber')], note='Second layer = a different tool, a different place'),
        B("Here is my finished table. For each situation I can say where it happened, what evidence it left, and why that tool sees it. Be ready to defend your choice the same way: name the place and the evidence.",
          window='editor', title='which_tool_demo4_4.txt', step='RESULT',
          editor="SITUATION                                    PRIMARY              SECOND LAYER\n"
                 "1  Known exploit to MAIL-01, must be stopped   IPS                  SIEM\n"
                 "2  LAB-PC-14 beacons every 10 min at night     NDR                  EDR\n"
                 "3  FAC-PC-03 looks up a CERT-PH listed domain  Threat intelligence  NGFW\n\n"
                 "DEFEND IT: name the PLACE and the EVIDENCE that tool sees.\n",
          note='Primary + a different second layer, each with a reason'),
        B("Your turn. In the CTM Virtual Lab, choose Day 4 and Activity 4.1. Discuss the eight bank scenarios with your partner. For each one ask the same questions: where does it happen, and what evidence does it leave? Then choose the primary solution and a different second layer in your Lab Notebook, and press Check my answers.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 4.1\nin the CTM Virtual Lab', 'sub': 'Eight scenarios · Primary solution · Second layer\nWhere? What evidence? Which tool watches there?', 'chips': ['Day 4 in the day selector', 'Defend your choice'], 'image': SHOT_D4_41, 'caption': 'CTM Virtual Lab · Day 4 · Activity 4.1'}),
    ]
    return finish('Day04_Demo4_Which_Tool_Would_Catch_It', 'Supplemental  ·  Which Tool Would Catch It?', 'D4-S', beats, OUT4, 4)


DEMOS = {'3.1': d3_demo1, '3.2': d3_demo2, '3.3': d3_demo3, '4.1': d4_demo1, '4.2': d4_demo2, '4.3': d4_demo3, '4.4': d4_demo4}

if __name__ == '__main__':
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for k, fn in DEMOS.items():
        if which in ('all', k) or which == 'day' + k[0]: fn()
