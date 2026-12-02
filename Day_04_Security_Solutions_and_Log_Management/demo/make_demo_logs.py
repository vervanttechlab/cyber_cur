"""make_demo_logs.py - builds demo_firewall.log and demo_security_events.csv (fictitious, training only).

A password spray: one VPN client (10.10.30.25) tries nine different accounts once each against
FILE-01 over SMB, then succeeds with svc_print and creates a scheduled task. Run once; the output
files are committed. Reads nothing, connects nowhere.
"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
accounts = ['jdoe', 'mreyes', 'backup', 'scanner', 'asantos', 'guest', 'training', 'hr_user', 'admin2']
fw = [
    '2026-11-05 08:00:11 FW-01 action=ALLOW proto=TCP src=10.10.20.57:50112 dst=10.10.1.20:445 rule=LAN-Internal',
    '2026-11-05 08:12:40 FW-01 action=ALLOW proto=TCP src=203.0.113.88:51200 dst=203.0.113.10:443 rule=VPN-Portal',
]
ev = ['time,host,event_id,description,account,source_ip,logon_type,process']
for i, a in enumerate(accounts):
    t = f'2026-11-05 08:{14 + i // 3:02d}:{(i % 3) * 17 + 5:02d}'
    fw.append(f'{t} FW-01 action=ALLOW proto=TCP src=10.10.30.25:{52100 + i} dst=10.10.1.20:445 rule=VPN-to-LAN')
    ev.append(f'{t},FILE-01,4625,An account failed to log on,{a},10.10.30.25,3,')
fw += [
    '2026-11-05 08:19:58 FW-01 action=ALLOW proto=TCP src=10.10.30.25:52110 dst=10.10.1.20:445 rule=VPN-to-LAN',
    '2026-11-05 08:30:05 FW-01 action=DENY proto=TCP src=10.10.20.66:50300 dst=203.0.113.140:443 rule=Threat-Feed-Block',
    '2026-11-05 09:00:12 FW-01 action=ALLOW proto=TCP src=10.10.20.57:50140 dst=10.10.1.20:445 rule=LAN-Internal',
]
ev += [
    '2026-11-05 08:19:58,FILE-01,4624,An account was successfully logged on,svc_print,10.10.30.25,3,',
    '2026-11-05 08:21:30,FILE-01,5140,A network share object was accessed (Payroll),svc_print,10.10.30.25,,',
    '2026-11-05 08:24:02,FILE-01,4688,A new process has been created,svc_print,,,C:\\Windows\\System32\\schtasks.exe',
    '2026-11-05 08:24:03,FILE-01,4698,A scheduled task was created (PrintSpoolCheck),svc_print,,,',
    '2026-11-05 09:00:12,FILE-01,4624,An account was successfully logged on,jdoe,10.10.20.57,3,',
]
with open(os.path.join(HERE, 'demo_firewall.log'), 'w', newline='\n') as f: f.write('\n'.join(fw) + '\n')
with open(os.path.join(HERE, 'demo_security_events.csv'), 'w', newline='\n') as f: f.write('\n'.join(ev) + '\n')
print('wrote demo_firewall.log and demo_security_events.csv')
