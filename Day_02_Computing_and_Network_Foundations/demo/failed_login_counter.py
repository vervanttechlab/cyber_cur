#!/usr/bin/env python3
"""failed_login_counter.py - Demo script for Cyber Threat Monitoring Level I.

Counts failed SSH login attempts per source IP in a Linux auth log.
It only READS the file given on the command line. It does not modify
anything and does not connect to the network.

Usage: python3 failed_login_counter.py auth_demo.log
"""
import sys
from collections import Counter

if len(sys.argv) != 2:
    print("Usage: python3 failed_login_counter.py <auth_log_file>")
    sys.exit(1)

failed = Counter()

with open(sys.argv[1], encoding="utf-8") as log:
    for line in log:
        if "Failed password" in line:
            ip = line.split(" from ")[1].split()[0]
            failed[ip] += 1

print(f"{'SOURCE IP':<18}FAILED LOGINS")
for ip, count in failed.most_common():
    print(f"{ip:<18}{count}")
