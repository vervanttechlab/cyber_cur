"""Generate the Presenter Scripts (Day 1, Day 2) and the Day 1 Icebreaker Kit as .docx.

Reads the slide notes exported by the deck builders (out/*.script.json) and, for Day 2,
the demo-video timelines (video/tmp/*.json), so scripts never drift from the decks/videos.
"""
import json, os, re, sys
from docx import Document
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK
from docx.oxml import OxmlElement
from docx.oxml.ns import qn
from docx.shared import Pt, RGBColor, Inches, Cm

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'out')
REPO = os.path.dirname(HERE)
NAVY, BLUE, AMBER, GREEN, SLATE, RED = '1F3864', '2E75B6', 'BF8F00', '548235', '5B6B82', 'C0392B'
TINT, AMBER_T, GREEN_T = 'EEF3F9', 'FFF4D6', 'EAF2E3'

def rgb(h): return RGBColor.from_string(h)

def shade(cell, hex_):
    tcPr = cell._tc.get_or_add_tcPr()
    sh = OxmlElement('w:shd'); sh.set(qn('w:val'), 'clear'); sh.set(qn('w:color'), 'auto'); sh.set(qn('w:fill'), hex_)
    tcPr.append(sh)

def borders(table, color='D5E0EE'):
    tbl = table._tbl
    tblPr = tbl.tblPr
    b = OxmlElement('w:tblBorders')
    for edge in ('top', 'left', 'bottom', 'right', 'insideH', 'insideV'):
        e = OxmlElement(f'w:{edge}'); e.set(qn('w:val'), 'single'); e.set(qn('w:sz'), '4'); e.set(qn('w:color'), color); b.append(e)
    tblPr.append(b)

def new_doc(header_text):
    doc = Document()
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Inches(8.5), Inches(11)
    for side in ('left_margin', 'right_margin'): setattr(sec, side, Inches(0.85))
    sec.top_margin, sec.bottom_margin = Inches(0.75), Inches(0.75)
    st = doc.styles['Normal']; st.font.name = 'Calibri'; st.font.size = Pt(11)
    st.element.rPr.rFonts.set(qn('w:eastAsia'), 'Calibri')
    st.paragraph_format.space_after = Pt(4)
    for lvl, size in ((1, 16), (2, 13), (3, 11.5)):
        h = doc.styles[f'Heading {lvl}']; h.font.name = 'Calibri'; h.font.size = Pt(size); h.font.bold = True
        h.font.color.rgb = rgb(NAVY if lvl < 3 else BLUE)
        h.element.rPr.rFonts.set(qn('w:asciiTheme'), 'minorHAnsi') if False else None
        h.paragraph_format.space_before = Pt(14 if lvl == 1 else 10); h.paragraph_format.space_after = Pt(4)
    hp = sec.header.paragraphs[0]; hp.text = header_text; hp.runs[0].font.size = Pt(9); hp.runs[0].font.color.rgb = rgb(SLATE)
    fp = sec.footer.paragraphs[0]; fp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    r = fp.add_run('Page '); r.font.size = Pt(9); r.font.color.rgb = rgb(SLATE)
    for code in ('PAGE',):
        f1 = OxmlElement('w:fldSimple'); f1.set(qn('w:instr'), code); rr = OxmlElement('w:r'); t = OxmlElement('w:t'); t.text = '1'; rr.append(t); f1.append(rr); fp._p.append(f1)
    return doc

def title_block(doc, kicker, title, subtitle):
    p = doc.add_paragraph(); r = p.add_run(kicker); r.bold = True; r.font.size = Pt(10); r.font.color.rgb = rgb(BLUE)
    p = doc.add_paragraph(); r = p.add_run(title); r.bold = True; r.font.size = Pt(22); r.font.color.rgb = rgb(NAVY); p.paragraph_format.space_after = Pt(2)
    p = doc.add_paragraph(); r = p.add_run(subtitle); r.font.size = Pt(12); r.font.color.rgb = rgb(SLATE); r.italic = True

def kv_table(doc, rows, widths=(1.7, 5.1)):
    t = doc.add_table(rows=0, cols=2); borders(t)
    for k, v in rows:
        c = t.add_row().cells
        c[0].text = ''; rr = c[0].paragraphs[0].add_run(k); rr.bold = True; rr.font.color.rgb = rgb(NAVY); shade(c[0], TINT)
        c[1].text = v
    for row in t.rows:
        row.cells[0].width, row.cells[1].width = Inches(widths[0]), Inches(widths[1])
    doc.add_paragraph()
    return t

def grid(doc, header, rows, widths, head_fill=NAVY, zebra=True, font_size=10):
    t = doc.add_table(rows=1, cols=len(header)); borders(t); t.alignment = WD_TABLE_ALIGNMENT.CENTER
    for i, h in enumerate(header):
        c = t.rows[0].cells[i]; c.text = ''; r = c.paragraphs[0].add_run(h); r.bold = True; r.font.size = Pt(font_size); r.font.color.rgb = rgb('FFFFFF'); shade(c, head_fill)
    for ri, row in enumerate(rows):
        cells = t.add_row().cells
        for i, v in enumerate(row):
            cells[i].text = ''
            run = cells[i].paragraphs[0].add_run(str(v)); run.font.size = Pt(font_size)
            if zebra and ri % 2: shade(cells[i], 'F6F8FB')
    for row in t.rows:
        for i, w in enumerate(widths): row.cells[i].width = Inches(w)
    doc.add_paragraph()
    return t

