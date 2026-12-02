"""Day 7 demonstration videos (Security Solution Status Check). Usage: python -I demos_d7.py [7.1|7.2|7.3|all]

Command output comes from the CTM Virtual Lab engine (labrun.lab) on the demo hosts, exactly what trainees see in the
Day 7 Practice missions. The demo files (the school) differ from the activity assets (the bank).
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import Beat as B, build  # noqa: E402
from labrun import lab as L, resolve  # noqa: E402

BEATS_ONLY = False
REPO = r'D:\cyber_cur'
OUT7 = os.path.join(REPO, 'Day_07_Security_Solution_Status_Check', 'demo')
SHOTS = os.path.join(REPO, 'lab', 'e2e', 'shots')
UB = 'trainee@ubuntu-lab: ~/demo7   ·   Ubuntu 24.04 lab VM'
PS = 'Windows PowerShell  ·  WKS-TRN-07 (lab workstation)'
WAZUH = r'Get-Content "C:\Program Files (x86)\ossec-agent\ossec.log" -Tail 4'


def finish(name, title, tag, beats):
    resolve(beats)
    return beats if BEATS_ONLY else build(name, title, tag, beats, OUT7, day=7)


def d7_demo1():
    beats = [
        B("For two days we handled alerts. But every alert comes from a security solution, and if that solution is missing, there is no alert at all. A quiet console can mean a safe network, or a blind one. Element 2 asks three questions: is it installed, is it operational, and can it clean the issue? This demonstration is question one, for the school.",
          card={'kicker': 'DAY 7  ·  DEMONSTRATION 1 OF 3', 'title': 'Is It Installed?', 'sub': 'Start from the inventory · compare with the console\n· find every coverage gap', 'chips': ['Preview of Activity 7.1', 'About 4 minutes'],
                'code': ['$ grep -A4 "Host type" soc_status_sop.txt', '$ cut -d, -f1,3,4 demo_endpoints.csv', '$ cat demo_coverage.csv', '$ grep "Not installed" ...']}),
        L("First, the rule. SOC-SOP-03 section A says which solutions each kind of host needs. Windows computers need all three: antivirus, EDR and the Wazuh SIEM agent. Linux servers need EDR and the SIEM agent. Isolated Tier 3 test PCs do not need EDR.",
          'linux', 'grep -A4 "Host type" ~/day7/soc_status_sop.txt', window='ubuntu', title=UB, step='RULES', hl=[(r'Tier 3', 'amber')]),
        L("Always start from the endpoint inventory, the list of computers the school owns, not from the console. Six endpoints: one Windows server, three workstations, a Linux portal server and a test PC in the computer lab.",
          'linux', 'cut -d, -f1,3,4 ~/demo7/demo_endpoints.csv', clear=True, step='INVENTORY', hl=[(r'MKT-PC-04', 'amber')]),
        L("Now the console's coverage report. Count the rows: only five computers. MKT-PC-04 is missing completely. It was never enrolled, so the console does not even know it exists. That is a coverage gap, and the most dangerous kind, because nothing about it ever shows up.",
          'linux', 'cat ~/demo7/demo_coverage.csv', step='REPORT', hl=[(r'Not installed', 'red')], note='MKT-PC-04 is not in the report: never enrolled = coverage gap'),
        L("grep finds every Not installed. LIB-PC-02 is a Windows workstation without EDR: a gap. PORTAL-01 is a Linux server without the Wazuh agent: the SIEM receives nothing from the school portal, another gap. LAB-PC-15 has no EDR either, but it is a Tier 3 test PC, so that is allowed.",
          'linux', 'grep "Not installed" ~/demo7/demo_coverage.csv', clear=True, step='GAPS', hl=[(r'LIB-PC-02|PORTAL-01', 'red'), (r'LAB-PC-15', 'green')]),
        B("Here is my coverage check. Three gaps to report to the Shift Lead. Notice that I report, I do not install anything myself. Fixing coverage is IT's job.",
          window='editor', title='coverage_demo7_1.txt', step='RESULT',
          editor="HOST       TYPE                  COVERAGE\n"
                 "SIS-01     Windows server        No gap\n"
                 "REG-PC-01  Windows workstation   No gap\n"
                 "LIB-PC-02  Windows workstation   {{darkred:Gap: EDR missing}}\n"
                 "MKT-PC-04  Windows workstation   {{darkred:Gap: not enrolled (not in the console at all)}}\n"
                 "PORTAL-01  Linux server          {{darkred:Gap: SIEM agent missing}}\n"
                 "LAB-PC-15  Tier 3 test PC        No gap (EDR not required)\n\n"
                 "3 gaps -> report to the Shift Lead",
          hl=[(r'^3 gaps', 'green')], note='Start from the inventory; the never-enrolled host is the easiest to miss'),
        B("Your turn. In the CTM Virtual Lab, choose Day 7 and Activity 7.1. Seventeen endpoints in the bank's inventory. Compare them with the console report and find every gap. Hint: count the lines of both files.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 7.1\nin the CTM Virtual Lab', 'sub': 'cat ~/day7/coverage_report.csv\nwc -l endpoint_inventory.csv coverage_report.csv', 'chips': ['Day 7 in the day selector', 'Start from the inventory'],
                'image': os.path.join(SHOTS, '24-day7-activity71.png'), 'caption': 'CTM Virtual Lab · Day 7 · Activity 7.1'}),
    ]
    return finish('Day07_Demo1_Is_It_Installed', 'Demo 1  ·  Is It Installed?', 'D7-1', beats)


def d7_demo2():
    beats = [
        B("Question two: an installed solution is not always a working one. In this demonstration I check the school's agents against the six operational checks in the SOP. It is nine thirty.",
          card={'kicker': 'DAY 7  ·  DEMONSTRATION 2 OF 3', 'title': 'Is It Operational?', 'sub': 'Service · real-time · check-in · content\n· version · tamper protection', 'chips': ['Preview of Activity 7.2', 'About 3 minutes'],
                'code': ['$ grep "^B[1-6]" soc_status_sop.txt', '> Import-Csv demo_agent_health.csv', '  | Format-Table ...']}),
        L("The six checks, B1 to B6. Service running. Real-time protection on, for antivirus. A check-in in the last sixty minutes. Content no more than three days old, so dated November second or later. A supported version. And tamper protection on. One failure means not operational.",
          'linux', 'grep "^B[1-6]" ~/day7/soc_status_sop.txt', window='ubuntu', title=UB, step='CHECKS', hl=[(r'^B3|^B4', 'amber')]),
        L("The health export, as a table on the Windows workstation.",
          'win', r'Import-Csv demo7\demo_agent_health.csv | Format-Table check_id, host, solution, service, realtime, last_checkin, content_date', window='powershell', title=PS, step='HEALTH', hl=[(r'2026-10-30|Stopped', 'red')]),
        B("DH-1 passes everything. DH-2 is the antivirus on the registrar's PC: running, real-time on, but its signatures are from October thirtieth, six days old. It fails B4, so it cannot recognise this week's malware. DH-3, the EDR on the same PC, is stopped and has not checked in since six forty. It fails B1 and B3. DH-4 passes.",
          note='DH-2: content 10-30 fails B4 · DH-3: Stopped (B1), silent since 06:40 (B3)'),
        B("So the registrar's PC, a Tier 1 computer with student records, is protected by an out-of-date antivirus and no working EDR. Two lines in the report, both to the Shift Lead, each with its failed check.",
          window='editor', title='health_demo7_2.txt', step='RESULT',
          editor="CHECK  HOST       SOLUTION  STATUS             FAILED CHECK\n"
                 "DH-1   SIS-01     Defender  Operational        -\n"
                 "DH-2   REG-PC-01  Defender  {{darkred:Not operational}}    B4 Content (signatures 2026-10-30)\n"
                 "DH-3   REG-PC-01  Falcon    {{darkred:Not operational}}    B1 Service Stopped (also B3: 06:40)\n"
                 "DH-4   LIB-PC-02  Wazuh     Operational        -\n",
          note='Installed is not the same as operational'),
        B("Your turn. In the CTM Virtual Lab, choose Day 7 and Activity 7.2. Fourteen agent checks for the bank. Apply all six checks to each one. One failure is explained by something you did on Day 5. Can you find it?",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 7.2\nin the CTM Virtual Lab', 'sub': 'Import-Csv day7\\agent_health.csv | Format-Table\nStatus · failed check (B1-B6)', 'chips': ['Fourteen checks', 'Now = 09:30'],
                'image': os.path.join(SHOTS, '25-day7-activity72.png'), 'caption': 'CTM Virtual Lab · Day 7 · Activity 7.2'}),
    ]
    return finish('Day07_Demo2_Is_It_Operational', 'Demo 2  ·  Is It Operational?', 'D7-2', beats)


def d7_demo3():
    beats = [
        B("Question three: can the solution clean or delete the issue? And to finish, I run the whole status check on one workstation with PowerShell, WKS-TRN-07, exactly as you will on your own seat in Activity 7.4.",
          card={'kicker': 'DAY 7  ·  DEMONSTRATION 3 OF 3', 'title': 'Can It Clean\nor Delete the Issue?', 'sub': 'Get-Service · Get-MpComputerStatus\n· the agent log · Get-MpPreference', 'chips': ['Preview of Activities 7.3 and 7.4', 'About 4 minutes'],
                'code': ['> Get-Service', '> Get-MpComputerStatus | Format-List ...', '> Get-Content ...\\ossec.log -Tail 4', '> Get-MpPreference | Format-List ...']}),
        L("Is it installed? Get-Service lists the services. CSFalconService, the CrowdStrike EDR sensor, is running. WazuhSvc is running. WinDefend, Microsoft Defender, is running. All three required solutions are installed.",
          'win', 'Get-Service', window='powershell', title=PS, step='INSTALLED', hl=[(r'CSFalconService|WazuhSvc|WinDefend', 'green')]),
        L("Is Defender operational? Real-time protection true, tamper protection true, and the signatures were updated this morning.",
          'win', 'Get-MpComputerStatus | Format-List RealTimeProtectionEnabled, IsTamperProtected, AntivirusSignatureLastUpdated', clear=True, step='OPERATIONAL', hl=[(r'True', 'green')]),
        L("A running service does not prove the Wazuh agent is talking to the SIEM, so I read the last lines of its log. Keep alive acknowledged by manager at nine thirty: it is connected.",
          'win', WAZUH, clear=True, step='AGENT LOG', hl=[(r'acknowledged', 'green')]),
        L("Now question three. Get-MpPreference shows what Defender will do when it finds a threat. Severe threats: action three, remove. But high threats: action six, which means allow. A trojan rated High would be detected and then left alone. Defender cannot clean it. No folder is excluded.",
          'win', 'Get-MpPreference | Format-List HighThreatDefaultAction, SevereThreatDefaultAction, ExclusionPath', clear=True, step='POLICY', hl=[(r'HighThreatDefaultAction\s+: 6', 'red')],
          note='HighThreatDefaultAction 6 = Allow -> cannot clean a High threat (rule C1)'),
        B("Here is the status check for WKS-TRN-07. Everything is installed and operational, but the clean-up policy fails rule C1. I report it to the Shift Lead. I do not change the policy myself. Remember the other two reasons a solution cannot clean: an exclusion on the threat's folder, or EDR in detect-only mode. And ransomware or a rootkit always means re-image.",
          window='editor', title='status_WKS-TRN-07.txt', step='RESULT',
          editor="WKS-TRN-07 status check  -  2026-11-05 09:30\n"
                 "Installed    Defender yes · Falcon yes (CSFalconService Running) · Wazuh yes\n"
                 "Operational  Defender: real-time True, tamper True, signatures today\n"
                 "             Wazuh: keep alive acknowledged 09:30 (connected)\n"
                 "Can clean    {{darkred:NO for High threats: HighThreatDefaultAction 6 = Allow (rule C1)}}\n"
                 "             Severe: 3 = Remove · no exclusions\n\n"
                 "REPORT to the Shift Lead: Defender policy cannot clean High threats on WKS-TRN-07",
          hl=[(r'^REPORT', 'green')], note='Report; Level I never changes the policy'),
        B("Your turn. In the CTM Virtual Lab, choose Day 7. In Activity 7.3, decide for eight detections whether the solution can clean them, from each host's policy. Then in Activity 7.4, run these four commands on your own workstation. Every seat is different.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activities 7.3 and 7.4\nin the CTM Virtual Lab', 'sub': 'Import-Csv day7\\security_policies.csv | Format-Table\nGet-MpPreference on your own seat', 'chips': ['Action codes C1-C4', 'Your own seat'],
                'image': os.path.join(SHOTS, '26-day7-activity73.png'), 'caption': 'CTM Virtual Lab · Day 7 · Activity 7.3'}),
    ]
    return finish('Day07_Demo3_Can_It_Clean', 'Demo 3  ·  Can It Clean or Delete the Issue?', 'D7-3', beats)


DEMOS = {'7.1': d7_demo1, '7.2': d7_demo2, '7.3': d7_demo3}

if __name__ == '__main__':
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for k, fn in DEMOS.items():
        if which in ('all', 'day7', k): fn()
