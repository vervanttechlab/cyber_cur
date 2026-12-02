"""day09_docs.py - Day 9 Student Handout and Student Activities (content), built with daydocs.py.
Usage: python -X utf8 -I day09_docs.py   then   powershell -File tools/docx2pdf.ps1 -Docx <the two .docx>
Content follows TESDA CS-ICT251101 Element 4 (PC 4.1-4.3; Range of Variables 7 Appropriate authority) and day09_data.py.
"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from daydocs import Builder, header_block, TPL_ACT, TPL_HO, REPO  # noqa: E402

DAY = 9
OUT = os.path.join(REPO, 'Day_09_Case_Follow_up_and_Escalation')
TITLE = 'Case Follow-up and Escalation'
SUB = 'Verifying results with stakeholders, checking scan logs for failed actions, and escalating to the appropriate authority'
UNIT = 'CS-ICT251101 Monitor and Report Cyber Threats'
COVERAGE = ('Element 4 Conduct case follow-up: Performance Criteria 4.1–4.3; Range of Variables: Appropriate authority; '
            'Required Knowledge 4.1 Log and detection management, 4.2 Knowledge in organization SOP')
OBJECTIVES = [
    'Verify the results of a scan with the customer, client or stakeholder, in plain language (PC 4.1).',
    'Check security solution scan logs for failed actions as per SOP (PC 4.2).',
    'Escalate a failed action to the appropriate authority as per SOP (PC 4.3).',
    'Write a complete escalation record and follow up when there is no response.',
    'Protect personal data and credentials while communicating with stakeholders.',
]
REFS = [
    'TESDA Competency Standards — Cyber Threat Monitoring Level I (ICT Sector), unit CS-ICT251101, Element 4 and Range of Variables 7.',
    'NIST SP 800-61 Rev. 3, Incident Response Recommendations and Considerations for Cybersecurity Risk Management (communication and escalation).',
    'Microsoft Learn — Microsoft Defender Antivirus event IDs (1000–1119, 2000, 2001).',
    'Republic Act No. 10173 (Data Privacy Act of 2012) and NPC Circular 2016-03 (personal data breach management).',
]


def handout():
    b = Builder(TPL_HO, DAY, 'Handout', '', TITLE)
    header_block(b, 0, 1, DAY, 'Handout', TITLE, SUB, UNIT, COVERAGE)
    b.h1('Learning Objectives')
    b.p('At the end of this session, you should be able to:')
    b.numbered(OBJECTIVES)

    b.h1('1. A Case Is Not Finished Until …')
    b.p('… the person who owns the computer confirms the problem is gone, or someone with the authority to fix it has taken it '
        'over. Element 4 of the Competency Standards covers this follow-up: verify the results with the stakeholder, check the '
        'scan logs for failed actions, and escalate the failures. In the lab you follow SOC-SOP-05 Case Follow-up and Escalation '
        '(~/day9/soc_followup_sop.txt).')

    b.h1('2. Verify the Results with the Stakeholder (PC 4.1)')
    b.p('The stakeholder is the customer, client or employee responsible for the affected computer. Find them in the directory and '
        'call the directory number (never a number from a suspicious message).')
    b.table(2, [
        ['Tell', 'What was found, what the security solution did, what they must do now', '"We found a trojan in payslip_viewer.exe. The antivirus quarantined it. Please restart your laptop."'],
        ['Ask', 'Are the symptoms gone? Anything unusual?', '"Do you still see pop-ups or slow performance?"'],
        ['Record', 'Who confirmed, when, and what they said', '"Maria Reyes confirmed at 13:05: laptop normal."'],
    ], header=['Step', 'What', 'Example'])
    b.table(4, [['Confirmed resolved', 'Close the case and record the confirmation'], ['Symptoms remain', 'Re-open the case and re-check the host (Day 8)'],
                ['No reply', 'Try again after 2 hours; after 2 tries, email the stakeholder\'s supervisor']], header=['Reply', 'Next Step (F1.4)'])
    b.box(3, ['NOTE — Talking to stakeholders',
              'Use plain words, not event IDs. Never send or ask for passwords. Share only what the stakeholder needs: a payroll '
              'officer does not need the details of another employee\'s infection (Data Privacy Act, RA 10173).'])

    b.h1('3. Check the Scan Logs for Failed Actions (PC 4.2)')
    b.table(2, [
        ['1118', 'Remediation action failed (non-critical)', 'File in use by another process'],
        ['1119', 'Remediation action failed (critical)', 'Access denied'],
        ['1002', 'Scan stopped before it finished', 'The user restarted the PC'],
        ['1005', 'Scan failed', 'Engine error'],
        ['2001', 'Security intelligence update failed', 'Connection timed out'],
    ], header=['Event ID', 'Failed Action', 'Example Cause'])
    b.p('Not failures: 1000 scan started, 1001 scan finished, 1116 detected, 1117 action taken, 2000 update succeeded. In the lab: '
        'grep -E ",(1118|1119|1002|1005|2001)," ~/day9/scan_logs.csv')

    b.h1('4. Escalate to the Appropriate Authority (PC 4.3)')
    b.p('The Competency Standards list four appropriate authorities. SOC-SOP-05 says which one receives each failed action. Check '
        'the rules in order; the FIRST rule that matches decides.')
    b.table(5, [
        ['E1', 'Ransomware or confirmed data loss affecting a Tier 1 asset', 'Chief Information Security Officer (CISO)', '15 min'],
        ['E2', 'Any other failed action on a red flag or on a Tier 1 asset', 'Information Security Manager', '30 min'],
        ['E3', 'The security solution itself failed (1005, 2001)', 'Security solution vendor (copy the IT Department Manager)', 'Next business day'],
        ['E4', 'Any other failed action on a business computer', 'IT Department Manager', '2 hours'],
    ], header=['Rule', 'When', 'Escalate To', 'Response Target'])
    b.box(6, ['TIP — Order matters',
              'FIN-PC-03 is only a Tier 2 workstation, but its ransomware encrypted the Tier 1 FS-01 Finance share, so rule E1 applies '
              '(CISO), not E2. A stopped scan is normally E4, but on ENG-PC-11, the source of Day 5\'s PE infection, it is E2.'])
    b.h2('The Escalation Record')
    b.bullets(['Phone first, then the escalation record by email (~/day9/escalation_template.txt)',
               'Ticket, escalated to, rule, time called, host and tier, what failed (event ID and detail)',
               'Impact (what is still at risk) and what you need from them (a decision or an action)',
               'Response target and the time you will follow up if there is no answer'])

    b.h1('Key Terms')
    b.table(7, [
        ['Stakeholder', 'The customer, client or employee responsible for the affected system'],
        ['Case follow-up', 'Checking that the case really ended well, or handing it to someone who can finish it'],
        ['Failed action', 'A remediation, scan or update that did not complete'],
        ['Escalation', 'Passing a problem to a person with more authority or expertise, with all the facts'],
        ['Appropriate authority', 'The role the SOP names for a type of problem (IT manager, information security manager, vendor, CISO)'],
        ['CISO', 'Chief Information Security Officer: the executive responsible for information security'],
        ['Response target', 'How quickly the authority is expected to respond'],
    ], header=['Term', 'Meaning'])
    b.h1('References')
    b.bullets(REFS)
    b.save(os.path.join(OUT, 'Day09_Student_Handout.docx'))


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
        ['9.1', 'Verify Results with the Stakeholder', 'Individual (hands-on)', '45 min', 'soc_followup_sop.txt, case_results.csv, stakeholder_directory.csv, stakeholder_replies.txt (lab: ~/day9)'],
        ['9.2', 'Check the Scan Logs for Failed Actions', 'Individual (hands-on)', '45 min', 'scan_logs.csv (lab: ~/day9)'],
        ['9.3', 'Escalate to the Appropriate Authority', 'Individual (hands-on)', '60 min', 'scan_logs.csv, escalation_template.txt (~/day9); asset_inventory.csv (~/day6)'],
        ['9.4', 'Follow Up Your Own Workstation', 'Individual (hands-on)', '30 min', 'CTM Virtual Lab: your WKS-LAB workstation (day9\\my_scan_log.csv)'],
    ], header=['No.', 'Activity', 'Type', 'Time', 'Assets Needed'])
    b.box(4, ['CAUTION — Lab Rules',
              '▸ Work only on the lab machines, virtual machines and files provided by your trainer.',
              '▸ Never scan, probe or test any system outside the authorized training network.',
              '▸ Treat all sample logs and data as confidential, as if they belonged to a real client.',
              '▸ Stakeholder names and numbers are fictional. In real work, share only the personal data the case needs.'])

    activity_head(b, '9.1', 'Verify Results with the Stakeholder', 'Individual (hands-on)', '45 min',
                  'Verify the results of five closed-out scans with their stakeholders and decide the next step (PC 4.1).',
                  'assets/case_results.csv; assets/stakeholder_directory.csv; assets/stakeholder_replies.txt (CTM Virtual Lab: ~/day9/)')
    b.h2('Instructions')
    b.numbered([
        'Read rule F1: grep -A18 "^F1  VERIFY" ~/day9/soc_followup_sop.txt',
        'List the cases: cut -d, -f1,2,4,5 ~/day9/case_results.csv',
        'Find each stakeholder in stakeholder_directory.csv.',
        'Read each reply: grep -A3 "CASE C-01" ~/day9/stakeholder_replies.txt (change the ID).',
        'Record the reply and the next step, and write what you tell Maria Reyes for case C-01.',
    ])
    b.h2('Work Space')
    b.table(9, [[f'C-0{n}', '', '', '', ''] for n in range(1, 6)], header=['Case', 'Host', 'Stakeholder', 'Reply', 'Next Step'])
    b.table(12, [['What I tell Maria Reyes (C-01)', '']])
    b.h2('Deliverable')
    b.p('Completed stakeholder verification (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Contacted the right stakeholder for each case', 'Re-opened the case with remaining symptoms and followed up the unanswered one', 'Message in plain words, without passwords or unneeded personal data'])

    activity_head(b, '9.2', 'Check the Scan Logs for Failed Actions', 'Individual (hands-on)', '45 min',
                  'Find every failed action in the security solution scan logs (PC 4.2).',
                  'assets/scan_logs.csv (CTM Virtual Lab: ~/day9/)')
    b.h2('Instructions')
    b.numbered([
        'Read rule F2: grep -A10 "^F2  CHECK" ~/day9/soc_followup_sop.txt',
        'Read the log: cat ~/day9/scan_logs.csv',
        'Show only the failures: grep -E ",(1118|1119|1002|1005|2001)," ~/day9/scan_logs.csv',
        'In PowerShell, count each event ID: Import-Csv day9\\scan_logs.csv | Group-Object event_id',
        'Mark every line as failed or not.',
    ])
    b.h2('Work Space')
    b.table(9, [['', '', '', '', ''] for _ in range(6)], header=['Time', 'Host', 'Event ID', 'What Failed', 'Notes'])
    b.table(12, [['Number of failed actions', ''], ['Why IT-PC-01 (1117) is not a failure', '']])
    b.h2('Deliverable')
    b.p('List of failed actions (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Found all six failed actions', 'Did not count successful events (1001, 1117, 2000) as failures'])

    activity_head(b, '9.3', 'Escalate to the Appropriate Authority', 'Individual (hands-on)', '60 min',
                  'Apply the escalation rules in order to each failed action and write the escalation record for FIN-PC-03 (PC 4.3).',
                  'assets/scan_logs.csv; assets/escalation_template.txt (~/day9/); asset_inventory.csv (~/day6/); Day 5 edr_file_events.csv')
    b.h2('Instructions')
    b.numbered([
        'Read rules E1–E4: grep -A16 "^Check the rules" ~/day9/soc_followup_sop.txt',
        'Look up each failed host\'s tier: Import-Csv day6\\asset_inventory.csv | Format-Table host, role, tier',
        'Check which hosts were red flags on Day 5 (ransomware, PE infection).',
        'For each failed action apply E1, then E2, E3, E4: the first match decides.',
        'Write the escalation record for FIN-PC-03 using escalation_template.txt (it was called at 11:20).',
    ])
    b.h2('Work Space')
    b.table(9, [[h, '', '', '', ''] for h in ['LOAN-PC-08', 'PAY-PC-02', 'LOAN-PC-03', 'FIN-PC-03', 'MKT-PC-09', 'ENG-PC-11']], header=['Host', 'Tier / Red Flag?', 'Rule', 'Escalate To', 'Response Target'])
    b.table(12, [['Ticket / Escalated to / Rule', ''], ['What failed', ''], ['Impact', ''], ['What is needed', ''], ['Response target / Follow-up at', '']])
    b.h2('Deliverable')
    b.p('Escalation decisions and the FIN-PC-03 escalation record (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Applied the rules in order (E1 before E2 before E3 before E4)', 'Chose the correct authority for all six failures', 'Complete escalation record with impact, need, target and follow-up'])

    activity_head(b, '9.4', 'Follow Up Your Own Workstation', 'Individual (hands-on)', '30 min',
                  'Check your workstation\'s scan log after yesterday\'s scan and decide the escalations.',
                  'CTM Virtual Lab: your WKS-LAB workstation (C:\\Users\\<you>\\day9\\my_scan_log.csv)')
    b.h2('Instructions')
    b.numbered([
        'Read your log: Import-Csv day9\\my_scan_log.csv | Format-Table time, event_id, detail',
        'Count the event IDs: Import-Csv day9\\my_scan_log.csv | Group-Object event_id',
        'List the failed actions (1118, 1119, 1002, 1005, 2001).',
        'Your workstation is Tier 2 and its threat is not a red flag: decide E3 and E4.',
        'Every seat is different.',
    ])
    b.h2('Work Space')
    b.table(12, [['Number of failed actions', ''], ['Event IDs', ''], ['Escalate to the IT Department Manager?', ''], ['Open a vendor support case?', '']])
    b.h2('Deliverable')
    b.p('Completed follow-up of your workstation (worksheet in your CTM Virtual Lab notebook).')
    b.h2('Performance Criteria (Trainer Use)')
    criteria(b, ['Found every failed action in own log', 'Correct escalation decisions'])

    b.h1('Self-Check', new_page=True)
    b.h2('A. Multiple Choice')
    b.p('Encircle the letter of the best answer.')
    b.mcq([
        ('A stakeholder says the pop-ups are still there after the clean-up. You:', ['Close the case', 'Re-open the case and re-check the host', 'Ignore it', 'Ask for their password']),
        ('Which event is a failed action?', ['1001', '1117', '1119', '2000']),
        ('A signature update failed (2001) on a normal workstation. You escalate to:', ['The CISO', 'The security solution vendor', 'Nobody', 'The user\'s manager']),
        ('Ransomware encrypted a share on a Tier 1 file server and could not be removed. You escalate to:', ['The IT Department Manager', 'The vendor', 'The CISO', 'The user']),
        ('The escalation rules are checked:', ['In any order', 'In order: the first match decides', 'Only on Tier 1 assets', 'Only by the CISO']),
    ])
    b.h2('B. True or False')
    b.p('Write TRUE if the statement is correct, FALSE if it is not.')
    b.table(17, [['1', 'Event 1117 means the remediation failed.', ''],
                 ['2', 'After two unanswered calls you email the stakeholder\'s supervisor.', ''],
                 ['3', 'You may tell a stakeholder their colleague\'s infection details.', ''],
                 ['4', 'An escalation includes what you need from the authority.', '']], header=['No.', 'Statement', 'Answer'])
    b.h2('C. Short Answer')
    b.p('1. Name the four appropriate authorities in the Competency Standards.')
    b.p('2. Why is a case not closed until the stakeholder confirms the result?')
    b.h1('Reflection')
    b.p('What was the most important thing you learned today, and how will you apply it in a Security Operations Center?')
    b.h2('Trainer Sign-off')
    b.table(18, [['☐ Competent', '', ''], ['☐ Not Yet Competent', '', '']], header=['Overall Result', 'Trainer Remarks', 'Trainer Signature / Date'])
    b.save(os.path.join(OUT, 'Day09_Student_Activities.docx'))


if __name__ == '__main__':
    handout()
    activities()
