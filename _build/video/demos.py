"""Day 2 demonstration videos. Usage: python -I demos.py [1|2|3|all]

Demo 1 shows simulated lab screens (Windows host WKS-TRN-07, Ubuntu VM ubuntu-lab) with realistic, sanitised
output. Demos 2 and 3 show the real output of the commands run against the files in Day_02.../demo/.
"""
import os, sys, subprocess
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from engine import Beat as B, build  # noqa: E402

OUT = r'D:\cyber_cur\Day_02_Computing_and_Network_Foundations\demo'
DEMO_DIR = OUT
GIT_BASH = r'C:\Program Files\Git\bin\bash.exe'  # not the WSL bash.exe that is first on PATH
BEATS_ONLY = False  # set True to get the beat lists without rendering (used by docgen for the live-demo script)
LAB_SHOT = r'D:\cyber_cur\lab\e2e\shots\05-activity24-for-video.png'  # CTM Virtual Lab screenshots (made by lab/e2e)
LAB_SHOT_21 = r'D:\cyber_cur\lab\e2e\shots\06-activity21-for-video.png'
LAB_SHOT_23 = r'D:\cyber_cur\lab\e2e\shots\07-activity23-for-video.png'


def read(name):
    with open(os.path.join(DEMO_DIR, name), encoding='utf-8') as f:
        return f.read().rstrip('\n')


def sh(cmd):
    """Run a command in Git Bash inside the demo folder and return its real output."""
    r = subprocess.run([GIT_BASH, '-c', cmd], cwd=DEMO_DIR, capture_output=True, text=True, encoding='utf-8')
    if r.returncode != 0 or not r.stdout.strip() or 'Subsystem for Linux' in r.stdout:
        raise RuntimeError(f'demo command failed: {cmd}\n{r.stdout}{r.stderr}')
    return r.stdout.rstrip('\n')