def callout(doc, label, text, fill=TINT, color=NAVY):
    t = doc.add_table(rows=1, cols=1); c = t.rows[0].cells[0]; shade(c, fill); c.width = Inches(6.8)
    p = c.paragraphs[0]; r = p.add_run(label + '  '); r.bold = True; r.font.color.rgb = rgb(color); p.add_run(text)
    doc.add_paragraph().paragraph_format.space_after = Pt(2)

def bullets(doc, items, style='List Bullet'):
    for it in items:
        p = doc.add_paragraph(style=style)
        if isinstance(it, tuple):
            r = p.add_run(it[0]); r.bold = True; p.add_run(' ' + it[1])
        else:
            p.add_run(it)

def minutes(t):
    m = re.match(r'(\d+)', t or '')
    return int(m.group(1)) if m else 0

def slide_blocks(doc, deck):
    for s in deck['slides']:
        h = doc.add_heading(level=3)
        h.add_run(f"Slide {s['n']}  ·  {s['title']}")
        meta = doc.add_paragraph()
        r = meta.add_run(f"{s['time']}" + (f"   |   {s['cue']}" if s['cue'] else '') + (f"   |   {s['section']}" if s['section'] else ''))
        r.font.size = Pt(9.5); r.font.color.rgb = rgb(AMBER if s['cue'] else SLATE); r.bold = bool(s['cue'])
        meta.paragraph_format.keep_with_next = True; h.paragraph_format.keep_with_next = True
        callout(doc, 'SAY', s['say'])
        if s['ask']: callout(doc, 'ASK', s['ask'], fill=GREEN_T, color=GREEN)
        if s['do']: callout(doc, 'DO', s['do'], fill=AMBER_T, color=AMBER)

def run_sheet(doc, deck):
    rows, total = [], 0
    for s in deck['slides']:
        total += minutes(s['time'])
        rows.append([s['n'], s['title'], s['time'], s['cue'] or ''])
    grid(doc, ['#', 'Slide', 'Time', 'Cue'], rows, (0.4, 3.9, 1.5, 1.0))
    return total

def load(name):
    with open(os.path.join(OUT, name + '.script.json'), encoding='utf-8') as f: return json.load(f)

# ------------------------------------------------------------ Day 1 presenter script
def day1_script():
    intro, lesson = load('Day01_Program_Introduction'), load('Day01_Presentation')
    doc = new_doc('Cyber Threat Monitoring Level I  |  Day 1  |  Presenter Script (trainer use only)')
    title_block(doc, 'DAY 01  ·  PRESENTER SCRIPT', 'Program Introduction and Day 1 Lesson', 'Slide-by-slide script: what to SAY, what to ASK, what to DO')
    ti, tl = sum(minutes(s['time']) for s in intro['slides']), sum(minutes(s['time']) for s in lesson['slides'])
    kv_table(doc, [
        ('Decks', 'Day01_Program_Introduction.pptx (15 slides), then Day01_Presentation.pptx (15 slides)'),
        ('Delivery', 'Synchronous morning on Google Meet; Activities 1.1–1.4 are asynchronous in the afternoon'),
        ('Running time', f'Introduction about {ti} min (includes the 20-minute icebreaker), break, then lesson about {tl} min'),
        ('Icebreaker', 'YES: Program Introduction slide 2 "Analyst Check-in". Use Day01_Icebreaker_Kit (facilitation steps, chat template, Class Profile Board). Quick poll on Introduction slide 15.'),
        ('Demonstration', 'NO video needed for Day 1. The lesson is conceptual and Activities 1.1–1.4 are worksheets plus a readiness checklist.'),
        ('Speaker notes', 'The same SAY / ASK / DO text is in the notes pane of every slide.'),
    ])
    doc.add_heading('Suggested morning plan', level=2)
    grid(doc, ['Block', 'What', 'Minutes'], [
        ['1', 'Program Introduction deck, incl. icebreaker (slide 2) and quick poll (slide 15)', str(ti)],
        ['2', 'Break', '10–15'],
        ['3', 'Day 1 lesson deck (Orientation and Cybersecurity Foundations)', str(tl)],
        ['4', 'Form pairs (1.2) and groups (1.3) from the Class Profile Board; confirm deadline', '10'],
    ], (0.6, 5.0, 1.2))
    callout(doc, 'NOTE', 'Fill in the bracketed placeholders before presenting: trainer name and photo, training dates, daily times (Intro slide 7), submission channel, deadline and class channel (Intro slide 11).', fill=AMBER_T, color=AMBER)
    for deck, label in ((intro, 'Part 1 · Program Introduction'), (lesson, 'Part 2 · Day 1 Lesson: Orientation and Cybersecurity Foundations')):
        doc.add_page_break()
        doc.add_heading(label, level=1)
        doc.add_heading('Run sheet', level=2)
        run_sheet(doc, deck)
        doc.add_heading('Slide-by-slide script', level=2)
        slide_blocks(doc, deck)
    path = os.path.join(REPO, 'Day_01_Orientation_and_Foundations', 'Day01_Presenter_Script.docx')
    doc.save(path); print('wrote', path); return path

