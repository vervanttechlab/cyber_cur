"""Get command output from the CTM Virtual Lab engine (lab/tools/live-outputs.mjs), so a video shows exactly
what trainees see when they repeat the demo in the lab. Beats created with lab(...) get their `out` filled
in by resolve(); one fresh pair of demo hosts per call to resolve() (like a fresh lab session)."""
import json, os, re, subprocess, tempfile
from engine import Beat

LAB = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'lab')
_pending = []

def lab(say, host, cmd, **kw):
    """A beat that types `cmd` on the demo host ('win' or 'linux') and shows the lab's real output."""
    b = Beat(say, type=cmd, out='', **kw)
    _pending.append((b, host))
    return b

def resolve(beats):
    mine = [(b, h) for b, h in _pending if b in beats]
    with tempfile.TemporaryDirectory() as d:
        tin, tout = os.path.join(d, 'in.json'), os.path.join(d, 'out.json')
        with open(tin, 'w', encoding='utf-8') as f: json.dump({'demos': [[{'host': h, 'cmd': b.type} for b, h in mine]]}, f)
        subprocess.run(['node', os.path.join(LAB, 'tools', 'live-outputs.mjs'), tin, tout], check=True, cwd=LAB, capture_output=True)
        with open(tout, encoding='utf-8') as f: outs = json.load(f)[0]
    for (b, _), o in zip(mine, outs):
        o = o.replace('\r', '').strip('\n')
        if re.search(r'not recognized|command not found|No such file|Cannot find|Could not find', o):
            raise RuntimeError(f'lab command failed: {b.type}\n{o}')
        b.out = re.sub(r'\{\{', '{ {', o)  # keep engine colour markup from triggering
    return beats