# ------------------------------------------------------------------ DEMO 1
def demo1():
    ipconfig = """
Windows IP Configuration

   Host Name . . . . . . . . . . . . : WKS-TRN-07
   Primary Dns Suffix  . . . . . . . : lab.local

Ethernet adapter Ethernet0:

   Description . . . . . . . . . . . : Intel(R) 82574L Gigabit Network Connection
   Physical Address. . . . . . . . . : 00-0C-29-4F-7A-21
   DHCP Enabled. . . . . . . . . . . : Yes
   IPv4 Address. . . . . . . . . . . : 10.10.20.57(Preferred)
   Subnet Mask . . . . . . . . . . . : 255.255.255.0
   Default Gateway . . . . . . . . . : 10.10.20.1
   DHCP Server . . . . . . . . . . . : 10.10.1.10
   DNS Servers . . . . . . . . . . . : 10.10.1.10""".strip('\n')
    netstat = """  TCP    0.0.0.0:135            0.0.0.0:0              LISTENING       1012
  TCP    0.0.0.0:445            0.0.0.0:0              LISTENING       4
  TCP    0.0.0.0:3389           0.0.0.0:0              LISTENING       1180
  TCP    0.0.0.0:5040           0.0.0.0:0              LISTENING       6252
  TCP    0.0.0.0:49664          0.0.0.0:0              LISTENING       748
  TCP    10.10.20.57:139        0.0.0.0:0              LISTENING       4"""
    tasklist = """
Image Name                     PID Services
========================= ======== ============================================
svchost.exe                   1180 TermService"""
    getproc = """
Name          Id     CPU
----          --     ---
MsMpEng     3324  412.53
explorer    5120  128.09
msedge      7344   96.41
svchost     1180   12.77
OneDrive    8012    8.30"""
    sysinfo = """OS Name:                   Microsoft Windows 11 Enterprise
OS Version:                10.0.22631 N/A Build 22631
System Boot Time:          11/5/2026, 7:42:18 AM"""
    quser = """ USERNAME              SESSIONNAME        ID  STATE   IDLE TIME  LOGON TIME
>trainee07             console             1  Active      none   11/5/2026 7:44 AM"""
    ipa = """1: lo: <LOOPBACK,UP,LOWER_UP> mtu 65536 qdisc noqueue state UNKNOWN group default qlen 1000
    inet 127.0.0.1/8 scope host lo
2: enp0s3: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000
    link/ether 08:00:27:3a:9c:51 brd ff:ff:ff:ff:ff:ff
    inet 10.10.20.80/24 brd 10.10.20.255 scope global dynamic enp0s3"""
    iproute = "default via 10.10.20.1 dev enp0s3 proto dhcp src 10.10.20.80 metric 100"
    ss_user = """tcp   LISTEN 0      4096   127.0.0.53%lo:53         0.0.0.0:*
tcp   LISTEN 0      128          0.0.0.0:22         0.0.0.0:*
tcp   LISTEN 0      511                *:80               *:*"""
    ss_root = """tcp   LISTEN 0      4096   127.0.0.53%lo:53         0.0.0.0:*    users:(("systemd-resolve",pid=612,fd=14))
tcp   LISTEN 0      128          0.0.0.0:22         0.0.0.0:*    users:(("sshd",pid=901,fd=3))
tcp   LISTEN 0      511                *:80               *:*    users:(("apache2",pid=1047,fd=4))"""
    ps = """USER         PID %CPU %MEM    VSZ   RSS TTY      STAT START   TIME COMMAND
www-data    1052  1.2  0.9 197184 18232 ?        S    07:43   0:03 /usr/sbin/apache2 -k start
root         901  0.3  0.4  15432  8920 ?        Ss   07:42   0:01 sshd: /usr/sbin/sshd -D
trainee     2215  0.2  0.3  11204  5480 pts/0    Ss   07:58   0:00 -bash
root           1  0.1  0.6 167748 12904 ?        Ss   07:42   0:02 /sbin/init splash"""
    hostnamectl = """ Static hostname: ubuntu-lab
Operating System: Ubuntu 24.04.1 LTS
          Kernel: Linux 6.8.0-48-generic
    Architecture: x86-64"""
    last = """trainee  pts/0        10.10.20.57      Thu Nov  5 07:58   still logged in
trainee  pts/0        10.10.20.57      Wed Nov  4 14:15 - 16:02  (01:47)
reboot   system boot  6.8.0-48-generic Thu Nov  5 07:42   still running"""
    PS_T = 'Windows PowerShell  ·  WKS-TRN-07 (lab workstation)'
    UB_T = 'trainee@ubuntu-lab: ~/demo   ·   Ubuntu 24.04 lab VM'
    beats = [
        B("Hi trainees! In this demonstration I will check two lab machines, the way a Level 1 analyst does when an alert names a host. First a Windows workstation, then an Ubuntu Linux server. Watch the commands, and watch the analyst notes on the right, because Activity 2.1 asks you to collect exactly this information.",
          card={'kicker': 'DAY 2  ·  DEMONSTRATION 1 OF 3', 'title': 'Monitoring Commands\non Windows and Linux', 'sub': 'Five questions about a host: identity, open ports,\nrunning processes, system version, logged-in users', 'chips': ['Preview of Activity 2.1', 'About 8 minutes'], 'code': ['> ipconfig /all', '> netstat -ano', '> tasklist /svc', '$ ip a', '$ sudo ss -tunap', '$ ps aux']}),
        B("Question one: what is this machine's network identity? I type `ipconfig /all`. The host name is W K S dash T R N dash zero seven. The IPv4 address is 10.10.20.57. It starts with ten, so it is a private, internal address. The default gateway, 10.10.20.1, is the router this computer uses to reach other networks. I write both in my notes.",
          window='powershell', title=PS_T, step='WINDOWS · 1 of 5', type='ipconfig /all', out=ipconfig, hl=[(r'IPv4 Address', 'amber'), (r'Default Gateway', 'blue')],
          note='WKS-TRN-07: IP 10.10.20.57 (private), gateway 10.10.20.1'),
        B("Question two: what is this computer listening for? `netstat -ano` shows connections, with the process ID in the last column. I pipe it to `findstr LISTENING`, so I only see open ports waiting for connections. Ports 135 and 445 are normal Windows services; 445 is file sharing. But look at port 3389. That is Remote Desktop. Is Remote Desktop supposed to be on a workstation? The PID column says process 1180 owns it, so let's find out what that is.",
          clear=True, step='WINDOWS · 2 of 5', type='netstat -ano | findstr LISTENING', out=netstat, hl=[(r':3389\s', 'amber')],
          note='Port 3389 (RDP) is LISTENING, owned by PID 1180'),
        B("`tasklist` with slash S V C shows the services inside a process, and the filter picks only PID 1180. It is svchost, hosting TermService, the Remote Desktop service. So Remote Desktop is enabled on this workstation. That is not automatically an attack, but it is a finding. I note it, and later I check it against the organization's policy.",
          type='tasklist /svc /fi "PID eq 1180"', out=tasklist, hl=[(r'TermService', 'amber')],
          note='PID 1180 = svchost.exe running TermService (Remote Desktop). Check against policy.'),
        B("Question three: what is running? In PowerShell, Get-Process lists processes. I sort them by CPU and show the top five. MsMpEng is the Microsoft Defender antivirus engine. Good, the security tool is alive. Explorer, Edge and OneDrive are normal user programs. A strange name, or a program running from a temp or Downloads folder, would deserve a closer look.",
          clear=True, step='WINDOWS · 3 of 5', type='Get-Process | Sort-Object CPU -Descending | Select-Object -First 5 Name, Id, CPU', out=getproc, hl=[(r'MsMpEng', 'green')],
          note='MsMpEng = Microsoft Defender is running'),
        B("Question four: what system is this? systeminfo prints a lot, so I filter for three lines: the OS name, the version, and the boot time. Windows 11 Enterprise, build 22631, started at 7:42 this morning. The version matters, because later in the course you will match versions against known vulnerabilities.",
          clear=True, step='WINDOWS · 4 of 5', type='systeminfo | findstr /B /C:"OS Name" /C:"OS Version" /C:"System Boot Time"', out=sysinfo, hl=[(r'OS Version', 'blue')],
          note='Windows 11 Enterprise, build 22631, booted 7:42 AM'),
        B("Question five: who is logged in? `query user` shows trainee07, on the console, which means someone sitting at the machine, logged on at 7:44. If an alert came from this PC at two in the morning, this is how you would check who was using it.",
          step='WINDOWS · 5 of 5', type='query user', out=quser, hl=[(r'trainee07', 'amber')],
          note='Logged in: trainee07 at the console since 7:44 AM'),
        B("Now the same five questions on the Ubuntu Linux lab VM. The Linux version of ipconfig is `ip a`. Ignore lo, that is the loopback, the machine talking to itself. The real network card is E N P zero S three, and its address is 10.10.20.80, slash 24.",
          window='ubuntu', title=UB_T, step='LINUX · 1 of 5', type='ip a', out=ipa, hl=[(r'inet 10\.10\.20\.80', 'amber')],
          note='ubuntu-lab: IP 10.10.20.80/24'),
        B("Linux shows the gateway in its routing table. `ip route`, piped to grep default, shows default via 10.10.20.1. That is the same router as the Windows workstation, so both machines are on the same LAN.",
          type='ip route | grep default', out=iproute, hl=[(r'^default', 'blue')],
          note='Gateway 10.10.20.1: same LAN as WKS-TRN-07'),
        B("Listening ports on Linux: `ss -tunap`, filtered for LISTEN. I can see ports 53, 22 and 80, but the process column is empty. Those services belong to root, and a normal user cannot see their names. This is a very common stumbling block in Activity 2.1, so remember the fix.",
          clear=True, step='LINUX · 2 of 5', type='ss -tunap | grep LISTEN', out=ss_user,
          note='Without sudo, ss hides the process names'),
        B("I run it again with sudo, which means: run this as administrator. Now each line ends with a new part: users, two brackets, and a name in quotes. That name is the service that owns the port. Read each line from left to right. The port is the number after the colon in the fourth column. The service is the name in quotes at the end. Port 22 is sshd. Port 80 is apache2. Port 53 is systemd-resolve.",
          type='sudo ss -tunap | grep LISTEN', out=ss_root, hl=[(r'users:\(\("sshd"', 'amber'), (r':22\s', 'amber')],
          note='The service name is inside users:(("...")) at the end of each line'),
        B("Notice the difference from Windows. On Windows, netstat only gave us a process ID, so we needed a second command, tasklist, to turn 1180 into a name. On Linux, sudo ss already prints the name and the PID on the same line, so there is no second command. Then I ask what each service does. sshd is the SSH remote login service. apache2 is a web server. systemd-resolve is Ubuntu's own DNS resolver, and it listens only on 127.0.0.53, inside the machine. For a lab web server, all three are expected. If you see a name you do not know, do two things. First, ps aux piped to grep and the name shows its full command line and which user runs it. Second, look up the port: the handout's ports table lists the common ones, and you can search the internet for the rest. Then ask: should this server be offering that service? On your own VM, that question is the analysis in Activity 2.1.",
          window='editor', title='reading_ss_output.txt', step='LINUX · 2 of 5',
          editor="0.0.0.0:22   0.0.0.0:*   users:((\"sshd\",pid=901,fd=3))\n"
                 "  PORT     = 22     the number after the colon\n"
                 "  SERVICE  = sshd   the name in quotes inside users:((...))\n"
                 "  PID      = 901    the process ID\n\n"
                 "WINDOWS   netstat -ano       -> port + PID only -> tasklist /svc -> name\n"
                 "LINUX     sudo ss -tunap     -> port + NAME + PID on the same line\n\n"
                 "PORT  SERVICE           WHAT IT IS                        EXPECTED?\n"
                 "22    sshd              SSH remote login                  yes\n"
                 "80    apache2           web server                        yes (web server)\n"
                 "53    systemd-resolve   local DNS resolver (127.0.0.53)   yes (inside only)\n\n"
                 "Unknown name? -> ps aux | grep <name>   (full command line, which user)\n"
                 "              -> look up the PORT: handout ports table, or search online\n"
                 "              -> should this server offer that service?\n",
          hl=[(r'SERVICE  =', 'amber'), (r'^LINUX', 'green')],
          note='Linux needs no second command: port, name and PID are on one line'),
        B("What is running? `ps aux` lists every process. I sort it by CPU and keep the top lines with head. Apache runs as the user www-data, which is normal for a web server. sshd runs as root. And the bash shell at the bottom is my own session as trainee.",
          window='ubuntu', title=UB_T, clear=True, step='LINUX · 3 of 5', type='ps aux --sort=-%cpu | head -5', out=ps, hl=[(r'^www-data', 'green')],
          note='apache2 runs as www-data (normal)'),
        B("System information: `hostnamectl` gives the host name, the operating system, Ubuntu 24.04, and the kernel version. On older systems, uname dash A gives the kernel version in one line.",
          clear=True, step='LINUX · 4 of 5', type='hostnamectl', out=hostnamectl, hl=[(r'Operating System', 'blue')],
          note='Ubuntu 24.04.1 LTS, kernel 6.8.0-48'),
        B("Finally, who is logged in, and who was? `last` shows recent logins. trainee is still logged in from 10.10.20.57. That is the Windows workstation we just checked. Connecting the dots from one host to another like this is exactly what analysts do.",
          step='LINUX · 5 of 5', type='last -n 3', out=last, hl=[(r'still logged in', 'amber')],
          note='trainee logged in from 10.10.20.57, the Windows PC'),
        B("This afternoon you will not need VirtualBox or a virtual machine on your own computer. You practice in the CTM Virtual Lab. Open the lab link from your trainer and sign in with your full name and seat number. First try the mission Practice: Demo 1, which has the same workstation and VM as this video, so your screen can match mine.",
          card={'kicker': 'PRACTICE IN THE CTM VIRTUAL LAB', 'title': 'No VirtualBox needed', 'sub': 'Open the lab link from your trainer.\nSign in with your name and seat number.\nStart with the mission: Practice Demo 1.', 'chips': ['Same hosts as this video', 'Works on any PC'], 'image': LAB_SHOT_21, 'caption': "CTM Virtual Lab · Activity 2.1 on a trainee's own WKS-LAB workstation"}),
        B("Your turn. In the CTM Virtual Lab, choose Activity 2.1. You get your own Windows workstation and your own Ubuntu VM, with values different from mine and from your classmates. Run these commands on both hosts and record the results in the worksheet in your Lab Notebook. Then answer the analysis question: which ports are listening, which service owns each one, and is anything unexpected? Remember to use sudo with ss, and pin your outputs as evidence.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 2.1\nin the CTM Virtual Lab', 'sub': 'Your own WKS-LAB workstation and ubuntu-lab VM.\nRecord IP, gateway, listening ports, 3 processes,\nOS version and logged-in user on BOTH hosts.', 'chips': ['ipconfig /all · ip a', 'netstat -ano · sudo ss -tunap', 'tasklist · ps aux']}),
    ]
    return beats if BEATS_ONLY else build('Day02_Demo1_Monitoring_Commands', 'Demo 1  ·  Monitoring Commands on Windows and Linux', 'D2-1', beats, OUT)


# ------------------------------------------------------------------ DEMO 2
def demo2():
    UB_T = 'trainee@ubuntu-lab: ~/demo   ·   San Isidro LGU e-Services web server (fictitious)'
    log = read('demo_access.log')
    beats = [
        B("In this demonstration we investigate a web server's access log, step by step. The log comes from a fictitious LGU e-services portal where citizens check their permits. It is a different log from the one in your activity, so the method is what matters. Our goal: find the suspicious requests, and decide which one is the most urgent.",
          card={'kicker': 'DAY 2  ·  DEMONSTRATION 2 OF 3', 'title': 'Web Access Log\nInvestigation', 'sub': 'Read the fields, group by IP, follow the status codes,\nand rank what is most urgent', 'chips': ['Preview of Activity 2.3', 'About 5 minutes'], 'code': ['$ wc -l demo_access.log', "$ awk '{print $1}' ... | uniq -c", '$ grep <ip> demo_access.log', '  401 401 401 ... 302 200', '  ^ failed ...   ^ worked!']}),
        B("First, how big is the log? `wc -l` counts the lines: seventeen requests. Small enough to read, but let's be systematic anyway, because real logs have millions of lines.",
          window='ubuntu', title=UB_T, step='STEP 1 of 6', type='wc -l demo_access.log', out=sh('wc -l demo_access.log')),
        B("Next, the first three lines with head. These are normal: a citizen's PC loading the home page and a script file, and a phone checking a permit status. All got status 200, success, from normal browsers. Remember the fields: client IP, timestamp, request, status code, size, and at the end the user agent, the software that made the request.",
          type='head -n 3 demo_access.log', out=sh('head -n 3 demo_access.log'), hl=[(r'^192\.0\.2\.61', 'blue')],
          note='Normal baseline: browsers, status 200, normal pages'),
        B("Now the whole file. Don't read it line by line yet. Let the computer count for you. This awk command prints only the first field, the IP address. Then sort, uniq dash C counts each one, and sort dash R N puts the busiest IP on top. One address stands out: 198.51.100.140, with eight requests in a small log.",
          clear=True, step='STEP 2 of 6', type="awk '{print $1}' demo_access.log | sort | uniq -c | sort -rn", out=sh("awk '{print $1}' demo_access.log | sort | uniq -c | sort -rn"), hl=[(r'198\.51\.100\.140', 'amber')],
          note='Top talker: 198.51.100.140 (8 requests)'),
        B("Let's see what that IP did. `grep` shows only its lines. Six POST requests to the admin login page in six seconds, all with status 401, unauthorized. Wrong password, again and again. And the user agent is python-requests, a script, not a person. That is a password-guessing attack, a brute force.",
          clear=True, step='STEP 3 of 6', type='grep 198.51.100.140 demo_access.log', out=sh('grep 198.51.100.140 demo_access.log'), hl=[(r'" 401 ', 'amber')],
          note='6 × POST /admin/login.php = 401 in 6 seconds, python-requests: brute force'),
        B("Now the most important two lines. On the seventh try the status changes to 302, a redirect, which is what a login page does after a successful login. And then a GET of the admin dashboard with status 200. The attacker got in. A successful attack is always more urgent than a blocked one, so this goes to the top of my report.",
          hl=[(r'" 302 ', 'red'), (r'dashboard.*" 200 ', 'red')], hold=0.5,
          note='Then 302 + dashboard 200: login SUCCEEDED. Most urgent.'),
        B("Next, the user agents. zgrab is a scanning tool. This IP asked for a WordPress login page, a git config file and a backup file. Status 404 every time: not found, these files don't exist here. That is someone probing for weaknesses. It failed, so it's lower priority, but I still record the IP.",
          clear=True, step='STEP 4 of 6', type='grep -i zgrab demo_access.log', out=sh('grep -i zgrab demo_access.log'), hl=[(r'" 404 ', 'blue')],
          note='203.0.113.200: zgrab scanner probing for files, all 404 (failed)'),
        B("One more pattern. This search request contains a script tag, an attempt at cross-site scripting, where an attacker tries to inject code into a page. The status is 403, forbidden. The web application firewall blocked it. Blocked, but still worth recording.",
          clear=True, step='STEP 5 of 6', type="grep -i 'script' demo_access.log", out=sh("grep -i 'script' demo_access.log"), hl=[(r'<script>', 'amber')],
          note='192.0.2.199: XSS attempt in search, 403 (blocked)'),
        B("Here is my finished findings table. For each suspicious IP: what was attempted, the status, whether it succeeded, and the priority. Brute force with a successful login, critical, escalate now. The scanner and the cross-site scripting attempt failed, so they are lower, but documented. This is the same table you will fill in for Activity 2.3.",
          window='editor', title='findings_demo.txt', step='STEP 6 of 6',
          editor="SOURCE IP         ATTEMPTED                         STATUS          SUCCEEDED?  PRIORITY\n"
                 "198.51.100.140    Brute force on /admin/login.php   6x 401, 302     {{darkred:YES}}         {{darkred:CRITICAL: escalate}}\n"
                 "                  then opened /admin/dashboard.php  200\n"
                 "203.0.113.200     Scanner (zgrab) probing for files 404             No          Low: record IP\n"
                 "192.0.2.199       XSS attempt in search             403             No          Low: blocked by WAF\n\n"
                 "KEY LESSON: status 200/302 on a suspicious request = it WORKED. Check those first.",
          hl=[(r'^198\.51', 'red')], note='Rank by: did it succeed? 200/302 beats 401/403/404'),
        B("Your turn. In the CTM Virtual Lab, choose Activity 2.3. On your own Ubuntu VM, investigate web underscore access dot log in the assets folder with the same steps: count by IP, follow the status codes, read the user agents. Record each suspicious IP, what was attempted, the status, and whether it succeeded in the worksheet, then press Check my answers. Flag anything that succeeded as most urgent.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 2.3\nin the CTM\nVirtual Lab', 'sub': '~/assets/web_access.log on your ubuntu-lab VM.\ncount by IP · status codes · user agents', 'chips': ['200 = it worked', '403 = blocked', '404 = not found'], 'image': LAB_SHOT_23, 'caption': 'CTM Virtual Lab · Activity 2.3 worksheet in the Lab Notebook'}),
    ]
    return beats if BEATS_ONLY else build('Day02_Demo2_Web_Log_Investigation', 'Demo 2  ·  Web Access Log Investigation', 'D2-2', beats, OUT)


# ------------------------------------------------------------------ DEMO 3
def demo3():
    UB_T = 'trainee@ubuntu-lab: ~/demo   ·   Ubuntu 24.04 lab VM'
    script = read('failed_login_counter.py')
    beats = [
        B("A colleague sends you a Python script and says: run this, it will help with the alert. What do you do? You read it first. In this demonstration I will use the three questions on a small script: what does it read, what does it change, and where does it connect. Then, only if the answers are safe, I run it.",
          card={'kicker': 'DAY 2  ·  DEMONSTRATION 3 OF 3', 'title': 'Read Before You Run', 'sub': 'Three questions for any script:\nWhat does it READ?  What does it CHANGE?  Where does it CONNECT?', 'chips': ['Preview of Activity 2.4', 'About 4 minutes'], 'code': ['# 1  What does it READ?', '# 2  What does it CHANGE?', '# 3  Where does it CONNECT?', '', '> only then:  python3 script.py']}),
        B("Here is the script, failed underscore login counter dot py, open in a text editor, not running. The comment at the top claims it only reads a file and never connects to the network. Good, but a comment is a claim, not proof. Let's check the code itself.",
          window='editor', title='failed_login_counter.py   (opened in an editor, NOT running)', step='READ', editor=script, hl=[(r'only READS|does not connect', 'blue')],
          note='The docstring claims: reads only, no changes, no network. Verify it.'),
        B("Question one: what does it read? Look for open. Line 19 opens sys dot argv one, which is the file name I give on the command line. Open is used with no write mode, so it reads only. And line 20 loops through the lines of that file. So it reads one log file, the one I choose.",
          hl=[(r'with open\(sys\.argv\[1\]', 'amber'), (r'for line in log', 'amber')],
          note='READS: only the file named on the command line (sys.argv[1])'),
        B("Question two: what does it change? I look for anything that writes, deletes or moves: write, remove, rename, os dot system, subprocess. There is none. The only output is print, which just shows text on the screen. So it changes nothing.",
          unhl=True, hl=[(r'^print|    print', 'green')],
          note='CHANGES: nothing. Only print() to the screen'),
        B("Question three: where does it connect? Look at the imports at the top. Only sys and collections, both built into Python. No socket, no requests, no urllib, and no web addresses anywhere in the file. So it connects nowhere.",
          unhl=True, hl=[(r'^import sys|^from collections', 'green')],
          note='CONNECTS: nowhere. Imports are only sys and collections'),
        B("All three answers are safe, and the script matches its description. Now I run it, inside the lab VM, on the demo auth log. python3, the script name, and the log file.",
          window='ubuntu', title=UB_T, step='RUN', type='python3 failed_login_counter.py auth_demo.log',
          out=sh('python -I failed_login_counter.py auth_demo.log'), hl=[(r'^203\.0\.113\.45', 'amber')],
          note='Verdict: safe to run in the lab'),
        B("Now interpret the output. 203.0.113.45, a public address, failed seven times. In the log it tried user names like admin, oracle, test and pi. That's an automated password-guessing attack. 198.51.100.9 tried root three times, also suspicious. But 10.10.20.57 failed only once. Let's check that one.",
          note='203.0.113.45: 7 failures, many user names: brute force'),
        B("`grep` for 10.10.20.57: one failed password, then accepted six seconds later. That's our own lab workstation, a person who mistyped their password once. Normal. The script gave us the counts; the analyst gives the meaning.",
          type='grep 10.10.20.57 auth_demo.log', out=sh('grep 10.10.20.57 auth_demo.log'), hl=[(r'Accepted password for trainee from 10\.10\.20\.57 port 50390', 'green')],
          note='10.10.20.57: 1 typo, then success: normal user behaviour'),
        B("One last warning. If question three had found something like import requests, or a web address being called, or if question two had found files being deleted, I would stop. I would not run it, and I would report it. Reading before running is a habit that protects you and your organization.",
          window='editor', title='red flags to look for while reading', step='RED FLAGS',
          editor="{{darkred:import socket / import requests / urllib}}     -> it can CONNECT out\n"
                 "{{darkred:http:// or https:// addresses}}                -> where is it sending data?\n"
                 "{{darkred:os.remove / shutil.rmtree / open(..., 'w')}}   -> it CHANGES or deletes files\n"
                 "{{darkred:subprocess / os.system}}                       -> it runs other programs\n"
                 "{{darkred:base64 / exec( / eval(}}                         -> hidden code\n\n"
                 "Found one?  Do not run it. Document it and escalate.",
          note='Red flag found? Do not run it. Report it.'),
        B("One important change for this afternoon. You will not install VirtualBox or a virtual machine on your own computer. All of today's activities happen in the CTM Virtual Lab. Open the lab link from your trainer, and sign in with your full name and your seat number. You get your own Windows workstation and your own Ubuntu server, right inside your browser. Nothing you type there touches your real computer or any real network.",
          card={'kicker': 'THIS AFTERNOON: THE CTM VIRTUAL LAB', 'title': 'No VirtualBox needed', 'sub': 'Open the lab link from your trainer.\nSign in with your name and seat number.\nYour own Windows and Ubuntu hosts, in the browser.',
                'chips': ['Safe: training data only', 'Works on any PC'], 'image': LAB_SHOT, 'caption': 'CTM Virtual Lab · Activity 2.4 on a trainee\'s own ubuntu-lab VM'}),
        B("Inside the lab, the left panel lists your missions. The practice missions repeat today's three videos on the same demo hosts, so your screen can match mine. The activities, 2.1 to 2.4, use your own hosts. Their values are different for every seat, so do your own work. Each step has a hint if you get stuck. On the right is your Lab Notebook: fill in the worksheet, pin important outputs as evidence, and press Check my answers to see what to look at again.",
          card={'kicker': 'HOW THE LAB WORKS', 'title': 'Missions, Terminals\nand Notebook', 'sub': 'Left: missions and steps, with hints.\nCentre: your Windows and Ubuntu terminals.\nRight: worksheet, evidence and notes.',
                'chips': ['Practice: Videos 1–3', 'Activities 2.1–2.4'], 'image': LAB_SHOT}),
        B("Your turn. In the CTM Virtual Lab, choose Activity 2.4. Read log underscore counter dot py with cat, and answer the three questions in your Lab Notebook before you run anything. Then run it with python3 on web underscore access dot log, record the top three IPs, and compare them with your Activity 2.3 findings. When all four activities are done, press Export notebook and submit the file to your trainer.",
          card={'kicker': 'NOW IT IS YOUR TURN', 'title': 'Activity 2.4\nin the CTM Virtual Lab', 'sub': 'cat log_counter.py: answer READ, CHANGE, CONNECT first.\npython3 log_counter.py web_access.log\nThen Export notebook and submit it.', 'chips': ['READ?', 'CHANGE?', 'CONNECT?', 'Export notebook']}),
    ]
    return beats if BEATS_ONLY else build('Day02_Demo3_Read_Before_You_Run', 'Demo 3  ·  Read Before You Run', 'D2-3', beats, OUT)


if __name__ == '__main__':
    which = sys.argv[1] if len(sys.argv) > 1 else 'all'
    for k, fn in {'1': demo1, '2': demo2, '3': demo3}.items():
        if which in ('all', k): fn()