# ------------------------------------------------------------ Day 2 presenter script
def day2_script():
    deck = load('Day02_Presentation')
    vids = []
    for name in ('Day02_Demo1_Monitoring_Commands', 'Day02_Demo2_Web_Log_Investigation', 'Day02_Demo3_Read_Before_You_Run'):
        p = os.path.join(HERE, 'video', 'tmp', name + '.json')
        vids.append(json.load(open(p, encoding='utf-8')) if os.path.exists(p) else {'name': name, 'title': name, 'duration_sec': 0, 'beats': []})
    doc = new_doc('Cyber Threat Monitoring Level I  |  Day 2  |  Presenter Script (trainer use only)')
    title_block(doc, 'DAY 02  ·  PRESENTER SCRIPT', 'Computing and Network Foundations for Threat Monitoring', 'Slide-by-slide script with three demonstration videos')
    tl = sum(minutes(s['time']) for s in deck['slides'])
    mmss = lambda sec: f'{int(sec // 60)}:{int(sec % 60):02d}'
    kv_table(doc, [
        ('Deck', 'Day02_Presentation.pptx (15 slides)'),
        ('Running time', f'About {tl} min including the three videos; leave 10–15 min for questions and a break'),
        ('Icebreaker', 'None in the Day 2 outline. Open with a 2-minute recap question from Day 1 if you like (e.g., "Event, alert or incident?").'),
        ('Demonstrations', 'YES: three LIVE demos at slides 5, 12 and 14, performed in the CTM Virtual Lab Workspace. Follow Day02_Live_Demo_Script (PDF). The three narrated videos in the demo folder are the reviewer for trainees.'),
        ('Demo files', 'demo/demo_access.log, demo/auth_demo.log, demo/failed_login_counter.py: separate from the activity assets so the activity answers stay fresh.'),
        ('Lab environment', 'CTM Virtual Lab (web link or CTM_Virtual_Lab portable .exe): simulated Windows workstation + Ubuntu VM in the browser, no VirtualBox needed. Trainees sign in with name + seat number (01–40); each seat gets unique hosts. Missions: Practice Demo 1–3 and Activities 2.1–2.4 with worksheets. Trainees submit the exported Lab Notebook (.doc). Trainer key: lab/trainer/Virtual_Lab_Answer_Key_Days_2-4.html (do not distribute).'),
    ])
    doc.add_heading('Reviewer videos', level=2)
    slides_for = {0: '5', 1: '12', 2: '14'}
    acts = {0: 'Activity 2.1', 1: 'Activity 2.3', 2: 'Activity 2.4'}
    doc.add_paragraph('These are the reviewer videos. In class, demonstrate live with Day02_Live_Demo_Script; trainees rewatch these in the lab (Practice missions).')
    grid(doc, ['Video', 'File (demo folder)', 'Length', 'Slide', 'Prepares'], [[str(i + 1), v['name'] + '.mp4', mmss(v['duration_sec']), slides_for[i], acts[i]] for i, v in enumerate(vids)], (0.5, 3.3, 0.8, 0.6, 1.3))
    bullets(doc, ['Each MP4 has an embedded English subtitle track and a matching .srt file; captions are also burned in for Meet viewers on poor connections.',
                  'Share your screen with "Optimize for video clip" / computer audio ON in Google Meet so trainees hear the narration.',
                  'Screens are a simulated lab (Windows host WKS-TRN-07, Ubuntu VM ubuntu-lab). Demo 1 output is realistic sample output; Demos 2 and 3 show the real output of the commands run on the demo files.'])
    doc.add_page_break()
    doc.add_heading('Run sheet', level=1)
    run_sheet(doc, deck)
    doc.add_heading('Slide-by-slide script', level=1)
    slide_blocks(doc, deck)
    doc.add_page_break()
    doc.add_heading('Appendix · Demonstration scripts (live alternative)', level=1)
    doc.add_paragraph('If you prefer to demonstrate live, follow the same steps on the lab Windows workstation and Ubuntu VM. Narration below is what the video says, with timestamps; use it as your talk track.')
    for i, v in enumerate(vids):
        doc.add_heading(f"Video {i + 1} · {v['title'].split('·')[-1].strip()}  ({mmss(v['duration_sec'])})", level=2)
        cmds = [b['type'] for b in v['beats'] if b.get('type')]
        if cmds:
            doc.add_paragraph().add_run('Commands, in order:').bold = True
            for k, c in enumerate(cmds, 1):
                p = doc.add_paragraph(); p.paragraph_format.left_indent = Inches(0.25); p.paragraph_format.space_after = Pt(1)
                p.add_run(f'{k}.  ').bold = True
                r = p.add_run(c); r.font.name = 'Consolas'; r.font.size = Pt(10)
        doc.add_paragraph().add_run('Narration track:').bold = True
        grid(doc, ['Time', 'Narration'], [[mmss(b['t']), b['say']] for b in v['beats']], (0.7, 6.1), zebra=True, font_size=9.5)
    path = os.path.join(REPO, 'Day_02_Computing_and_Network_Foundations', 'Day02_Presenter_Script.docx')
    doc.save(path); print('wrote', path); return path

