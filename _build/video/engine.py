"""Narrated demo-video engine for the CTM Level I trainer materials.

A demo is a list of beats. Each beat has narration (spoken with a neural TTS voice and burned in as
captions) and screen actions: switch window, type a command, show output, highlight lines, add an
analyst note. Frames are rendered with Pillow and piped to ffmpeg; narration clips are mixed into
one WAV track; an .srt subtitle file is written beside the MP4 and embedded as a soft track.
"""
import asyncio, os, re, subprocess, sys, wave, json, hashlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'pylib'))
import imageio_ffmpeg  # noqa: E402
import edge_tts  # noqa: E402

FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
W, H, FPS = 1920, 1080, 24
SR = 24000
VOICE = 'en-PH-JamesNeural'
RATE = '-6%'

FONT_DIR = r'C:\Windows\Fonts'
def font(name, size):
    return ImageFont.truetype(os.path.join(FONT_DIR, name), size)
F = {
    'mono': font('consola.ttf', 21), 'monob': font('consolab.ttf', 21),
    'mono_s': font('consola.ttf', 18), 'monob_s': font('consolab.ttf', 18),
    'ui': font('segoeui.ttf', 24), 'uib': font('seguisb.ttf', 24),
    'ui_s': font('segoeui.ttf', 20), 'uib_s': font('seguisb.ttf', 20),
    'title': font('seguisb.ttf', 34), 'cap': font('segoeui.ttf', 31),
    'big': font('seguisb.ttf', 64), 'mid': font('segoeui.ttf', 34), 'tag': font('consolab.ttf', 20),
}

NAVY, BLUE, AMBER, GREEN, RED, SLATE, ICE, SKY = '#1F3864', '#2E75B6', '#BF8F00', '#548235', '#C0392B', '#5B6B82', '#EEF3F9', '#A9C6E8'

# Window themes: chrome colour, background, default text colour, prompt segments
THEMES = {
    'powershell': {'chrome': '#1F1F1F', 'bg': '#0C0C0C', 'fg': '#CCCCCC', 'title_fg': '#E6E6E6', 'font': 'mono'},
    'ubuntu': {'chrome': '#3C3B37', 'bg': '#2B0A24', 'fg': '#EEEEEC', 'title_fg': '#DFDBD2', 'font': 'mono'},
    'editor': {'chrome': '#DDE3EA', 'bg': '#FFFFFF', 'fg': '#1B2A41', 'title_fg': '#1B2A41', 'font': 'mono_s'},
}

# ---------- screen model ----------
class Screen:
    def __init__(self):
        self.kind, self.wtitle = 'powershell', ''
        self.lines = []            # list of list[(text, color, bold)]
        self.highlights = []       # list of (regex, color)
        self.notes = []            # list of str
        self.step = ''
        self.prompt = []

    def copy(self):
        s = Screen()
        s.kind, s.wtitle, s.step = self.kind, self.wtitle, self.step
        s.lines = [list(l) for l in self.lines]
        s.highlights = list(self.highlights)
        s.notes = list(self.notes)
        s.prompt = list(self.prompt)
        return s

def seg(text, color=None, bold=False):
    return (text, color, bold)

PROMPTS = {
    'powershell': lambda: [seg('PS C:\\Users\\trainee07> ', '#CCCCCC')],
    'ubuntu': lambda: [seg('trainee@ubuntu-lab', '#8AE234', True), seg(':', '#EEEEEC'), seg('~/demo', '#729FCF', True), seg('$ ', '#EEEEEC')],
    'editor': lambda: [],
}

def parse_out(text, color=None):
    """Output text -> list of lines; '{{amber:...}}' style inline colour markup is supported."""
    out = []
    for raw in text.expandtabs(4).split('\n'):
        parts = re.split(r'(\{\{\w+:.*?\}\})', raw)
        line = []
        for p in parts:
            m = re.match(r'\{\{(\w+):(.*?)\}\}', p)
            if m:
                c = {'amber': '#F2C14E', 'red': '#E06666', 'green': '#93C47D', 'blue': '#6FA8DC', 'sky': SKY, 'grey': '#8A8A8A', 'navy': NAVY, 'darkred': RED, 'darkgreen': GREEN}[m.group(1)]
                line.append(seg(m.group(2), c, True))
            elif p:
                line.append(seg(p, color))
        out.append(line)
    return out

