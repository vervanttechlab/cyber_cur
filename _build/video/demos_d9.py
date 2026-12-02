"""Day 9 demonstration videos (Case Follow-up and Escalation). Usage: python -I demos_d9.py [9.1|9.2|9.3|all]

Command output comes from the CTM Virtual Lab engine (labrun.lab) on the demo hosts (the school from Days 5-8).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import Beat as B, build  # noqa: E402
from labrun import lab as L, resolve  # noqa: E402

BEATS_ONLY = False
REPO = r'D:\cyber_cur'
OUT9 = os.path.join(REPO, 'Day_09_Case_Follow_up_and_Escalation', 'demo')
SHOTS = os.path.join(REPO, 'lab', 'e2e', 'shots')
UB = 'trainee@ubuntu-lab: ~/demo9   ·   Ubuntu 24.04 lab VM'
PS = 'Windows PowerShell  ·  WKS-TRN-07 (lab workstation)'


def finish(name, title, tag, beats):
    resolve(beats)
    return beats if BEATS_ONLY else build(name, title, tag, beats, OUT9, day=9)


def d9_demo1():
    beats = [
        B("A case is not finished when the antivirus says done. It is finished when the person who owns the computer confirms the problem is gone. In this demonstration I follow up two school cases with their stakeholders.",
          card={'kicker': 'DAY 9  ·  DEMONSTRATION 1 OF 3', 'title': 'Verify Results\nwith the Stakeholder', 'sub': 'Tell · ask · record\n-> close, re-open, or follow up', 'chips': ['Preview of Activity 9.1', 'About 3 minutes'],
                'code': ['$ cut -d, -f1,2,4,5 demo_case_results.csv', '$ cat demo_replies.txt', '$ grep -A6 "^F1.4" soc_followup_sop.txt']}),
        L("The two cases waiting for confirmation. DC-1, the ransomware on the library PC, which IT re-imaged. DC-2, a potentially unwanted program on a computer lab PC, blocked before install.",
          'linux', 'cut -d, -f1,2,4,5 ~/demo9/demo_case_results.csv', window='ubuntu', title=UB, step='CASES', hl=[(r'^DC-', 'blue')]),
        B("I call each stakeholder on the directory number and tell them, in plain words: what we found, what was done, and what they must do. For the librarian: we found ransomware on the library PC; IT rebuilt it and restored your files from last night's backup; please check that your files open. Then I ask: is everything normal?",
          note='Tell in plain words: found · done · what they must do. Then ask.'),
        L("Here are their replies. Joy Santos confirms: the PC is back and her files open. The lab custodian says students still see a Free Converter window when they log in.",
          'linux', 'cat ~/demo9/demo_replies.txt', clear=True, step='REPLIES', hl=[(r'still see', 'red'), (r'Everything opens normally', 'green')]),
        L("Rule F1.4 tells me what to do with each reply.",
          'linux', 'grep -A6 "^F1.4" ~/day9/soc_followup_sop.txt', step='RULE', hl=[(r'RE-OPEN', 'amber')]),
        B("So DC-1 is closed, with who confirmed it and when. DC-2 is re-opened. The installer was blocked, but something is still running at login, so the host goes back for a re-check like on Day 8. Without the call, we would have closed a case that is not solved.",
          window='editor', title='followup_demo9_1.txt', step='RESULT',
          editor="CASE  STAKEHOLDER                   REPLY               NEXT STEP\n"
                 "DC-1  Joy Santos, Library (1802)    Confirmed resolved  Close: confirmed by Joy Santos 13:02\n"
                 "DC-2  Jose Cruz, IT lab (1955)      {{darkred:Symptoms remain}}     {{darkred:Re-open and re-check LAB-PC-15}}\n",
          note='The call found what the console could not'),
        B("Your turn. In the CTM Virtual Lab, choose Day 9 and Activity 9.1. Five bank cases. Find each stakeholder in the directory, read the replies, and decide the next step. One stakeholder never answers. Count the attempts.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 9.1\nin the CTM Virtual Lab', 'sub': 'grep -A3 "CASE C-01" ~/day9/stakeholder_replies.txt\nStakeholder · reply · next step', 'chips': ['Day 9 in the day selector', 'Plain words'],
                'image': os.path.join(SHOTS, '32-day9-activity91.png'), 'caption': 'CTM Virtual Lab · Day 9 · Activity 9.1'}),
    ]
    return finish('Day09_Demo1_Verify_with_Stakeholder', 'Demo 1  ·  Verify Results with the Stakeholder', 'D9-1', beats)


def d9_demo2():
    beats = [
        B("Performance criterion 4.2: check the security solution's scan logs for failed actions. A failed action means the threat may still be there. In this demonstration I search the school's scan log for the five failure events in the SOP.",
          card={'kicker': 'DAY 9  ·  DEMONSTRATION 2 OF 3', 'title': 'Find the Failed Actions', 'sub': '1118 · 1119 · 1002 · 1005 · 2001', 'chips': ['Preview of Activity 9.2', 'About 3 minutes'],
                'code': ['$ grep -A10 "^F2  CHECK" ...', '$ grep -E ",(1118|1119|1002|1005|2001)," ...', '> Import-Csv ... | Group-Object event_id']}),
        L("Rule F2 lists them. 1118 and 1119: the remediation failed. 1002: a scan stopped before it finished. 1005: the scan failed. 2001: the update failed. Everything else, like 1001 scan finished or 1117 action taken, is not a failure.",
          'linux', 'grep -A10 "^F2  CHECK" ~/day9/soc_followup_sop.txt', window='ubuntu', title=UB, step='RULE', hl=[(r'^\s+(1118|1119|1002|1005|2001)', 'amber')]),
        L("grep dash E with the five IDs between commas finds only those event IDs. Two failures: REG-PC-01 could not quarantine a trojan because the file was in use, and on MKT-PC-04 the scan itself failed with an engine error.",
          'linux', 'grep -E ",(1118|1119|1002|1005|2001)," ~/demo9/demo_scan_logs.csv', clear=True, step='FAILURES', hl=[(r'1118|1005', 'red')]),
        L("To be sure nothing is hidden, Group-Object counts every event ID in the log. Four lines: 1001, 1118, 1005, 2000. Two of them are failures.",
          'win', r'Import-Csv demo9\demo_scan_logs.csv | Group-Object event_id', window='powershell', title=PS, step='COUNT', hl=[(r'1118|1005', 'red')]),
        B("Two failed actions to escalate. Which person gets each one is the next demonstration.",
          window='editor', title='failures_demo9_2.txt', step='RESULT',
          editor="TIME   HOST       EVENT  FAILED ACTION\n"
                 "12:34  REG-PC-01  {{darkred:1118}}   Quarantine failed: file in use (Trojan:Win32/Uwamson.A!ml)\n"
                 "12:40  MKT-PC-04  {{darkred:1005}}   Scan failed: engine error 0x80508023\n",
          note='2 failed actions -> escalate (PC 4.3)'),
        B("Your turn. In the CTM Virtual Lab, choose Day 9 and Activity 9.2. Thirteen lines from the bank's scan logs. Find every failed action. Watch out for events that look scary but mean success.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 9.2\nin the CTM Virtual Lab', 'sub': 'grep -E ",(1118|1119|1002|1005|2001)," ~/day9/scan_logs.csv', 'chips': ['Thirteen lines', 'Five failure IDs'],
                'image': os.path.join(SHOTS, '33-day9-activity92.png'), 'caption': 'CTM Virtual Lab · Day 9 · Activity 9.2'}),
    ]
    return finish('Day09_Demo2_Find_Failed_Actions', 'Demo 2  ·  Find the Failed Actions', 'D9-2', beats)


def d9_demo3():
    beats = [
        B("Performance criterion 4.3: escalate each failed action to the appropriate authority. The Competency Standards list four: the IT department manager, the information security manager, the security solution vendor, and the chief information security officer. Our SOP says who gets what.",
          card={'kicker': 'DAY 9  ·  DEMONSTRATION 3 OF 3', 'title': 'Escalate to the\nAppropriate Authority', 'sub': 'Rules E1 to E4, in order:\nthe first match decides', 'chips': ['Preview of Activities 9.3 and 9.4', 'About 4 minutes'],
                'code': ['$ grep -A16 "^Check the rules" ...', '$ cat escalation_template.txt']}),
        L("Here are the rules. Check them in order, and the first one that matches decides. E1: ransomware or confirmed data loss on a Tier 1 asset goes to the CISO. E2: any other failure on a red flag or a Tier 1 asset goes to the information security manager. E3: if the security product itself failed, open a vendor case. E4: anything else goes to the IT department manager.",
          'linux', 'grep -A16 "^Check the rules" ~/day9/soc_followup_sop.txt', window='ubuntu', title=UB, step='RULES', hl=[(r'^\s+E[1-4]', 'amber')]),
        B("REG-PC-01 first. It is not ransomware and no data loss is confirmed, so not E1. But REG-PC-01 is the registrar's PC with student records: Tier 1. Rule E2 matches: information security manager.",
          note='REG-PC-01: Tier 1 -> E2 Information Security Manager'),
        B("Now MKT-PC-04. An engine error sounds like a vendor problem, rule E3. But we check in order. Remember Day 5: MKT-PC-04 had a file-infecting virus, a red flag. So rule E2 matches first: information security manager again. The vendor can be copied, but the person who decides is the information security manager.",
          note='MKT-PC-04: red flag on Day 5 -> E2 comes before E3'),
        L("Phone first, then the escalation record by email. This is the template.",
          'linux', 'cat ~/day9/escalation_template.txt', clear=True, step='TEMPLATE', hl=[(r'What is needed|Follow-up at', 'amber')]),
        B("Here is my record for REG-PC-01. The most important lines: the impact, what is still at risk, and what I need from her. The target for the information security manager is thirty minutes, so if I called at twelve forty, I follow up at one ten.",
          window='editor', title='escalation_REG-PC-01.txt', step='RECORD',
          editor="Ticket ............ INC-20261105-204\n"
                 "Escalated to ...... Information Security Manager\n"
                 "Rule .............. E2 (Tier 1 asset)\n"
                 "Called at ......... 12:40\n"
                 "Host and asset .... REG-PC-01 · registrar workstation (student records) · Tier 1\n"
                 "What failed ....... 1118: quarantine of Trojan:Win32/Uwamson.A!ml failed (file in use)\n"
                 "Impact ............ {{darkred:the trojan may still be running on a PC with student records}}\n"
                 "What is needed .... approval to disconnect REG-PC-01 and remove the file after a restart\n"
                 "Response target ... 30 minutes\n"
                 "Follow-up at ...... 13:10",
          hl=[(r'^Impact|^What is needed', 'green')], note='Impact + what is needed + target + follow-up'),
        B("Your turn. In the CTM Virtual Lab, choose Day 9. In Activity 9.3, escalate the six failed actions from the bank and write the record for FIN-PC-03. Check the tiers and the Day 5 red flags first. Then in Activity 9.4, follow up your own workstation's scan log.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activities 9.3 and 9.4\nin the CTM Virtual Lab', 'sub': 'E1 -> E2 -> E3 -> E4: the first match decides\nthen your own scan log', 'chips': ['Six failures', 'Your own seat'],
                'image': os.path.join(SHOTS, '34-day9-activity93.png'), 'caption': 'CTM Virtual Lab · Day 9 · Activity 9.3'}),
    ]
    return finish('Day09_Demo3_Escalate', 'Demo 3  ·  Escalate to the Appropriate Authority', 'D9-3', beats)


DEMOS = {'9.1': d9_demo1, '9.2': d9_demo2, '9.3': d9_demo3}

if __name__ == '__main__':
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for k, fn in DEMOS.items():
        if which in ('all', 'day9', k): fn()