# ------------------------------------------------------------ Day 1 icebreaker kit
def icebreaker_kit():
    doc = new_doc('Cyber Threat Monitoring Level I  |  Day 1  |  Icebreaker Kit (trainer use)')
    title_block(doc, 'DAY 01  ·  ICEBREAKER KIT', 'Analyst Check-in', 'Program Introduction, slide 2: "Meet Your Trainer and Classmates"')
    kv_table(doc, [
        ('When', 'Program Introduction, slide 2, right after the welcome (first 5 minutes of Day 1)'),
        ('Time', '20 minutes for about 20 trainees (roughly 45 seconds each). For 30+ trainees use chat-only mode.'),
        ('Mode', 'Google Meet chat (everyone at once) + unmute in turns (one sentence each)'),
        ('Prompt', 'Name · Location (city or province) · Why cybersecurity? · One tech skill you have'),
        ('Competency link', 'Basic competency: workplace communication (giving short, structured information). Sets up pairs for Activity 1.2 and groups for Activity 1.3.'),
        ('Materials', 'Slide 2 · chat template (section 4) · Class Profile Board (section 7) · timer · Meet participant list'),
    ])
    doc.add_heading('1. Why this icebreaker', level=2)
    bullets(doc, [('Everyone speaks once, early.', 'A trainee who has unmuted once in the first half hour participates far more for the rest of the program.'),
                  ('You learn your class.', 'Locations, motivations and existing skills tell you how to pair people and how fast to run the Day 2 command lab.'),
                  ('It is already SOC practice.', 'A check-in in a fixed four-field format is exactly how analysts report at shift start: short, structured, complete.')])
    doc.add_heading('2. Before the session (5 minutes)', level=2)
    bullets(doc, ['Copy the participant names into the Class Profile Board in the order Meet lists them.',
                  'Prepare your own one-line answer (you go first, as the model).',
                  'Choose the mode: chat + unmute for up to about 25 trainees; chat only for larger classes or weak connections.',
                  'Have the chat template (section 4) ready to paste.'], style='List Number')
    doc.add_heading('3. Run it, step by step', level=2)
    steps = [
        ('Step 1 · Model it (1 min)', 'SAY: "Before anything technical, let\'s meet. I\'ll go first so you can copy my format." Then post your own line, e.g., "[Your name] | [City, Province] | I spent [n] years in IT support and saw what one phishing email can do | fixing networks." Keep it under 30 seconds.'),
        ('Step 2 · Explain the four fields (1 min)', 'Paste the chat template. SAY: "One line, four parts, separated by a straight line. Location is city or province only, never your home address. For the tech skill, anything counts: fixing phones, Excel, building PCs, editing videos."'),
        ('Step 3 · Chat wave (3 min)', 'SAY: "Everyone, type your line now. Don\'t wait for others." Read a few lines aloud as they arrive and record every line on the Class Profile Board.'),
        ('Step 4 · Unmute in turns (10–12 min)', 'Call names in participant-list order. SAY: "[Name], one sentence on your why, please." Respond with one short acknowledgement that links to the program, e.g., "Help desk experience: that\'s one of our three job roles." Do not comment at length; keep the pace.'),
        ('Step 5 · Find a match and bridge (2 min)', 'ASK: "Look at the chat. Find one classmate who shares a tech skill with you, or lives in your province, and type their name." Then SAY: "Notice what you just did: a short report in a fixed format. That\'s exactly how analysts hand over a shift. You\'ll do it a lot in the next 15 days."'),
    ]
    for head, body in steps:
        doc.add_heading(head, level=3); doc.add_paragraph(body)
    doc.add_heading('4. Chat template (copy and paste into Google Meet)', level=2)
    t = doc.add_table(rows=1, cols=1); c = t.rows[0].cells[0]; shade(c, '0E1A2E')
    lines = ['ANALYST CHECK-IN: type ONE line', 'Name | Location (city/province) | Why cybersecurity? | One tech skill', 'Example: Ana Reyes | Laoag, Ilocos Norte | protect our family store online | builds PCs']
    for i, ln in enumerate(lines):
        p = c.paragraphs[0] if i == 0 else c.add_paragraph()
        r = p.add_run(ln); r.font.name = 'Consolas'; r.font.size = Pt(10.5); r.font.color.rgb = rgb('F2C14E' if i == 0 else 'D6E2F0'); r.bold = i == 0
    doc.add_paragraph()
    doc.add_heading('5. Facilitation tips', level=2)
    grid(doc, ['Situation', 'What to do'], [
        ['Camera off or weak internet', 'Chat-only answer is fully acceptable. Read it aloud for them.'],
        ['Shy trainee does not want to unmute', 'Thank them and read their chat line yourself. Never force unmuting on Day 1.'],
        ['"I have no tech skill"', 'Prompt: "Do you use a smartphone, GCash or Facebook? Then you install apps and manage settings. That counts."'],
        ['Long talker', 'Smile and timebox: "Great story. Let\'s hear the rest at the break."'],
        ['Late joiner', 'Re-post the template in chat and add their line when they arrive; call them at the end.'],
        ['Very large class (30+)', 'Chat wave only (Step 3), then call 5–6 volunteers for Step 4.'],
        ['Same first names', 'Ask them to add a last name or initial in their Meet display name.'],
    ], (2.3, 4.5))
    doc.add_heading('6. Privacy reminders (Data Privacy Act, RA 10173)', level=2)
    bullets(doc, ['Ask for city or province only. Never ask for home address, age, employer, or ID numbers.',
                  'Do not screenshot or forward the chat outside the class.',
                  'The Class Profile Board is the trainer\'s record. Keep it private; dispose of it according to your institution\'s records policy.'])
    doc.add_page_break()
    doc.add_heading('7. Class Profile Board', level=2)
    doc.add_paragraph('Fill in live during Steps 3–4. Add the Skill score from the quick poll on Program Introduction slide 15 ("How confident are you with computers?" 1–5).')
    p = doc.add_paragraph(); r = p.add_run('Why codes:  '); r.bold = True
    p.add_run('C = career change or job   ·   I = interest in tech or hacking   ·   P = protect family or business   ·   S = stable, in-demand work   ·   O = other')
    grid(doc, ['#', 'Name', 'Location', 'Why', 'Tech skill', 'Skill 1–5', 'Pair 1.2', 'Group 1.3'], [[str(i), '', '', '', '', '', '', ''] for i in range(1, 26)], (0.35, 1.5, 1.2, 0.45, 1.3, 0.6, 0.6, 0.7), zebra=True, font_size=9.5)
    doc.add_heading('Tally', level=3)
    grid(doc, ['Why code', 'C', 'I', 'P', 'S', 'O'], [['Count', '', '', '', '', '']], (1.3, 1.1, 1.1, 1.1, 1.1, 1.1))
    grid(doc, ['Skill score', '1', '2', '3', '4', '5'], [['Count', '', '', '', '', '']], (1.3, 1.1, 1.1, 1.1, 1.1, 1.1))
    doc.add_heading('8. Using the results today', level=2)
    bullets(doc, [('Activity 1.2 pairs:', 'pair a 1–2 skill score with a 4–5 so each pair has a "driver" and a "navigator".'),
                  ('Activity 1.3 groups (4–5 members):', 'mix locations, why-codes and skill scores; avoid putting all the 4–5s together.'),
                  ('Pacing Day 2:', 'if most scores are 1–2, plan to pause Demo Video 1 after each command and let trainees repeat it.'),
                  ('Motivation hooks:', 'use the "why" answers later. Example: a P (protect family business) trainee is a great voice for Day 1 slide 3 on phishing.')])
    doc.add_heading('9. Optional extension (10 minutes): "The Incident You Already Survived"', level=2)
    doc.add_paragraph('Adapted from your earlier Day 1 tally sheet. Use it if time allows, as a bridge into the lesson slide "Event → Alert → Incident".')
    callout(doc, 'ASK', '"Tell us about one time something went wrong with your phone, account or computer: a scam SMS, a hacked Facebook, a virus. How did you find out?"', fill=GREEN_T, color=GREEN)
    doc.add_paragraph('Code each answer as you listen:')
    grid(doc, ['Code', 'Means', 'Sounds like'], [
        ['S', 'A system told them', '"I got an SMS from the bank." "My antivirus popped up."'],
        ['M', 'They noticed it themselves', '"My phone got really slow." "Money was missing."'],
        ['P', 'Another person told them', '"A friend asked why I was sending links."'],
        ['Late?', 'Found out after the damage', 'Money already gone, account already lost'],
    ], (0.7, 2.1, 4.0))
    grid(doc, ['Incident type', 'Tally', 'S', 'M', 'P', 'Late'], [['Phishing SMS or email', '', '', '', '', ''], ['Account takeover (FB, email, e-wallet)', '', '', '', '', ''], ['Malware or virus', '', '', '', '', ''], ['Other', '', '', '', '', '']], (2.6, 1.2, 0.75, 0.75, 0.75, 0.75))
    callout(doc, 'SAY', '"Look at the tally. Almost all of you found out by yourselves or from another person, and often too late. Very few were warned by a system. A SOC exists so that organizations find out early, from systems that are watched by people like you."')
    path = os.path.join(REPO, 'Day_01_Orientation_and_Foundations', 'Day01_Icebreaker_Kit.docx')
    doc.save(path); print('wrote', path); return path