# ---------- beats ----------
class Beat:
    def __init__(self, say, window=None, title=None, clear=False, type=None, out=None, hl=None, note=None, step=None,
                 editor=None, card=None, hold=0.0, unhl=False):
        self.say, self.window, self.title, self.clear = say, window, title, clear
        self.type, self.out, self.hl, self.note, self.step = type, out, hl, note, step
        self.editor, self.card, self.hold, self.unhl = editor, card, hold, unhl
        self.audio, self.adur, self.t0, self.dur = None, 0.0, 0.0, 0.0
        self.type_t = len(type) / 20.0 if type else 0.0

# ---------- speech text ----------
ACRONYMS = {'PID': 'P I D', 'VM': 'V M', 'SSH': 'S S H', 'CPU': 'C P U', 'DNS': 'D N S', 'RDP': 'R D P', 'SQL': 'sequel',
            'SOC': 'sock', 'IP': 'I P', 'OS': 'O S', 'LAN': 'lan', 'URL': 'U R L', 'XSS': 'cross-site scripting', 'HTTP': 'H T T P',
            'PHP': 'P H P', 'IDs': 'I Ds', 'EDR': 'E D R', 'TCP': 'T C P'}
CMD_SAY = {'ipconfig': 'I P config', 'netstat': 'net stat', 'findstr': 'find string', 'tasklist': 'task list', 'svc': 'S V C',
           'fi': 'F I', 'ss': 'S S', 'ps': 'P S', 'aux': 'A U X', 'grep': 'grep', 'awk': 'awk', 'uniq': 'unique', 'wc': 'W C',
           'hostnamectl': 'hostname control', 'sudo': 'sudo', 'cat': 'cat', 'python3': 'python three', 'ip': 'I P', 'a': 'A',
           'uname': 'U name', 'whoami': 'who am I', 'nano': 'nano', 'head': 'head', 'sort': 'sort', 'cut': 'cut', 'less': 'less'}

def _ip_say(m):
    ip = m.group(0)
    base, _, mask = ip.partition('/')
    out = ' dot '.join(base.split('.'))
    return out + (f' slash {mask}' if mask else '')

def _cmd_say(cmd):
    out = []
    for tok in cmd.split():
        if tok in CMD_SAY: out.append(CMD_SAY[tok]); continue
        if tok.startswith('--'): out.append('dash dash ' + tok[2:].replace('=', ' equals ').replace('-', ' minus ').replace('%', ' percent ')); continue
        if tok.startswith('-') and len(tok) <= 6: out.append('dash ' + ' '.join(tok[1:].upper())); continue
        if tok.startswith('/') and len(tok) <= 5: out.append('slash ' + tok[1:]); continue
        if tok == '|': out.append('pipe'); continue
        out.append(tok.replace('_', ' underscore ').replace('.', ' dot ').replace('/', ' slash ').replace('-', ' '))
    return ' '.join(out)

def speakable(text):
    t = re.sub(r'`([^`]+)`', lambda m: _cmd_say(m.group(1)), text)
    t = re.sub(r'\b\d{1,3}(?:\.\d{1,3}){3}(?:/\d{1,2})?\b', _ip_say, t)
    for k, v in ACRONYMS.items(): t = re.sub(r'\b' + re.escape(k) + r'\b', v, t)
    return t

def captext(text):
    return text.replace('`', '')

# ---------- TTS ----------
async def _tts(text, path):
    await edge_tts.Communicate(text, VOICE, rate=RATE).save(path)

def synth(beats, cache_dir):
    os.makedirs(cache_dir, exist_ok=True)
    for b in beats:
        spoken = speakable(b.say)
        key = hashlib.md5((VOICE + RATE + spoken).encode()).hexdigest()[:16]
        mp3 = os.path.join(cache_dir, key + '.mp3')
        pcm = os.path.join(cache_dir, key + '.pcm')
        if not os.path.exists(pcm):
            for attempt in range(4):
                try:
                    asyncio.run(_tts(spoken, mp3)); break
                except Exception as e:  # transient network errors
                    if attempt == 3: raise
                    print('  tts retry', e)
            subprocess.run([FFMPEG, '-y', '-loglevel', 'error', '-i', mp3, '-f', 's16le', '-ac', '1', '-ar', str(SR), pcm], check=True)
        b.audio = np.fromfile(pcm, dtype=np.int16)
        b.adur = len(b.audio) / SR

