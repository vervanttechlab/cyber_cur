// Day 1 — Lesson deck: Orientation and Cybersecurity Foundations (source: Day01_Presentation_Prompt.txt)
const { Deck, MONO, W, M, asset } = require('./lib');

async function build(outDir) {
  const d = new Deck({ day: 1, fileName: 'Day01_Presentation', title: 'Cyber Threat Monitoring Level I — Day 1 Orientation', subject: 'Day 1 lesson — qualification, SOC role, CIA triad, security vocabulary, legal duties and OSH' });
  const C = d.C, S = d.S;
  const ACT = await d.cue('activity', 'ACTIVITIES 1.1–1.4');

  // 1 — Title
  {
    const s = d.add({ layout: 'DARK', section: 'Orientation', title: 'Day 1 Orientation', time: '2 min',
      say: "Welcome back from the break. Now the real lesson starts: Day 1, Orientation and Cybersecurity Foundations. In the introduction you learned how our program runs. In this session you will learn what the job actually is: the qualification you are working toward, the people in a Security Operations Center and where you fit, and the basic ideas every analyst uses all day, like the CIA triad and the difference between an alert and an incident. We will also cover the laws that protect you and the people whose data you will see. Remember our three words: Watch. Verify. Report.",
      do: 'Fill in your name and the date. If you are running this straight after the Program Introduction, skip any repeated content on slides 7 and 8 quickly.' });
    await d.titleDecor(s, { kicker: 'CYBER THREAT MONITORING LEVEL I  ·  DAY 1 OF 15', sub: 'Program orientation and cybersecurity foundations', photo: 'photo_city_locks.png' });
  }

  // 2 — Learning objectives (7 tiles)
  {
    const s = d.add({ section: 'Orientation', tag: 'Objectives', title: 'Learning Objectives', time: '3 min',
      say: "Here is what you will be able to do by the end of today, including this afternoon's activities. There are seven. Do not try to memorize them; just notice the flow. First, how our training is delivered, which you already heard. Then the qualification and its two core units. Then the SOC and the job of a Level I analyst. Then three foundation ideas: the CIA triad; the words asset, vulnerability, threat, risk and incident; and your legal and ethical duties under our two cyber laws. Finally, how to work safely at a computer all day. Every activity this afternoon maps to one of these.",
      ask: "Which of these seven do you already know something about? Type the number in the chat." });
    const objs = [
      ['FaCalendarDays', 'Describe our blended delivery: live mornings, self-paced afternoons'],
      ['FaSitemap', 'Explain the qualification and its two core units'],
      ['FaHeadset', 'Describe the L1 analyst role and tasks in a SOC'],
      ['FaShieldHalved', 'Explain the CIA triad with workplace examples'],
      ['FaTriangleExclamation', 'Differentiate threat, vulnerability, risk, asset and incident'],
      ['FaScaleBalanced', 'Identify your duties under RA 10175 and RA 10173'],
      ['FaHeartPulse', 'Apply OSH practices for computer-based work'],
    ];
    const cols = 4, gap = 0.3, tw = (W - 2 * M - gap * (cols - 1)) / cols, th = 2.3;
    for (let i = 0; i < 8; i++) {
      const x = M + (i % cols) * (tw + gap), y = 1.8 + Math.floor(i / cols) * (th + gap);
      if (i === 7) {
        d.card(s, x, y, tw, th, { fill: C.text2, flat: true });
        d.text(s, [{ text: 'Watch.', options: { breakLine: true } }, { text: 'Verify.', options: { breakLine: true } }, { text: 'Report.', options: { color: C.accent6 } }], { x: x + 0.35, y: y + 0.2, w: tw - 0.6, h: th - 0.4, fontSize: 26, color: C.background1, fontFace: '+mj-lt', valign: 'middle' });
        continue;
      }
      d.card(s, x, y, tw, th, { fill: C.background2, flat: true });
      d.text(s, String(i + 1).padStart(2, '0'), { x: x + 0.3, y: y + 0.25, w: 1, h: 0.45, fontFace: MONO, fontSize: 18, bold: true, color: C.accent1 });
      await d.iconAt(s, objs[i][0], x + tw - 0.75, y + 0.25, 0.45, '1F3864');
      d.text(s, objs[i][1], { x: x + 0.3, y: y + 0.85, w: tw - 0.6, h: th - 1.05, fontSize: 17, color: C.text2 });
    }
  }

  // 3 — Why cybersecurity matters in the Philippines
  {
    const s = d.add({ section: 'Why It Matters', tag: 'Context', title: 'Why Cybersecurity Matters in the Philippines', time: '8 min',
      say: "Think about how much of your life moved online in just a few years. We pay bills with e-wallets, our banks are on our phones, BPOs handle customer data from all over the world, and LGUs and government agencies now offer services online. Every one of those is a target. The attacks you will hear about most are phishing, the fake SMS or email that steals your login; ransomware, which locks an organization's files and demands payment; and data leaks, where personal records end up exposed. Because of all this, organizations here need people who can watch their systems and react fast. That is the SOC analyst, and that is the job you are training for.",
      ask: "Has anyone here, or someone in your family, received a suspicious 'your account will be locked' SMS? What did it ask you to do?" });
    s.addImage({ path: asset('photo_phished_user.png'), x: 0, y: 1.65, w: 4.3, h: 5.85, sizing: { type: 'cover', w: 4.3, h: 5.85 }, objectName: 'photo-phished' });
    const x = 4.85, w = W - M - x;
    d.text(s, 'WE MOVED ONLINE', { x, y: 1.85, w, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent1, charSpacing: 1 });
    const chips = [['FaBuildingColumns', 'Digital banking'], ['FaMobileScreenButton', 'E-wallets'], ['FaHeadset', 'BPO services'], ['FaLandmark', 'e-Government']];
    for (let i = 0; i < 4; i++) {
      const cx = x + (i % 2) * (w / 2), cy = 2.25 + Math.floor(i / 2) * 0.72;
      s.addShape(S.ROUNDED_RECTANGLE, { x: cx, y: cy, w: w / 2 - 0.2, h: 0.58, rectRadius: 0.29, fill: { color: C.background2 }, line: { type: 'none' }, objectName: 'driver-chip' });
      await d.iconAt(s, chips[i][0], cx + 0.22, cy + 0.14, 0.3, '2E75B6');
      d.text(s, chips[i][1], { x: cx + 0.65, y: cy, w: w / 2 - 0.95, h: 0.58, fontSize: 18, bold: true, color: C.text2, valign: 'middle' });
    }
    d.text(s, 'SO THE ATTACKS FOLLOWED', { x, y: 3.85, w, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent4, charSpacing: 1 });
    const atk = [['FaFishFins', 'Phishing', 'Fake SMS and emails that steal logins'], ['FaLock', 'Ransomware', 'Files locked until a ransom is paid'], ['FaUserSecret', 'Data leaks', 'Personal records exposed or sold']];
    const aw = (w - 0.4) / 3;
    for (let i = 0; i < 3; i++) {
      const ax = x + i * (aw + 0.2);
      await d.iconCircle(s, atk[i][0], ax, 4.25, 0.65, C.accent4);
      d.text(s, [{ text: atk[i][1], options: { bold: true, fontSize: 18, color: C.text2, breakLine: true } }, { text: atk[i][2], options: { fontSize: 14, color: C.accent5 } }], { x: ax, y: 5.0, w: aw, h: 0.95 });
    }
    s.addShape(S.ROUNDED_RECTANGLE, { x, y: 6.05, w, h: 0.65, rectRadius: 0.1, fill: { color: C.text2 }, line: { type: 'none' }, objectName: 'demand-callout' });
    await d.iconAt(s, 'FaArrowTrendUp', x + 0.25, 6.2, 0.35, 'A9C6E8');
    d.text(s, [{ text: 'Result: ', options: { bold: true, color: C.accent6 } }, { text: 'growing demand for SOC analysts who watch, verify and report', options: { color: C.background1 } }], { x: x + 0.8, y: 6.05, w: w - 1.0, h: 0.65, fontSize: 17, valign: 'middle' });
  }

  // 4 — The qualification at a glance
  {
    const s = d.add({ section: 'The Qualification', tag: 'Qualification', title: 'The Qualification at a Glance', time: '6 min',
      say: "A TESDA qualification is built in three layers, like a building. The foundation is the Basic competencies: workplace communication, teamwork, problem solving, OSH and others. These are skills every worker needs, and you will practice them inside our activities, for example when you present your group output. The middle layer is the Common competencies for the ICT sector: applying quality standards and performing computer operations. The top layer is what makes you a cyber threat monitor: the two Core units. CS-ICT251101, Monitor and Report Cyber Threats, and CS-ICT251102, Conduct Vulnerability Scanning. Most of our 15 days are spent on those two core units.",
      ask: "Which layer does 'presenting your group's output to the class' belong to?" });
    const lx = M, lw = 7.4;
    const layers = [
      ['CORE', 'The job itself', [['CS-ICT251101', 'Monitor and report cyber threats'], ['CS-ICT251102', 'Conduct vulnerability scanning of assets']], C.text2, 5.8],
      ['COMMON', 'ICT sector skills', [['ICT315202', 'Apply quality standards'], ['ICT311203', 'Perform computer operations']], C.accent1, 6.6],
      ['BASIC', 'Every worker needs these', [['400311101–109', 'Communication, teamwork, problem solving, OSH and more']], C.accent5, 7.4],
    ];
    for (let i = 0; i < 3; i++) {
      const [lab, desc, units, col, w] = layers[i];
      const x = lx + (lw - w) / 2, y = 1.85 + i * 1.62, h = 1.45;
      s.addShape(S.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: col }, line: { type: 'none' }, objectName: 'layer-' + lab });
      d.text(s, lab, { x: x + 0.25, y: y + 0.15, w: 1.6, h: 0.35, fontFace: MONO, fontSize: 14, bold: true, color: C.background1, charSpacing: 1 });
      d.text(s, desc, { x: x + 0.25, y: y + 0.5, w: 1.6, h: 0.8, fontSize: 13, color: 'E3ECF7', italic: true });
      const runs = [];
      units.forEach((u, k) => {
        runs.push({ text: u[0] + '  ', options: { fontFace: MONO, bold: true, fontSize: 13, color: C.accent6 } });
        runs.push({ text: u[1], options: { fontSize: 15, color: C.background1, breakLine: k < units.length - 1, paraSpaceAfter: 4 } });
      });
      d.text(s, runs, { x: x + 1.95, y: y + 0.1, w: w - 2.15, h: h - 0.2, valign: 'middle' });
    }
    const rx = 8.45, rw = W - M - rx;
    d.card(s, rx, 1.85, rw, 4.8, { fill: C.background2, flat: true });
    await d.iconCircle(s, 'FaAward', rx + 0.35, 2.15, 0.8, C.accent2);
    d.text(s, 'Cyber Threat Monitoring Level I', { x: rx + 0.35, y: 3.1, w: rw - 0.7, h: 0.8, fontSize: 21, color: C.text2, fontFace: '+mj-lt' });
    d.bullets(s, ['TESDA, ICT sector', '9 Basic, 2 Common, 2 Core units', 'Most of our 15 days: the 2 Core units'], { x: rx + 0.35, y: 4.05, w: rw - 0.6, h: 2.4, fontSize: 17, gap: 10 });
  }

  // 5 — Core Unit 1
  {
    const s = d.add({ section: 'The Qualification', tag: 'Core unit 1', title: 'Core Unit 1: Monitor and Report Cyber Threats', time: '10 min',
      say: "This is CS-ICT251101, the unit you will live in from Day 5 to Day 10. It has five elements, and together they describe one complete loop of an analyst's work. First, check for alerts: see what the security tools are flagging. Second, check the status of the third-party security solution: make sure the antivirus, EDR, firewall and SIEM are actually running, because a broken sensor sends no alerts at all. Third, perform manual checking and verification: confirm whether an alert is real. Fourth, conduct case follow-up: track the ticket until it is resolved or escalated. Fifth, perform alert reporting: tell the right people, the right way, on time.",
      ask: "Why does element 2, checking the security solution, matter? What happens if the antivirus on a server has stopped?" });
    const steps = [['FaBell', 'Check for alerts', 'Days 5–6'], ['FaHeartPulse', 'Check security solution status', 'Day 7'], ['FaMagnifyingGlass', 'Manual checking and verification', 'Day 8'], ['FaListCheck', 'Case follow-up', 'Day 9'], ['FaBullhorn', 'Alert reporting', 'Day 10']];
    const n = 5, sw = (W - 2 * M + 0.25) / n, cy = 3.0;
    const shades = ['2E75B6', '286AA6', '225E95', '1F5085', '1F3864'];
    for (let i = 0; i < n; i++) {
      const x = M + i * (sw - 0.05);
      d.chevron(s, x, cy, sw + 0.15, 1.3, shades[i], i === 0);
      d.text(s, 'E' + (i + 1), { x: x + (i ? 0.72 : 0.3), y: cy, w: 0.8, h: 1.3, fontFace: MONO, fontSize: 22, bold: true, color: C.background1, valign: 'middle' });
      await d.iconAt(s, steps[i][0], x + sw / 2 + 0.25, cy + 0.42, 0.46, 'FFFFFF');
      d.text(s, steps[i][1], { x: x + 0.15, y: cy + 1.5, w: sw - 0.3, h: 0.9, align: 'center', fontSize: 18, bold: true, color: C.text2 });
      s.addShape(S.ROUNDED_RECTANGLE, { x: x + sw / 2 - 0.65, y: cy + 2.45, w: 1.3, h: 0.42, rectRadius: 0.21, fill: { color: C.background2 }, line: { type: 'none' }, objectName: 'day-chip' });
      d.text(s, steps[i][2], { x: x + sw / 2 - 0.65, y: cy + 2.45, w: 1.3, h: 0.42, align: 'center', valign: 'middle', fontFace: MONO, fontSize: 13, bold: true, color: C.accent1 });
    }
    d.text(s, 'CS-ICT251101  ·  5 ELEMENTS  ·  ONE ANALYST LOOP', { x: M, y: 2.1, w: 9, h: 0.4, fontFace: MONO, fontSize: 14, bold: true, color: C.accent5, charSpacing: 1 });
    await d.iconAt(s, 'FaRotate', M, 6.3, 0.34, '548235');
    d.text(s, [{ text: 'Key point: ', options: { bold: true, color: C.accent3 } }, { text: 'this loop repeats all shift long, for every alert.' }], { x: M + 0.5, y: 6.22, w: 11, h: 0.5, fontSize: 18, valign: 'middle' });
  }

  // 6 — Core Unit 2
  {
    const s = d.add({ section: 'The Qualification', tag: 'Core unit 2', title: 'Core Unit 2: Conduct Vulnerability Scanning', time: '6 min',
      say: "The second core unit, CS-ICT251102, is about finding weaknesses before attackers do. It has three elements. First, check the schedule for scanning: scans are planned, approved and done at agreed times, often outside business hours so they do not slow down the bank or the hospital. Second, conduct scanning of assets: run the scanning tool against the computers and servers that are in scope, and only those. Third, provide a report of the scan: list the vulnerabilities found and how serious they are, so the system owners can fix them. We will do this hands-on from Day 11 to Day 14, inside our lab only.",
      ask: "Why do you think scans are scheduled instead of run whenever the analyst feels like it?" });
    const steps = [['FaCalendarCheck', 'Check schedule for scanning', 'Planned, approved time and scope'], ['FaSatelliteDish', 'Conduct scanning of assets', 'Only the assets in scope'], ['FaFileLines', 'Provide report of scanning', 'Findings and severity for owners']];
    const cw = (W - 2 * M - 1.2) / 3;
    for (let i = 0; i < 3; i++) {
      const x = M + i * (cw + 0.6);
      d.card(s, x, 1.85, cw, 3.4, { fill: C.background2, flat: true });
      await d.iconCircle(s, steps[i][0], x + 0.4, 2.15, 1.0, i === 1 ? C.accent3 : C.text2);
      d.text(s, 'E' + (i + 1), { x: x + cw - 1.1, y: 2.25, w: 0.8, h: 0.6, align: 'right', fontFace: MONO, fontSize: 24, bold: true, color: C.accent6 });
      d.text(s, [{ text: steps[i][1], options: { bold: true, fontSize: 21, color: C.text2, breakLine: true } }, { text: steps[i][2], options: { fontSize: 16, color: C.accent5 } }], { x: x + 0.4, y: 3.35, w: cw - 0.7, h: 1.7 });
      if (i < 2) await d.iconAt(s, 'FaArrowRight', x + cw + 0.13, 3.35, 0.34, 'A9C6E8');
    }
    s.addShape(S.ROUNDED_RECTANGLE, { x: M, y: 5.6, w: W - 2 * M, h: 1.0, rectRadius: 0.1, fill: { color: 'FFFBEF' }, line: { color: C.accent2, width: 1.25 }, objectName: 'caution' });
    await d.iconAt(s, 'FaTriangleExclamation', M + 0.3, 5.85, 0.5, 'BF8F00');
    d.text(s, [{ text: 'Days 11–14, lab only.  ', options: { bold: true, color: C.accent2 } }, { text: 'A scan without written authorization can be illegal, even with good intentions.', options: { color: C.text1 } }], { x: M + 1.05, y: 5.6, w: W - 2 * M - 1.3, h: 1.0, fontSize: 18, valign: 'middle' });
  }

  // 7 — 15-day roadmap (topic view)
  {
    const s = d.add({ section: 'The Qualification', tag: 'Roadmap', title: '15-Day Training Roadmap', time: '4 min',
      say: "If you saw the roadmap in the introduction, this version adds the actual topics. Foundations, Days 1 to 4: today's orientation; computing and network foundations; the threat landscape and attack frameworks; and security solutions and log management. Then six days of threat monitoring that follow the five elements you just saw: checking for alerts, triage and ticketing, checking the security solutions, manual verification, follow-up and escalation, and reporting. Then four days of vulnerability scanning, and finally Day 15, an integrated simulation where you work a full shift scenario, plus your assessment.",
      ask: "Which day's topic are you most curious about?" });
    const phases = [
      ['DAYS 1–4', 'Foundations', C.accent1, ['1  Orientation and foundations', '2  Computing and networks', '3  Threat landscape and frameworks', '4  Security solutions and logs']],
      ['DAYS 5–10', 'Threat Monitoring', C.text2, ['5  Checking for alerts', '6  Alert triage and ticketing', '7  Security solution status check', '8  Manual checking and verification', '9  Case follow-up and escalation', '10  Alert reporting']],
      ['DAYS 11–14', 'Vulnerability Scanning', C.accent3, ['Scan schedule', 'Scanning of assets', 'Scan reporting']],
      ['DAY 15', 'Assessment', C.accent2, ['Integrated simulation', 'Competency assessment']],
    ];
    const widths = [3.15, 3.55, 2.75, 2.08];
    let x = M;
    for (let i = 0; i < 4; i++) {
      const [lab, name, col, items] = phases[i], w = widths[i];
      d.card(s, x, 1.8, w, 4.9, { fill: C.background1, line: 'D5E0EE', flat: true });
      s.addShape(S.ROUNDED_RECTANGLE, { x, y: 1.8, w, h: 1.05, rectRadius: 0.12, fill: { color: col }, line: { type: 'none' }, objectName: 'phase-head' });
      s.addShape(S.RECTANGLE, { x, y: 2.6, w, h: 0.25, fill: { color: col }, line: { type: 'none' }, objectName: 'phase-head-sq' });
      d.text(s, [{ text: lab, options: { fontFace: MONO, fontSize: 12, bold: true, color: 'E3ECF7', breakLine: true, charSpacing: 1 } }, { text: name, options: { fontSize: 18, bold: true, color: C.background1 } }], { x: x + 0.25, y: 1.8, w: w - 0.4, h: 1.05, valign: 'middle' });
      items.forEach((it, k) => {
        const y = 3.05 + k * 0.58;
        const isToday = i === 0 && k === 0;
        if (isToday) s.addShape(S.ROUNDED_RECTANGLE, { x: x + 0.12, y: y - 0.04, w: w - 0.24, h: 0.52, rectRadius: 0.08, fill: { color: 'FFF4D6' }, line: { type: 'none' }, objectName: 'today' });
        const m = it.match(/^(\d+)\s+(.*)$/);
        d.text(s, m ? [{ text: m[1].padStart(2, '0') + '  ', options: { fontFace: MONO, bold: true, color: isToday ? C.accent2 : C.accent1 } }, { text: m[2], options: { color: C.text1, bold: isToday } }] : it, { x: x + 0.25, y, w: w - 0.4, h: 0.44, fontSize: 14, valign: 'middle', color: C.text1 });
      });
      x += w + 0.17;
    }
  }

  // 8 — How CBT and assessment work
  {
    const s = d.add({ section: 'The Qualification', tag: 'Assessment', title: 'How CBT and Assessment Work', time: '5 min',
      say: "Here is how your competence is proven, step by step. Each day, the Student Handout gives you the knowledge. The Student Activities make you apply it as skills, and the Self-Check tells you whether you understood. All of that is your evidence. At the end, the final assessment uses three methods from the Competency Standards: a written test; a demonstration with oral questioning, where you perform a task and explain your decisions; and an interview. The result is either Competent or Not Yet Competent. Not Yet Competent is not a failure. It means you are given more practice and another opportunity to show the skill.",
      ask: "What is the difference between a demonstration and a written test? Which one shows an employer more?" });
    const nodes = [['FaBookOpen', 'Handout', 'Knowledge'], ['FaPenToSquare', 'Activities', 'Skills'], ['FaListCheck', 'Self-Check', 'Understanding'], ['FaClipboardList', 'Final assessment', 'Written test · demonstration with oral questioning · interview']];
    const ny = 2.2;
    const xs = [M, M + 2.55, M + 5.1, M + 7.65];
    for (let i = 0; i < 4; i++) {
      const w = i === 3 ? 4.48 : 2.15;
      d.card(s, xs[i], ny, w, 2.7, { fill: i === 3 ? C.text2 : C.background2, flat: true });
      await d.iconCircle(s, nodes[i][0], xs[i] + 0.3, ny + 0.3, 0.75, i === 3 ? C.accent1 : C.text2);
      d.text(s, [{ text: nodes[i][1], options: { bold: true, fontSize: 19, color: i === 3 ? C.background1 : C.text2, breakLine: true } }, { text: nodes[i][2], options: { fontSize: 15, color: i === 3 ? C.accent6 : C.accent5 } }], { x: xs[i] + 0.3, y: ny + 1.2, w: w - 0.5, h: 1.35 });
      if (i < 3) await d.iconAt(s, 'FaChevronRight', xs[i] + 2.24, ny + 1.15, 0.3, 'A9C6E8');
    }
    s.addShape(S.LINE, { x: xs[3] + 2.24, y: ny + 2.7, w: 0, h: 0.55, line: { color: C.accent5, width: 1.5 }, objectName: 'to-result' });
    const res = [['C', 'Competent', 'All critical aspects to standard', C.accent3], ['NYC', 'Not Yet Competent', 'More practice, another chance', C.accent2]];
    for (let i = 0; i < 2; i++) {
      const x = M + 3.0 + i * 4.6, y = 5.45;
      s.addShape(S.OVAL, { x, y, w: 0.95, h: 0.95, fill: { color: res[i][3] }, line: { type: 'none' }, objectName: 'result' });
      d.text(s, res[i][0], { x, y, w: 0.95, h: 0.95, align: 'center', valign: 'middle', fontSize: i ? 18 : 28, bold: true, color: C.background1, fontFace: '+mj-lt' });
      d.text(s, [{ text: res[i][1], options: { bold: true, fontSize: 19, color: C.text2, breakLine: true } }, { text: res[i][2], options: { fontSize: 15, color: C.accent5 } }], { x: x + 1.15, y, w: 3.2, h: 0.95, valign: 'middle' });
    }
    d.text(s, 'RESULT', { x: M, y: 5.7, w: 2.4, h: 0.45, fontFace: MONO, fontSize: 14, bold: true, color: C.accent5, charSpacing: 1, valign: 'middle' });
  }

  // 9 — CIA triad
  {
    const s = d.add({ section: 'Security Foundations', tag: 'Foundations', title: 'The CIA Triad', time: '12 min',
      say: "Every security problem breaks at least one of three things. Confidentiality: only authorized people can see the information. When a hacker downloads a hospital's patient records, confidentiality is broken. Integrity: information is accurate and is not changed without permission. If an attacker changes the bank account number in a payroll file, salaries go to the wrong account, and integrity is broken. Availability: systems and data are there when they are needed. When ransomware locks an LGU's files and citizens cannot get permits, availability is broken. When you read an alert, ask yourself: which one of the three is at risk? That question becomes Activity 1.1 this afternoon.",
      ask: "A school's enrollment portal is down for two days because of fake traffic. Which letter of CIA is broken?" });
    const tx = M + 0.75, ty = 2.3, tw = 4.7, th = 3.75;
    s.addShape(S.ISOSCELES_TRIANGLE, { x: tx, y: ty, w: tw, h: th, fill: { color: C.background2 }, line: { color: C.accent6, width: 2 }, objectName: 'triad' });
    const verts = [[tx + tw / 2, ty, 'C', 'FaLock', C.accent1], [tx, ty + th, 'I', 'FaFileCircleCheck', C.accent3], [tx + tw, ty + th, 'A', 'FaServer', C.accent2]];
    for (const [vx, vy, l, ic, col] of verts) {
      s.addShape(S.OVAL, { x: vx - 0.55, y: vy - 0.55, w: 1.1, h: 1.1, fill: { color: col }, line: { color: C.background1, width: 3 }, objectName: 'vertex-' + l });
      d.text(s, l, { x: vx - 0.55, y: vy - 0.55, w: 1.1, h: 1.1, align: 'center', valign: 'middle', fontSize: 32, bold: true, color: C.background1, fontFace: '+mj-lt' });
    }
    d.text(s, [{ text: 'Which one', options: { breakLine: true } }, { text: 'broke?' }], { x: tx + tw / 2 - 1.2, y: ty + th * 0.55, w: 2.4, h: 1.0, align: 'center', fontSize: 22, color: C.text2, fontFace: '+mj-lt', valign: 'middle' });
    const ex = [
      ['Confidentiality', 'Only authorized people can see it', 'A hacker downloads a hospital\'s patient records', 'FaLock', C.accent1],
      ['Integrity', 'Accurate, not changed without permission', 'An attacker changes the bank account in a payroll file', 'FaFileCircleCheck', C.accent3],
      ['Availability', 'There when it is needed', 'Ransomware locks an LGU\'s files; no permits issued', 'FaServer', C.accent2],
    ];
    const rx = 7.0, rw = W - M - rx;
    for (let i = 0; i < 3; i++) {
      const y = 1.85 + i * 1.62;
      d.card(s, rx, y, rw, 1.45, { fill: C.background1, line: 'D5E0EE' });
      await d.iconCircle(s, ex[i][3], rx + 0.25, y + 0.3, 0.8, ex[i][4]);
      d.text(s, [{ text: ex[i][0], options: { bold: true, fontSize: 19, color: C.text2, breakLine: true } }, { text: ex[i][1], options: { fontSize: 14, color: C.accent5, breakLine: true } }, { text: ex[i][2], options: { fontSize: 15, color: C.text1, italic: true } }], { x: rx + 1.25, y: y + 0.12, w: rw - 1.45, h: 1.2, valign: 'middle' });
    }
  }

  // 10 — Asset, vulnerability, threat, risk
  {
    const s = d.add({ section: 'Security Foundations', tag: 'Foundations', title: 'Asset, Vulnerability, Threat, Risk', time: '12 min',
      say: "These four words get mixed up all the time, so let's use a house. The asset is the thing of value: your house and what is inside. The vulnerability is a weakness: an unlocked door. The threat is something that can use that weakness to cause harm: a burglar. And risk is the chance that the burglar finds the unlocked door, combined with how much you would lose. Now the same thing in a company: the asset is the customer database; the vulnerability is an unpatched server; the threat is a ransomware group or a phishing email; and the risk is high when that unpatched server is reachable from the internet.",
      ask: "A router still uses the default password 'admin/admin'. Is that an asset, a vulnerability, a threat, or a risk?" });
    const cols = [['Asset', 'FaHouse', 'Your house and what is inside', 'Customer database', C.text2], ['Vulnerability', 'FaDoorOpen', 'An unlocked door', 'Unpatched Windows server', C.accent2], ['Threat', 'FaUserSecret', 'A burglar', 'Ransomware group, phishing email', C.accent4], ['Risk', 'FaScaleUnbalanced', 'Chance of a break-in and the loss', 'Internet-facing server missing a critical patch', C.accent1]];
    const lx = M + 1.25, cw = (W - M - lx - 0.45) / 4;
    d.text(s, 'AT HOME', { x: M, y: 3.25, w: 1.15, h: 0.4, fontFace: MONO, fontSize: 13, bold: true, color: C.accent5 });
    d.text(s, 'AT WORK', { x: M, y: 4.85, w: 1.15, h: 0.4, fontFace: MONO, fontSize: 13, bold: true, color: C.accent5 });
    for (let i = 0; i < 4; i++) {
      const x = lx + i * (cw + 0.15);
      await d.iconCircle(s, cols[i][1], x + cw / 2 - 0.42, 1.8, 0.84, cols[i][4]);
      d.text(s, cols[i][0], { x, y: 2.7, w: cw, h: 0.45, align: 'center', fontSize: 20, bold: true, color: C.text2 });
      d.card(s, x, 3.2, cw, 1.35, { fill: C.background2, flat: true });
      d.text(s, cols[i][2], { x: x + 0.2, y: 3.2, w: cw - 0.4, h: 1.35, fontSize: 16, color: C.text1, align: 'center', valign: 'middle' });
      d.card(s, x, 4.75, cw, 1.35, { fill: C.background1, line: 'D5E0EE', flat: true });
      d.text(s, cols[i][3], { x: x + 0.2, y: 4.75, w: cw - 0.4, h: 1.35, fontSize: 16, color: C.text2, bold: true, align: 'center', valign: 'middle' });
    }
    d.text(s, [{ text: 'Risk  =  ', options: { bold: true, color: C.accent1 } }, { text: 'how likely a threat exploits a vulnerability  ×  the impact on the asset', options: { color: C.text1 } }], { x: lx, y: 6.3, w: W - M - lx, h: 0.45, fontSize: 17, valign: 'middle' });
  }

  // 11 — Event → alert → incident
  {
    const s = d.add({ section: 'Security Foundations', tag: 'Foundations', title: 'Event → Alert → Incident', time: '10 min',
      say: "This funnel is your job in one picture. At the top are events: anything observable that happens in a system. A user logs in at 8:02 AM. A file is opened. Most events are completely normal, and there are a huge number of them. Some events trigger an alert, a notification from a security tool that something may be malicious, like the antivirus saying 'Trojan detected in Downloads folder'. And only a few alerts turn out to be incidents, events that actually harm or threaten confidentiality, integrity or availability, like a confirmed malware infection. Your job as a Level I monitor is the middle of the funnel: receive the alerts, check them, document them in a ticket, and report or escalate according to the SOP.",
      ask: "Is every alert an incident? Why not?" });
    const fx = M, fw = 7.2, rows = [['EVENTS', 'Many', 'User logged in at 8:02 AM', 'Anything observable in a system', C.accent6, C.text2], ['ALERTS', 'Some', 'AV: "Trojan detected in Downloads"', 'A tool says: this may be malicious', C.accent1, C.background1], ['INCIDENTS', 'Few', 'Confirmed malware infection on a laptop', 'Real harm or threat to C, I or A', C.text2, C.background1]];
    for (let i = 0; i < 3; i++) {
      const inset = i * 0.8, y = 1.85 + i * 1.55;
      s.addShape(S.TRAPEZOID, { x: fx + inset, y, w: fw - 2 * inset, h: 1.4, flipV: true, fill: { color: rows[i][4] }, line: { type: 'none' }, objectName: 'funnel-' + i, adjustments: [0.25] });
      d.text(s, [{ text: rows[i][0] + '  ·  ' + rows[i][1], options: { fontFace: MONO, bold: true, fontSize: 15, breakLine: true, charSpacing: 1 } }, { text: rows[i][2], options: { fontSize: 16, italic: true } }], { x: fx + inset + 0.55, y, w: fw - 2 * inset - 1.1, h: 1.4, align: 'center', valign: 'middle', color: rows[i][5] });
    }
    d.text(s, 'Illustrative, not to scale', { x: fx, y: 6.5, w: fw, h: 0.3, align: 'center', fontSize: 11, color: C.accent5, italic: true });
    const rx = 8.3, rw = W - M - rx;
    d.card(s, rx, 1.85, rw, 4.8, { fill: C.background2, flat: true });
    d.text(s, 'YOUR JOB: THE MIDDLE', { x: rx + 0.35, y: 2.05, w: rw - 0.7, h: 0.35, fontFace: MONO, fontSize: 13, bold: true, color: C.accent1, charSpacing: 1 });
    const job = [['FaInbox', 'Receive the alert'], ['FaMagnifyingGlass', 'Check it'], ['FaTicket', 'Document it in a ticket'], ['FaShareFromSquare', 'Report or escalate per SOP']];
    for (let i = 0; i < 4; i++) {
      const y = 2.6 + i * 0.95;
      await d.iconCircle(s, job[i][0], rx + 0.35, y, 0.65, C.text2);
      d.text(s, job[i][1], { x: rx + 1.2, y, w: rw - 1.4, h: 0.65, fontSize: 18, bold: true, color: C.text2, valign: 'middle' });
    }
  }

  // 12 — Inside a SOC
  {
    const s = d.add({ section: 'The SOC', tag: 'The SOC', title: 'Inside a Security Operations Center', time: '10 min',
      say: "A Security Operations Center, or SOC, is a team, sometimes a room and sometimes a virtual workspace, that watches an organization's security 24 hours a day, 7 days a week. It is organized in tiers. Tier 1, that is you, is the alert monitor or L1 analyst: you watch dashboards, receive alerts and user reports, triage, open tickets, check the security tools and escalate. Tier 2, the incident responders, do the deep investigation, containment and clean-up. Tier 3, the threat hunters and specialists, hunt proactively, analyze malware and tune the detection rules. And management, the SOC manager or CISO, makes the decisions and reports to executives and clients.",
      ask: "An alert looks serious and you cannot confirm it yourself. Who do you pass it to?" });
    s.addImage({ path: asset('photo_analysts.png'), x: W - 4.3, y: 1.65, w: 4.3, h: 5.85, sizing: { type: 'cover', w: 4.3, h: 5.85 }, objectName: 'photo-analysts' });
    const tiers = [['MGMT', 'SOC Manager / CISO', 'Decisions, client communication, executive reports', C.accent5], ['TIER 3', 'Threat Hunter / Specialist', 'Proactive hunting, malware analysis, tuning rules', '3A5F8F'], ['TIER 2', 'Incident Responder', 'Deep investigation, containment, remediation', C.accent1], ['TIER 1', 'Alert Monitor / L1 Analyst', 'Dashboards, triage, tickets, tool checks, escalation', C.accent2]];
    const tw = W - 4.3 - M - 0.45;
    for (let i = 0; i < 4; i++) {
      const y = 1.85 + i * 1.2, you = i === 3;
      d.card(s, M, y, tw, 1.05, { fill: you ? 'FFF4D6' : C.background2, flat: true, line: you ? 'BF8F00' : undefined });
      s.addShape(S.ROUNDED_RECTANGLE, { x: M + 0.2, y: y + 0.27, w: 1.2, h: 0.5, rectRadius: 0.08, fill: { color: tiers[i][3] }, line: { type: 'none' }, objectName: 'tier-chip' });
      d.text(s, tiers[i][0], { x: M + 0.2, y: y + 0.27, w: 1.2, h: 0.5, align: 'center', valign: 'middle', fontFace: MONO, fontSize: 13, bold: true, color: C.background1 });
      d.text(s, [{ text: tiers[i][1], options: { bold: true, fontSize: 18, color: C.text2, breakLine: true } }, { text: tiers[i][2], options: { fontSize: 14, color: C.accent5 } }], { x: M + 1.6, y: y + 0.05, w: tw - 2.7, h: 0.95, valign: 'middle' });
      if (you) {
        s.addShape(S.ROUNDED_RECTANGLE, { x: M + tw - 1.05, y: y + 0.3, w: 0.85, h: 0.45, rectRadius: 0.22, fill: { color: C.accent2 }, line: { type: 'none' }, objectName: 'you-chip' });
        d.text(s, 'YOU', { x: M + tw - 1.05, y: y + 0.3, w: 0.85, h: 0.45, align: 'center', valign: 'middle', fontFace: MONO, fontSize: 13, bold: true, color: C.background1 });
      }
    }
    await d.iconAt(s, 'FaArrowUpLong', M + tw - 0.68, 2.25, 0.3, 'A9C6E8');
    d.text(s, 'Escalation goes up the tiers', { x: M, y: 6.65, w: tw, h: 0.3, fontSize: 12, color: C.accent5, italic: true });
  }

  // 13 — A day in the life
  {
    const s = d.add({ section: 'The SOC', tag: 'The SOC', title: 'A Day in the Life of an L1 Analyst', time: '12 min',
      say: "Let's walk through one shift, from the handover to the shift report. You arrive and read the handover: the previous shift's notes and the open tickets. Next you confirm that every security solution, the antivirus, EDR, firewall and SIEM, is running and reporting. Then most of your shift is a loop: monitor the alert queue and the incoming user reports, triage each alert with the criteria in the SOP, and open tickets. You do manual checks, scans and follow-ups. High and critical threats get notified to stakeholders, and failures get escalated. Scheduled vulnerability scans run and you submit the reports. Finally you write the shift report and hand over to the next analyst.",
      ask: "Why is the handover at the start of the shift so important?",
      do: 'Point out that Activity 1.3 asks groups to list at least 8 shift tasks; these 8 cards are a hint, not the answer key. Push groups to map each task to a unit element.' });
    const steps = [['FaHandshake', 'Shift handover', 'Read notes and open tickets'], ['FaHeartPulse', 'Check security tools', 'AV, EDR, firewall, SIEM reporting'], ['FaBell', 'Monitor the queue', 'Alerts and user reports'], ['FaFilter', 'Triage and ticket', 'Use the SOP criteria'], ['FaMagnifyingGlass', 'Manual checks', 'Scans and follow-ups'], ['FaBullhorn', 'Notify and escalate', 'High and critical threats'], ['FaSatelliteDish', 'Scheduled scans', 'Run and submit reports'], ['FaFileSignature', 'Shift report', 'Write it, then hand over']];
    const cw = (W - 2 * M - 0.9) / 4, ch = 2.15;
    for (let i = 0; i < 8; i++) {
      const row = Math.floor(i / 4), col = i % 4;
      const x = M + col * (cw + 0.3), y = 1.85 + row * (ch + 0.4);
      const loop = i >= 2 && i <= 5;
      d.card(s, x, y, cw, ch, { fill: loop ? C.background2 : C.background1, line: loop ? undefined : 'D5E0EE', flat: true });
      d.text(s, String(i + 1).padStart(2, '0'), { x: x + 0.25, y: y + 0.2, w: 0.8, h: 0.4, fontFace: MONO, fontSize: 16, bold: true, color: C.accent1 });
      await d.iconAt(s, steps[i][0], x + cw - 0.7, y + 0.2, 0.42, loop ? '2E75B6' : '1F3864');
      d.text(s, [{ text: steps[i][1], options: { bold: true, fontSize: 18, color: C.text2, breakLine: true } }, { text: steps[i][2], options: { fontSize: 14, color: C.accent5 } }], { x: x + 0.25, y: y + 0.8, w: cw - 0.45, h: 1.2 });
      if (col < 3) await d.iconAt(s, 'FaChevronRight', x + cw + 0.04, y + ch / 2 - 0.11, 0.22, 'A9C6E8');
    }
    d.text(s, [{ text: 'Steps 3–6 ', options: { bold: true, color: C.accent1 } }, { text: 'repeat all shift long', options: { color: C.accent5 } }], { x: M, y: 6.55, w: 6, h: 0.3, fontSize: 13 });
  }

  // 14 — Legal and ethical duties
  {
    const s = d.add({ section: 'Law and Ethics', tag: 'Law and ethics', title: 'Legal and Ethical Duties', time: '15 min',
      say: "Two Philippine laws follow you into every SOC. RA 10175, the Cybercrime Prevention Act of 2012, makes illegal access, data interference, system interference and misuse of devices crimes. That means scanning or accessing a system without authorization can be illegal, even if your intention is good. RA 10173, the Data Privacy Act of 2012, means the personal information you see in logs and tickets must be protected, shared only with authorized people, for legitimate purposes. On top of the law, your employer's Acceptable Use Policy and NDA bind you. So the golden rule: authorization first. No written scope, ticket or approval, no scan. And behave by the code of ethics: protect, be honest, respect privacy, report truthfully, keep learning.",
      ask: "You notice your neighbor's name in a log you are reviewing at work. What are you allowed to do with that information?",
      do: 'Connect this slide to Activity 1.3: each group writes a 5-point SOC Team Code of Conduct that must mention privacy and authorization.' });
    const laws = [['RA 10175', 'Cybercrime Prevention Act of 2012', 'Unauthorized access or scanning can be a crime, even with good intent', 'FaGavel'], ['RA 10173', 'Data Privacy Act of 2012', 'Protect personal data in logs and tickets; share only when authorized', 'FaUserShield'], ['NDA / AUP', 'Company policies', 'Company tools for assigned work only; client data stays confidential', 'FaFileContract']];
    const cw = (W - 2 * M - 0.6) / 3;
    for (let i = 0; i < 3; i++) {
      const x = M + i * (cw + 0.3);
      d.card(s, x, 1.8, cw, 2.55, { fill: C.background2, flat: true });
      await d.iconCircle(s, laws[i][3], x + 0.3, 2.05, 0.7, C.text2);
      d.text(s, [{ text: laws[i][0], options: { fontFace: MONO, bold: true, fontSize: 18, color: C.text2, breakLine: true } }, { text: laws[i][1], options: { fontSize: 13, color: C.accent5 } }], { x: x + 1.15, y: 2.0, w: cw - 1.35, h: 0.8, valign: 'middle' });
      d.text(s, laws[i][2], { x: x + 0.3, y: 2.95, w: cw - 0.55, h: 1.25, fontSize: 16, color: C.text1 });
    }
    s.addShape(S.ROUNDED_RECTANGLE, { x: M, y: 4.6, w: 4.6, h: 2.1, rectRadius: 0.12, fill: { color: 'FFFBEF' }, line: { color: C.accent2, width: 1.5 }, objectName: 'auth-first' });
    await d.iconAt(s, 'FaTriangleExclamation', M + 0.3, 4.85, 0.5, 'BF8F00');
    d.text(s, 'Authorization first', { x: M + 1.0, y: 4.8, w: 3.4, h: 0.6, fontSize: 22, bold: true, color: C.accent2, valign: 'middle' });
    d.text(s, 'Written scope, ticket or supervisor approval before you scan or test. Here, only the lab network is authorized.', { x: M + 0.3, y: 5.5, w: 4.1, h: 1.1, fontSize: 15, color: C.text1 });
    const ex = 5.5, ew = W - M - ex;
    d.text(s, 'CODE OF ETHICS', { x: ex, y: 4.6, w: ew, h: 0.35, fontFace: MONO, fontSize: 13, bold: true, color: C.accent3, charSpacing: 1 });
    const eth = [['FaShieldHalved', 'Protect'], ['FaHandshakeSimple', 'Be honest and legal'], ['FaEyeSlash', 'Respect privacy'], ['FaFlag', 'Report truthfully'], ['FaGraduationCap', 'Keep learning']];
    const chipW = [1.55, 2.4, 2.1, 2.2, 2.0];
    let cx = ex, cy = 5.1;
    for (let i = 0; i < 5; i++) {
      if (cx + chipW[i] > W - M + 0.01) { cx = ex; cy += 0.78; }
      s.addShape(S.ROUNDED_RECTANGLE, { x: cx, y: cy, w: chipW[i], h: 0.6, rectRadius: 0.3, fill: { color: 'EAF2E3' }, line: { type: 'none' }, objectName: 'ethic-chip' });
      await d.iconAt(s, eth[i][0], cx + 0.2, cy + 0.16, 0.28, '548235');
      d.text(s, eth[i][1], { x: cx + 0.58, y: cy, w: chipW[i] - 0.68, h: 0.6, fontSize: 15, bold: true, color: C.text2, valign: 'middle' });
      cx += chipW[i] + 0.15;
    }
  }

  // 15 — OSH, lab rules and today's activities
  {
    const s = d.add({ layout: 'DARK_CLOSE', section: 'Wrap-up', tag: 'Wrap-up', cue: ACT, title: "OSH, Lab Rules and Today's Activities", time: '10 min',
      say: "Last slide before your afternoon. Safety first: follow the 20-20-20 rule, every 20 minutes look at something 20 feet away for 20 seconds. Keep the top of your monitor at or slightly below eye level, sit with your back supported, keep food and drinks away from the keyboard, and don't overload extension cords. Lab rules: lab machines and lab files only, never scan outside our network, and treat sample data as confidential. Now your afternoon: Activity 1.1, the CIA scenarios, alone. 1.2, sorting threats and vulnerabilities, with a partner. 1.3, SOC role mapping and code of conduct, in your group. 1.4, your workstation readiness check. Then the Self-Check and your Reflection. Submit before the deadline.",
      ask: "Before we leave: what are the three numbers in the OSH rule, and what do they stand for?",
      do: 'Announce pairs for 1.2 and groups of 4–5 for 1.3 now (mix tech-skill levels using the Class Profile Board). Confirm the submission channel and deadline again.' });
    const lw = 5.6;
    d.card(s, M, 1.8, lw, 2.35, { fill: C.text2, flat: true, line: '3A5F8F' });
    d.text(s, 'OSH FOR COMPUTER WORK', { x: M + 0.3, y: 1.95, w: lw - 0.6, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent6, charSpacing: 1 });
    const osh = [['FaEye', '20-20-20 rule'], ['FaDisplay', 'Monitor at eye level'], ['FaChair', 'Back supported'], ['FaPlug', 'No overloaded cords']];
    for (let i = 0; i < 4; i++) {
      const x = M + 0.3 + (i % 2) * 2.6, y = 2.4 + Math.floor(i / 2) * 0.82;
      await d.iconCircle(s, osh[i][0], x, y, 0.58, C.accent3);
      d.text(s, osh[i][1], { x: x + 0.72, y, w: 1.9, h: 0.58, fontSize: 15, color: C.background1, valign: 'middle', bold: true });
    }
    d.card(s, M, 4.35, lw, 2.35, { fill: C.text2, flat: true, line: '3A5F8F' });
    d.text(s, 'LAB RULES', { x: M + 0.3, y: 4.5, w: lw - 0.6, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent6, charSpacing: 1 });
    d.bullets(s, ['Lab machines, VMs and files only', 'Never scan outside the training network', 'Treat sample data as confidential'], { x: M + 0.3, y: 4.95, w: lw - 0.6, h: 1.6, fontSize: 16, color: C.background1, gap: 6 });
    const px = M + lw + 0.4, pw = W - M - px;
    d.card(s, px, 1.8, pw, 4.9, { fill: C.background1 });
    d.text(s, 'THIS AFTERNOON  ·  ASYNCHRONOUS', { x: px + 0.35, y: 2.0, w: pw - 0.7, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent1, charSpacing: 1 });
    const acts = [['1.1', 'CIA Triad Scenario Analysis', 'Individual', '45 min'], ['1.2', 'Threat, Vulnerability, Risk: Sort It Out', 'Pair', '30 min'], ['1.3', 'SOC Role Mapping and Code of Conduct', 'Group 4–5', '60 min'], ['1.4', 'Lab Workstation Readiness and OSH Check', 'Individual', '30 min'], ['SC', 'Self-Check and Reflection', 'Individual', 'last']];
    acts.forEach((a, i) => {
      const y = 2.45 + i * 0.82;
      s.addShape(S.ROUNDED_RECTANGLE, { x: px + 0.3, y, w: pw - 0.6, h: 0.7, rectRadius: 0.08, fill: { color: C.background2 }, line: { type: 'none' }, objectName: 'act-row' });
      d.text(s, a[0], { x: px + 0.45, y, w: 0.6, h: 0.7, fontFace: MONO, fontSize: 15, bold: true, color: C.accent1, valign: 'middle' });
      d.text(s, [{ text: a[1], options: { bold: true, color: C.text2, fontSize: 15, breakLine: true } }, { text: a[2], options: { color: C.accent5, fontSize: 12.5 } }], { x: px + 1.1, y, w: pw - 2.4, h: 0.7, valign: 'middle' });
      d.text(s, a[3], { x: px + pw - 1.25, y, w: 0.8, h: 0.7, fontFace: MONO, fontSize: 14, bold: true, color: C.text2, align: 'right', valign: 'middle' });
    });
  }

  return d.save(outDir);
}

module.exports = build;
if (require.main === module) build(process.argv[2] || 'out').catch((e) => { console.error(e); process.exit(1); });