# ------------------------------------------------------------ Day 2 live demo script (trainer performs the demos live)
SPOKEN_FIX = [
    ('failed underscore login counter dot py', 'failed_login_counter.py'), ('log underscore counter dot py', 'log_counter.py'),
    ('web underscore access dot log', 'web_access.log'), ('W K S dash T R N dash zero seven', 'WKS-TRN-07'), ('E N P zero S three', 'enp0s3'),
    ('uname dash A', 'uname -a'), ('slash S V C', '/svc'), (' sys dot argv one', ' sys.argv[1]'), ('uniq dash C', 'uniq -c'), ('sort dash R N', 'sort -rn'),
    ('os dot system', 'os.system'), ('`', ''),
    ('Watch the commands, and watch the analyst notes on the right, because', 'Watch the commands and what I note down, because'),
    ('as this video', 'as this demo'), ('Repeat Video', 'Repeat the demo'),
]
def live_text(t):
    for a, b in SPOKEN_FIX: t = t.replace(a, b)
    return t

def strip_markup(t):
    return re.sub(r'\{\{\w+:(.*?)\}\}', r'\1', t or '')

DAY_FOLDER = {2: 'Day_02_Computing_and_Network_Foundations', 3: 'Day_03_Threat_Landscape_and_Attack_Frameworks', 4: 'Day_04_Security_Solutions_and_Log_Management', 5: 'Day_05_Checking_for_Alerts', 6: 'Day_06_Alert_Triage_and_Ticketing', 7: 'Day_07_Security_Solution_Status_Check', 8: 'Day_08_Manual_Checking_and_Verification', 9: 'Day_09_Case_Follow_up_and_Escalation'}