def schedule(beats):
    t = 0.0
    for b in beats:
        b.t0 = t
        lead = 0.4                       # small pause before narration starts
        need_screen = b.type_t + (1.8 if b.out else 0.6)
        b.dur = max(lead + b.adur + 0.7, need_screen + 0.5) + b.hold
        t += b.dur
    return t

# ---------- captions ----------
def sentences(text):
    parts = re.split(r'(?<=[.!?])\s+', text.strip())
    out = []
    for p in parts:
        while len(p) > 120:  # split very long sentences at a comma
            cut = p.rfind(', ', 0, 110)
            if cut < 40: break
            out.append(p[:cut + 1]); p = p[cut + 2:]
        out.append(p)
    return [p for p in out if p]

def caption_track(beats):
    cues = []
    for b in beats:
        ss = sentences(captext(b.say))
        total = sum(len(s) for s in ss) or 1
        t = b.t0 + 0.4
        for s in ss:
            d = b.adur * len(s) / total
            cues.append((t, t + d, s)); t += d
    return cues

def srt_time(t):
    h, r = divmod(t, 3600); m, s = divmod(r, 60)
    return f'{int(h):02d}:{int(m):02d}:{int(s):02d},{int((s - int(s)) * 1000):03d}'

# ---------- drawing ----------
def wrap_segs(line, max_chars):
    rows, cur, n = [], [], 0
    for text, color, bold in line:
        while text:
            room = max_chars - n
            if len(text) <= room:
                cur.append((text, color, bold)); n += len(text); text = ''
            else:
                cur.append((text[:room], color, bold)); rows.append(cur); cur, n = [], 0; text = text[room:]
    rows.append(cur)
    return rows

def text_wrap(draw, text, fnt, width):
    words, lines, cur = text.split(), [], ''
    for w_ in words:
        t = (cur + ' ' + w_).strip()
        if draw.textlength(t, font=fnt) <= width: cur = t
        else: lines.append(cur); cur = w_
    if cur: lines.append(cur)
    return lines

class Renderer:
    def __init__(self, demo_title, demo_tag, day=2):
        self.day = day
        self.demo_title, self.demo_tag = demo_title, demo_tag
        self.bg = Image.open(os.path.join(HERE, '..', 'assets', 'bg_dark.png')).convert('RGB').resize((W, H))

    def card_frame(self, card):
        im = self.bg.copy(); d = ImageDraw.Draw(im)
        d.text((120, 300), card.get('kicker', ''), font=F['tag'], fill=SKY)
        y = 345
        for ln in card['title'].split('\n'):
            d.text((120, y), ln, font=F['big'], fill='white'); y += 82
        y += 20
        for ln in card.get('sub', '').split('\n'):
            if ln: d.text((120, y), ln, font=F['mid'], fill=SKY); y += 48
        if card.get('chips'):
            x = 120; y += 40
            for c in card['chips']:
                w_ = d.textlength(c, font=F['uib']) + 48
                d.rounded_rectangle((x, y, x + w_, y + 52), radius=26, outline=SKY, width=2, fill=NAVY)
                d.text((x + 24, y + 11), c, font=F['uib'], fill='white'); x += w_ + 20
        if card.get('image'):
            shot = Image.open(card['image']).convert('RGB')
            box_w, box_h = 760, 560
            shot.thumbnail((box_w, box_h))
            x0 = W - 90 - shot.width; y0 = (H - shot.height) // 2 - 20
            d.rounded_rectangle((x0 - 10, y0 - 10, x0 + shot.width + 10, y0 + shot.height + 10), radius=18, fill='#0E1A2E', outline='#3A5F8F', width=2)
            im.paste(shot, (x0, y0))
            if card.get('caption'):
                d.text((x0, y0 + shot.height + 22), card['caption'], font=F['ui_s'], fill=SKY)
        if card.get('code'):
            x0, y0, x1 = 1130, 300, 1800
            y1 = y0 + 90 + 46 * len(card['code'])
            d.rounded_rectangle((x0, y0, x1, y1), radius=16, fill='#0E1A2E', outline='#3A5F8F', width=2)
            for i, c in enumerate(['#C0392B', '#BF8F00', '#548235']):
                d.ellipse((x0 + 24 + i * 28, y0 + 22, x0 + 40 + i * 28, y0 + 38), fill=c)
            for i, ln in enumerate(card['code']):
                d.text((x0 + 32, y0 + 70 + i * 46), ln, font=F['monob'] if ln.startswith('>') else F['mono'], fill='#F2C14E' if ln.startswith('>') else '#D6E2F0')
        d.text((120, 990), f'Cyber Threat Monitoring Level I  |  Day {self.day}  |  Lab environment, training data only', font=F['ui_s'], fill=SKY)
        return im

    def frame(self, sc, typed=None, cursor=True, show_hl=True, caption='', note_new=None):
        im = Image.new('RGB', (W, H), ICE); d = ImageDraw.Draw(im)
        # top bar
        d.rectangle((0, 0, W, 92), fill=NAVY)
        d.text((60, 24), self.demo_title, font=F['title'], fill='white')
        tag = 'LAB ONLY · TRAINING DATA'
        tw = d.textlength(tag, font=F['tag']) + 40
        d.rounded_rectangle((W - 60 - tw, 26, W - 60, 66), radius=20, fill=AMBER)
        d.text((W - 60 - tw + 20, 34), tag, font=F['tag'], fill='white')
        if sc.step:
            sw = d.textlength(sc.step, font=F['tag']) + 40
            x0 = W - 60 - tw - 20 - sw
            d.rounded_rectangle((x0, 26, x0 + sw, 66), radius=20, outline=SKY, width=2)
            d.text((x0 + 20, 34), sc.step, font=F['tag'], fill=SKY)
        # window
        th = THEMES[sc.kind]
        wx0, wy0, wx1, wy1 = 60, 122, 1330, 905
        d.rounded_rectangle((wx0 + 4, wy0 + 6, wx1 + 4, wy1 + 6), radius=14, fill='#C9D3E0')
        d.rounded_rectangle((wx0, wy0, wx1, wy1), radius=14, fill=th['bg'])
        d.rounded_rectangle((wx0, wy0, wx1, wy0 + 46), radius=14, fill=th['chrome'])
        d.rectangle((wx0, wy0 + 30, wx1, wy0 + 46), fill=th['chrome'])
        if sc.kind == 'ubuntu':
            for i, c in enumerate(['#E95420', '#7A7A7A', '#7A7A7A']):
                d.ellipse((wx1 - 40 - i * 30, wy0 + 14, wx1 - 22 - i * 30, wy0 + 32), fill=c)
            d.text(((wx0 + wx1) / 2 - d.textlength(sc.wtitle, font=F['uib_s']) / 2, wy0 + 10), sc.wtitle, font=F['uib_s'], fill=th['title_fg'])
        elif sc.kind == 'powershell':
            d.rectangle((wx0 + 18, wy0 + 15, wx0 + 34, wy0 + 31), fill='#2E75B6')
            d.text((wx0 + 46, wy0 + 10), sc.wtitle, font=F['ui_s'], fill=th['title_fg'])
            bx = wx1 - 36; cy_ = wy0 + 23
            d.line((bx - 7, cy_ - 7, bx + 7, cy_ + 7), fill='#BBBBBB', width=2); d.line((bx - 7, cy_ + 7, bx + 7, cy_ - 7), fill='#BBBBBB', width=2)
            d.rectangle((bx - 53, cy_ - 7, bx - 39, cy_ + 7), outline='#BBBBBB', width=2)
            d.line((bx - 99, cy_, bx - 85, cy_), fill='#BBBBBB', width=2)
        else:
            d.text((wx0 + 24, wy0 + 10), sc.wtitle, font=F['uib_s'], fill=th['title_fg'])
        fk = th['font']; fnt, fntb = F[fk], F[fk.replace('mono', 'monob')]
        cw = d.textlength('M', font=fnt); lh = int(fnt.size * 1.42)
        x_text = wx0 + 22 + (54 if sc.kind == 'editor' else 0)
        max_chars = int((wx1 - x_text - 20) // cw)
        lines = [list(l) for l in sc.lines]
        if typed is not None:
            lines.append(list(sc.prompt) + [seg(typed, '#FFFFFF' if sc.kind != 'editor' else NAVY, True)])
        rows = []  # (row_segs, line_index)
        for li, ln in enumerate(lines):
            for r in wrap_segs(ln, max_chars): rows.append((r, li))
        max_rows = int((wy1 - wy0 - 70) // lh)
        rows = rows[-max_rows:]
        y = wy0 + 62
        hl_lines = set()
        if show_hl:
            for rx, col in sc.highlights:
                for li, ln in enumerate(lines):
                    if re.search(rx, ''.join(t for t, _, _ in ln)): hl_lines.add((li, col))
        for r, li in rows:
            for (hli, col) in hl_lines:
                if hli == li:
                    fill = {'amber': (191, 143, 0), 'red': (192, 57, 43), 'green': (84, 130, 53), 'blue': (46, 117, 182)}[col]
                    ov = Image.new('RGBA', (wx1 - wx0 - 20, lh), fill + (70 if sc.kind != 'editor' else 45,))
                    im.paste(ov, (wx0 + 10, y - 3), ov)
                    d.rectangle((wx0 + 10, y - 3, wx0 + 15, y - 3 + lh), fill=fill)
            if sc.kind == 'editor':
                d.text((wx0 + 18, y), f'{li + 1:>3}', font=fnt, fill='#9AA8BA')
            x = x_text
            for text, color, bold in r:
                d.text((x, y), text, font=fntb if bold else fnt, fill=color or th['fg']); x += cw * len(text)
            y += lh
        if typed is not None and cursor and rows:
            last = rows[-1][0]
            n = sum(len(t) for t, _, _ in last)
            cy = y - lh
            d.rectangle((x_text + n * cw, cy + 2, x_text + n * cw + cw - 2, cy + lh - 6), fill='#FFFFFF' if sc.kind != 'editor' else NAVY)
        # notes panel
        px0, py0, px1, py1 = 1370, 122, 1860, 905
        d.rounded_rectangle((px0, py0, px1, py1), radius=14, fill='white')
        d.text((px0 + 26, py0 + 22), 'ANALYST NOTES', font=F['tag'], fill=BLUE)
        y = py0 + 66
        for i, n in enumerate(sc.notes):
            is_new = note_new is not None and i == len(sc.notes) - 1
            lines_ = text_wrap(d, n, F['ui_s'], px1 - px0 - 80)
            hgt = len(lines_) * 28 + 22
            if y + hgt > py1 - 10: break
            if is_new: d.rounded_rectangle((px0 + 14, y - 8, px1 - 14, y + hgt - 10), radius=10, fill='#FFF4D6')
            d.ellipse((px0 + 28, y + 6, px0 + 42, y + 20), fill=AMBER if is_new else BLUE)
            for k, ln in enumerate(lines_):
                d.text((px0 + 56, y + k * 28), ln, font=F['ui_s'], fill='#1B2A41')
            y += hgt
        # caption
        if caption:
            d.rounded_rectangle((60, 935, W - 60, 1050), radius=16, fill='#14233D')
            cl = text_wrap(d, caption, F['cap'], W - 220)[:2]
            cy = 935 + (115 - len(cl) * 42) / 2
            for ln in cl:
                d.text((W / 2 - d.textlength(ln, font=F['cap']) / 2, cy), ln, font=F['cap'], fill='white'); cy += 42
        return im

# ---------- build ----------
def build(name, demo_title, demo_tag, beats, out_dir, day=2):
    cache = os.path.join(HERE, 'tts_cache')
    print(f'[{name}] synthesizing {len(beats)} narration clips')
    synth(beats, cache)
    total = schedule(beats)
    cues = caption_track(beats)
    print(f'[{name}] duration {total / 60:.1f} min')
    os.makedirs(out_dir, exist_ok=True)
    # audio track
    audio = np.zeros(int(total * SR) + SR, dtype=np.int16)
    for b in beats:
        s0 = int((b.t0 + 0.4) * SR); audio[s0:s0 + len(b.audio)] = b.audio
    wav = os.path.join(HERE, 'tmp', name + '.wav'); os.makedirs(os.path.dirname(wav), exist_ok=True)
    with wave.open(wav, 'wb') as wf:
        wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes(audio.tobytes())
    srt = os.path.join(out_dir, name + '.srt')
    with open(srt, 'w', encoding='utf-8') as f:
        for i, (a, b_, t) in enumerate(cues, 1): f.write(f'{i}\n{srt_time(a)} --> {srt_time(b_)}\n{t}\n\n')
    # build per-beat screen states
    R = Renderer(demo_title, demo_tag, day)
    sc = Screen()
    states = []
    for b in beats:
        before = sc.copy()
        if b.window:
            sc.kind = b.window; sc.lines = []; sc.highlights = []; sc.prompt = PROMPTS[b.window]()
        if b.title is not None: sc.wtitle = b.title
        if b.clear: sc.lines = []; sc.highlights = []
        if b.unhl: sc.highlights = []
        if b.step is not None: sc.step = b.step
        if b.editor is not None:
            sc.lines = parse_out(b.editor, None)
        pre = sc.copy()                     # state while typing
        if b.type:
            sc.lines.append(list(sc.prompt) + [seg(b.type, '#FFFFFF' if sc.kind != 'editor' else NAVY, True)])
        if b.out is not None:
            sc.lines.extend(parse_out(b.out))
        if b.type and b.out is not None and sc.kind != 'editor':
            sc.lines.append([])
        if b.hl: sc.highlights = list(b.hl)
        if b.note: sc.notes = (sc.notes + [b.note])[-7:]
        states.append((pre, sc.copy(), before))
    proc = subprocess.Popen([FFMPEG, '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                             '-i', wav, '-i', srt, '-map', '0:v', '-map', '1:a', '-map', '2:s', '-c:v', 'libx264', '-preset', 'medium', '-crf', '21',
                             '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '128k', '-c:s', 'mov_text', '-metadata:s:s:0', 'language=eng',
                             '-movflags', '+faststart', '-shortest', os.path.join(out_dir, name + '.mp4')], stdin=subprocess.PIPE)
    nframes = int(total * FPS)
    last_key, last_bytes = None, None
    bi = 0
    ci = 0
    for fi in range(nframes):
        t = fi / FPS
        while bi < len(beats) - 1 and t >= beats[bi + 1].t0: bi += 1
        b = beats[bi]; pre, post, before = states[bi]; lt = t - b.t0
        while ci < len(cues) - 1 and t >= cues[ci][1]: ci += 1
        cap = cues[ci][2] if cues and cues[ci][0] - 0.05 <= t <= cues[ci][1] + 0.6 else ''
        if b.card:
            key = ('card', bi)
            if key != last_key: last_bytes = R.card_frame(b.card).tobytes(); last_key = key
            proc.stdin.write(last_bytes); continue
        type_start = 0.6
        if b.type and lt < type_start + b.type_t + 0.35:
            n = max(0, min(len(b.type), int((lt - type_start) * 20))) if lt >= type_start else 0
            cur_on = int(lt * 2.5) % 2 == 0 or n < len(b.type)
            key = ('type', bi, n, cur_on, ci, cap != '')
            if key != last_key:
                last_bytes = R.frame(pre, typed=b.type[:n], cursor=cur_on, show_hl=False, caption=cap).tobytes(); last_key = key
        else:
            show_hl = lt >= (type_start + b.type_t + 0.9 if b.type else 0.8)
            key = ('post', bi, show_hl, ci, cap != '')
            if key != last_key:
                last_bytes = R.frame(post, show_hl=show_hl, caption=cap, note_new=b.note).tobytes(); last_key = key
        proc.stdin.write(last_bytes)
    proc.stdin.close(); proc.wait()
    if proc.returncode: raise SystemExit('ffmpeg failed')
    meta = {'name': name, 'title': demo_title, 'duration_sec': round(total, 1), 'beats': [{'t': round(b.t0, 1), 'say': captext(b.say), 'type': b.type} for b in beats]}
    with open(os.path.join(HERE, 'tmp', name + '.json'), 'w', encoding='utf-8') as f: json.dump(meta, f, indent=2)
    print(f'[{name}] wrote {os.path.join(out_dir, name + ".mp4")}')
    return meta