def live_demo_script(day=2):
    sys.path.insert(0, os.path.join(HERE, 'video'))
    if day == 2:
        import demos  # noqa: E402
        demos.BEATS_ONLY = True
        deck = load('Day02_Presentation')
        ask_for = {s['n']: s['ask'] for s in deck['slides']}
        plan = [
            (demos.demo1, 'Demo 1 · Monitoring Commands on Windows and Linux', 'Deck slide 5 (LIVE DEMO badge)', 'Day02_Demo1_Monitoring_Commands.mp4', 'Activity 2.1', '12–15 min', ask_for.get(5)),
            (demos.demo2, 'Demo 2 · Web Access Log Investigation', 'Deck slide 12 (LIVE DEMO badge)', 'Day02_Demo2_Web_Log_Investigation.mp4', 'Activity 2.3', '10–12 min', ask_for.get(12)),
            (demos.demo3, 'Demo 3 · Read Before You Run', 'Deck slide 14 (LIVE DEMO badge)', 'Day02_Demo3_Read_Before_You_Run.mp4', 'Activity 2.4', '8–10 min', ask_for.get(14)),
        ]
    elif day == 9:
        import demos_d9 as d9  # noqa: E402
        d9.BEATS_ONLY = True
        plan = [
            (d9.d9_demo1, 'Demo 1 · Verify Results with the Stakeholder', 'Morning session, before Activity 9.1', 'Day09_Demo1_Verify_with_Stakeholder.mp4', 'Activity 9.1', '8–10 min', 'The console said DC-2 was blocked. Why did we re-open it?'),
            (d9.d9_demo2, 'Demo 2 · Find the Failed Actions', 'Morning session, before Activity 9.2', 'Day09_Demo2_Find_Failed_Actions.mp4', 'Activity 9.2', '8–10 min', 'Which of these is NOT a failed action: 1002, 1117, 2001?'),
            (d9.d9_demo3, 'Demo 3 · Escalate to the Appropriate Authority', 'Morning session, before Activities 9.3 and 9.4', 'Day09_Demo3_Escalate.mp4', 'Activities 9.3 and 9.4', '10–12 min', 'MKT-PC-04 had an engine error. Why does it go to the Information Security Manager and not to the vendor?'),
        ]
    elif day == 8:
        import demos_d8 as d8  # noqa: E402
        d8.BEATS_ONLY = True
        plan = [
            (d8.d8_demo1, 'Demo 1 · Verify the Detection', 'Morning session, before Activity 8.1', 'Day08_Demo1_Verify_the_Detection.mp4', 'Activity 8.1', '10–12 min', 'DV-3\'s console hash is in the threat list. Why is the verdict still "hash mismatch"?'),
            (d8.d8_demo2, 'Demo 2 · Check the Action', 'Morning session, before Activity 8.2', 'Day08_Demo2_Check_the_Action.mp4', 'Activity 8.2', '8–10 min', 'MKT-PC-04 has event 1117. What else must be true before we call the action verified?'),
            (d8.d8_demo3, 'Demo 3 · Update, Then Scan the Infected System', 'Morning session, before Activities 8.3 and 8.4', 'Day08_Demo3_Update_and_Scan.mp4', 'Activities 8.3 and 8.4', '12–15 min', 'The quick scan said "No threats found". Give two reasons it missed the trojan.'),
        ]
    elif day == 7:
        import demos_d7 as d7  # noqa: E402
        d7.BEATS_ONLY = True
        plan = [
            (d7.d7_demo1, 'Demo 1 · Is It Installed?', 'Morning session, before Activity 7.1', 'Day07_Demo1_Is_It_Installed.mp4', 'Activity 7.1', '10–12 min', 'Why is a computer that was never enrolled more dangerous than one with a stopped agent?'),
            (d7.d7_demo2, 'Demo 2 · Is It Operational?', 'Morning session, before Activity 7.2', 'Day07_Demo2_Is_It_Operational.mp4', 'Activity 7.2', '8–10 min', 'DH-2 is Running with real-time On. Which check fails, and what can it no longer catch?'),
            (d7.d7_demo3, 'Demo 3 · Can It Clean or Delete the Issue?', 'Morning session, before Activities 7.3 and 7.4', 'Day07_Demo3_Can_It_Clean.mp4', 'Activities 7.3 and 7.4', '10–12 min', 'Name the three reasons a solution may detect a threat but be unable to clean it.'),
        ]
    elif day == 6:
        import demos_d6 as d6  # noqa: E402
        d6.BEATS_ONLY = True
        plan = [
            (d6.d6_demo1, 'Demo 1 · Assess Alerts Against Pre-identified Criteria', 'Morning session, before Activity 6.1', 'Day06_Demo1_Assess_Alerts.mp4', 'Activity 6.1', '12–15 min', 'D5-03 hit a Tier 1 firewall. Why is it only P3, while D5-04 is P1?'),
            (d6.d6_demo2, 'Demo 2 · True Positive, False Positive or Routine?', 'Morning session, before Activity 6.2', 'Day06_Demo2_True_or_False_Positive.mp4', 'Activity 6.2', '10–12 min', 'If CHG-3101 had been for LAB-PC-16 instead of LAB-PC-15, would DB-1 still be routine? Why?'),
            (d6.d6_demo3, 'Demo 3 · Issue the Ticket', 'Morning session, before Activities 6.3 and 6.4', 'Day06_Demo3_Write_the_Ticket.mp4', 'Activities 6.3 and 6.4', '10–12 min', 'Why is D5-06 not linked to the LIB-PC-02 ticket, even though it is about the same PC?'),
        ]
    elif day == 5:
        import demos_d5 as d5  # noqa: E402
        d5.BEATS_ONLY = True
        plan = [
            (d5.d5_demo1, 'Demo 1 · Receive Detection Alerts as per SOP', 'Morning session, before Activity 5.1', 'Day05_Demo1_Receive_Alerts_per_SOP.mp4', 'Activity 5.1', '12–15 min', 'D5-04 has 3 minutes left and D5-05 has 22. Why do we still escalate D5-05 first?'),
            (d5.d5_demo2, 'Demo 2 · Receive an Incident Report', 'Morning session, before Activity 5.2', 'Day05_Demo2_Incident_Report_Intake.mp4', 'Activity 5.2', '10–12 min', 'The SMS sender really is Ma\'am Tess. Was it still right not to send the OTP? Why?'),
            (d5.d5_demo3, 'Demo 3 · Red Flags: Ransomware or PE Infection?', 'Morning session, before Activities 5.3 and 5.4', 'Day05_Demo3_Red_Flags_Ransomware_PE.mp4', 'Activities 5.3 and 5.4', '12–15 min', 'REG-PC-01 also modified three system files. What two facts prove it is not a red flag?'),
        ]
    else:
        import demos_d34 as dd  # noqa: E402
        dd.BEATS_ONLY = True
        plan = {
            3: [(dd.d3_demo1, 'Demo 1 · From Behavior to Malware Type', 'Morning session, before Activity 3.1', 'Day03_Demo1_Malware_Behavior.mp4', 'Activity 3.1', '10–12 min', 'Card B also contacts a server on port 6667. Why is its tactic Impact and not Command and Control?'),
                (dd.d3_demo2, 'Demo 2 · Mapping an Incident to the Kill Chain', 'Morning session, before Activity 3.2', 'Day03_Demo2_Kill_Chain_Mapping.mp4', 'Activity 3.2', '10–12 min', 'Which tool gave the earliest alert a Level 1 monitor could act on, and at what time?'),
                (dd.d3_demo3, 'Demo 3 · IOC or IOA, and Finding ATT&CK IDs', 'Morning session, before Activities 3.3 and 3.4', 'Day03_Demo3_IOC_IOA_and_ATTACK.mp4', 'Activities 3.3 and 3.4', '10–12 min', 'An attacker moves to a new server with a new IP. Which of our six indicators still catches them?')],
            4: [(dd.d4_demo1, 'Demo 1 · Identify the Alert Source and Normalize Severity', 'Morning session, before Activity 4.2', 'Day04_Demo1_Alert_Sources.mp4', 'Activity 4.2', '12–15 min', 'The vendor said Severe for D-01. Why did we normalize it to Low?'),
                (dd.d4_demo2, 'Demo 2 · Log Hunt: Password Spray', 'Morning session, before Activity 4.3', 'Day04_Demo2_Log_Hunt_Password_Spray.mp4', 'Activity 4.3', '12–15 min', 'How does the count of failures per account tell a password spray apart from a brute force?'),
                (dd.d4_demo3, 'Demo 3 · Explore a Security Console with PowerShell', 'Morning session, before Activity 4.4', 'Day04_Demo3_Security_Console_PowerShell.mp4', 'Activity 4.4', '10–12 min', 'Get-Service shows the Wazuh agent Stopped. What does that mean for the SOC?')],
        }[day]
    TAB = {'powershell': 'PowerShell · WKS-TRN-07 (demo)', 'ubuntu': 'Ubuntu · ubuntu-lab (demo)', 'editor': 'Ubuntu · ubuntu-lab (demo)'}
    all_beats = [fn() for fn, *_ in plan]
    lab_ready = day != 2  # Day 3/4 demos already carry the lab's own output
    def live_cmd(b):
        if b.type: return b.type
        if b.editor is not None and 'failed_login_counter' in (b.title or ''): return 'cat -n failed_login_counter.py'
        return None
    # Replay every command in the lab engine so "You should see" matches the trainer's screen exactly
    cmds = []
    for beats in ([] if lab_ready else all_beats):
        win, seq = None, []
        for b in beats:
            if b.window: win = b.window
            c = live_cmd(b)
            if c: seq.append({'host': 'win' if win == 'powershell' else 'linux', 'cmd': c})
        cmds.append(seq)
    import subprocess
    tin, tout = os.path.join(OUT, 'live_cmds.json'), os.path.join(OUT, 'live_outs.json')
    with open(tin, 'w', encoding='utf-8') as f: json.dump({'demos': cmds}, f)
    if not lab_ready: subprocess.run(['node', os.path.join(REPO, 'lab', 'tools', 'live-outputs.mjs'), tin, tout], check=True, cwd=os.path.join(REPO, 'lab'))
    if lab_ready:
        outs = [[b.out for b in beats if live_cmd(b)] for beats in all_beats]
    else:
        with open(tout, encoding='utf-8') as f: outs = json.load(f)
    doc = new_doc(f'Cyber Threat Monitoring Level I  |  Day {day}  |  Live Demonstration Script (trainer use)')
    title_block(doc, f'DAY {day:02d}  ·  LIVE DEMONSTRATION SCRIPT', 'Three Live Demos in the CTM Virtual Lab', 'What to do, what to say and what to point at, step by step')
    kv_table(doc, [
        ('Where', 'CTM Virtual Lab → day selector at the top → "Workspace · free practice (not graded)". Share your screen in Google Meet.'),
        ('Why the Workspace', 'It has the same demo hosts as the videos (WKS-TRN-07 and ubuntu-lab), so your screen matches this script exactly. It is not linked to any activity: nothing you type there affects your own or anyone\'s progress.'),
        ('Videos', 'The three demo videos are now the reviewer: trainees can rewatch them in the lab (Practice missions → "Watch the video"). You do not need to play them in class.'),
        ('Typing tip', 'Every command in this script is in the Workspace cheat sheet (left panel). Press "Type it" to fill the command, then press Enter yourself so trainees see it run.'),
        ('Recovery', '↑ recalls the last command · Ctrl+L clears the screen · "Reset workspace" gives fresh hosts · typos are fine: read the error out loud, it is a teaching moment.'),
    ])
    doc.add_heading('Before class (5 minutes)', level=2)
    bullets(doc, ['Open the CTM Virtual Lab, sign in, choose Workspace in the day selector.', 'Click each of the two demo tabs once so both terminals are ready.',
                  'Zoom the browser to 125% (Ctrl +) so the terminal text is readable over Meet.', 'Keep this script open on a second screen or printed.'], style='List Number')
    for di, (fn, title, when, video, act, mins, ask) in enumerate(plan):
        beats = all_beats[di]; out_iter = iter(outs[di])
        doc.add_page_break()
        doc.add_heading(title, level=1)
        kv_table(doc, [('When', when), ('Time', mins), ('Prepares', act), ('Reviewer video', video)])
        win = None; step = 0
        for b in beats:
            say = live_text(b.say)
            if b.card:
                label = 'OPEN' if step == 0 else 'CLOSE'
                h = doc.add_heading(level=3); h.add_run(f"{label}  ·  {b.card['title'].replace(chr(10), ' ')}")
                callout(doc, 'DO', 'Stay on the slide (or show the lab), face the camera.' if label == 'OPEN' else 'Switch back to the slides / lab overview.', fill=AMBER_T, color=AMBER)
                callout(doc, 'SAY', say)
                step += 1
                continue
            step += 1
            if b.window: win = b.window
            h = doc.add_heading(level=3); h.add_run(f'Step {step - 1}' + (f'  ·  {TAB[win]}' if win else ''))
            lab_out = next(out_iter) if live_cmd(b) else None
            if b.type:
                do = f'Type:  {b.type}   then press Enter.'
            elif b.editor is not None and 'failed_login_counter' in (b.title or ''):
                do = 'Type:  cat -n failed_login_counter.py   then press Enter. Read the script, do not run it.'
            elif b.editor is not None:
                do = 'Show this on screen (scratch pad, slide, or read it out):'
            else:
                do = 'Stay on the same output. Point at what is listed under POINT OUT.'
            callout(doc, 'DO', do, fill=AMBER_T, color=AMBER)
            callout(doc, 'SAY', say)
            if b.note: callout(doc, 'POINT OUT', live_text(b.note), fill=GREEN_T, color=GREEN)
            shown = lab_out if lab_out is not None else strip_markup(b.editor) if b.editor is not None else ''
            if shown:
                lines = shown.strip('\n').split('\n')
                snippet = '\n'.join(lines[:9]) + ('\n…' if len(lines) > 9 else '')
                t = doc.add_table(rows=1, cols=1); c = t.rows[0].cells[0]; shade(c, '0E1A2E')
                p = c.paragraphs[0]; r = p.add_run('You should see:'); r.font.size = Pt(8.5); r.font.color.rgb = rgb('A9C6E8'); r.bold = True
                for ln in snippet.split('\n'):
                    pp = c.add_paragraph(); pp.paragraph_format.space_after = Pt(0)
                    rr = pp.add_run(ln if ln else ' '); rr.font.name = 'Consolas'; rr.font.size = Pt(8); rr.font.color.rgb = rgb('D6E2F0')
                doc.add_paragraph().paragraph_format.space_after = Pt(2)
        if ask:
            doc.add_heading('Check for understanding', level=3)
            callout(doc, 'ASK', ask, fill=GREEN_T, color=GREEN)
    path = os.path.join(REPO, DAY_FOLDER[day], f'Day{day:02d}_Live_Demo_Script.docx')
    doc.save(path); print('wrote', path); return path

if __name__ == '__main__':
    which = sys.argv[1:] or ['day1', 'day2', 'ice', 'live']
    if 'day1' in which: day1_script()
    if 'ice' in which: icebreaker_kit()
    if 'day2' in which: day2_script()
    if 'live' in which: live_demo_script(2)
    if 'live3' in which: live_demo_script(3)
    if 'live4' in which: live_demo_script(4)
    if 'live5' in which: live_demo_script(5)
    if 'live6' in which: live_demo_script(6)
    if 'live7' in which: live_demo_script(7)
    if 'live8' in which: live_demo_script(8)
    if 'live9' in which: live_demo_script(9)
