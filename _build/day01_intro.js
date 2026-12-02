// Day 1 — Program Introduction deck (source: Day01_Program_Introduction_Prompt.txt)
const { Deck, MONO, W, M, asset } = require('./lib');

async function build(outDir) {
  const d = new Deck({ day: 1, fileName: 'Day01_Program_Introduction', title: 'Welcome to Cyber Threat Monitoring Level I', subject: 'Day 1 Program Introduction — blended delivery, routines and assessment' });
  const C = d.C, S = d.S;
  const ICE = await d.cue('icebreaker', 'ICEBREAKER');
  const POLL = await d.cue('poll', 'QUICK POLL');

  // 1 — Title
  {
    const s = d.add({ layout: 'DARK', section: 'Welcome', title: 'Welcome to Cyber Threat Monitoring Level I', time: '2 min',
      say: "Magandang umaga, everyone, and welcome! For the next 15 training days you are going to learn the job of a Level I cyber threat monitor: the person in a Security Operations Center who watches the alerts, checks whether they are real, and reports them properly. That is our tagline: Watch. Verify. Report. Remember those three words, because every single day of this program trains one of them. Before we touch any security topic, we will spend this first hour getting to know each other and understanding how our blended training works, so that you always know where to be, what to do, and what to submit.",
      do: 'Fill in your name, photo and the training dates before the session. Keep this slide up while trainees join; greet each person by name as they enter the Meet.' });
    s.addImage({ path: asset('photo_soc_room.png'), x: 8.33, y: 0, w: 5.0, h: 7.5, sizing: { type: 'cover', w: 5.0, h: 7.5 }, objectName: 'photo-soc' });
    d.card(s, M, 0.45, 3.25, 0.85, { fill: C.background1, flat: true, radius: 0.2 });
    s.addImage({ path: asset('logo_tesda.png'), x: M + 0.18, y: 0.52, w: 0.71, h: 0.71 });
    s.addImage({ path: asset('logo_bagong_pilipinas.png'), x: M + 1.13, y: 0.52, w: 0.76, h: 0.71 });
    s.addImage({ path: asset('logo_vervant.png'), x: M + 2.13, y: 0.55, w: 0.95, h: 0.66, sizing: { type: 'contain', w: 0.95, h: 0.66 } });
    d.text(s, 'TESDA  ·  ICT SECTOR  ·  DAY 1 OF 15', { x: M, y: 1.75, w: 7, h: 0.35, fontFace: MONO, fontSize: 13, bold: true, color: C.accent6, charSpacing: 1 });
    const words = [['FaEye', 'WATCH'], ['FaMagnifyingGlass', 'VERIFY'], ['FaBullhorn', 'REPORT']];
    for (let i = 0; i < 3; i++) {
      const x = M + i * 2.05;
      d.card(s, x, 4.45, 1.85, 0.55, { fill: C.text2, line: C.accent6, flat: true, radius: 0.27 });
      await d.iconAt(s, words[i][0], x + 0.2, 4.59, 0.27, 'A9C6E8');
      d.text(s, words[i][1], { x: x + 0.6, y: 4.45, w: 1.2, h: 0.55, fontSize: 15, bold: true, color: C.background1, valign: 'middle', charSpacing: 1 });
    }
    s.addShape(S.OVAL, { x: M, y: 5.5, w: 0.95, h: 0.95, fill: { color: C.text2 }, line: { color: C.accent6, width: 1.5, dashType: 'dash' }, objectName: 'trainer-photo-placeholder' });
    d.text(s, 'PHOTO', { x: M, y: 5.5, w: 0.95, h: 0.95, align: 'center', valign: 'middle', fontSize: 10, color: C.accent6, bold: true });
    d.text(s, [
      { text: '[Trainer Name]', options: { bold: true, fontSize: 20, color: C.background1, breakLine: true } },
      { text: '[Training dates: Month DD – DD, YYYY]', options: { fontSize: 15, color: C.accent6 } },
    ], { x: M + 1.2, y: 5.55, w: 6.2, h: 0.9, valign: 'middle' });
  }

  // 2 — Meet your trainer and classmates (ICEBREAKER)
  {
    const s = d.add({ section: 'Welcome', tag: 'Welcome', cue: ICE, title: 'Meet Your Trainer and Classmates', time: '20 min',
      say: "Let me start, so you know who will be with you for the next 15 days. [Introduce yourself in about one minute: name, IT and security background, why you teach this, and how to reach you.] Now it is your turn. This is our first SOC habit: when a new analyst joins a shift, the team quickly learns who they are and what they can do. Look at the check-in card on the right. Type your four answers in the chat in one line, just like my example. I will call names from the participant list. When I call you, unmute and add one sentence about your answer if you like. Keep it short, about thirty seconds each. Locations are city or province only, never your home address.",
      ask: "After everyone has posted: 'Who else in this class shares a tech skill with you? Look at the chat and find one name.'",
      do: 'Run the icebreaker using the Day01_Icebreaker_Kit (Analyst Check-in). Paste the chat template from the kit, model your own answer first, then call names in participant-list order. Record answers on the Class Profile Board. Use the tech-skill column later to mix groups for Activity 1.3.' });
    d.card(s, M, 1.8, 4.3, 4.9, { fill: C.background2, flat: true });
    s.addShape(S.OVAL, { x: M + 1.4, y: 2.1, w: 1.5, h: 1.5, fill: { color: C.background1 }, line: { color: C.accent1, width: 1.5, dashType: 'dash' }, objectName: 'trainer-photo-placeholder' });
    await d.iconAt(s, 'FaUserTie', M + 1.82, 2.5, 0.66, '2E75B6');
    d.text(s, 'YOUR TRAINER', { x: M + 0.3, y: 3.8, w: 3.7, h: 0.3, align: 'center', fontFace: MONO, fontSize: 11, bold: true, color: C.accent1, charSpacing: 1 });
    d.text(s, '[Trainer Name]', { x: M + 0.3, y: 4.1, w: 3.7, h: 0.45, align: 'center', fontSize: 22, bold: true, color: C.text2, fontFace: '+mj-lt' });
    const rows = [['FaBriefcase', '[Background: IT / SOC experience]'], ['FaEnvelope', '[Contact channel]'], ['FaClock', '[Consultation hours]']];
    for (let i = 0; i < rows.length; i++) {
      await d.iconAt(s, rows[i][0], M + 0.45, 4.78 + i * 0.55, 0.28, '5B6B82');
      d.text(s, rows[i][1], { x: M + 0.9, y: 4.73 + i * 0.55, w: 3.2, h: 0.38, fontSize: 15, color: C.text1, valign: 'middle' });
    }
    // Analyst check-in card
    const bx = 5.25, bw = W - M - bx;
    d.card(s, bx, 1.8, bw, 4.9, { fill: C.background1, line: 'D5E0EE' });
    s.addShape(S.ROUNDED_RECTANGLE, { x: bx, y: 1.8, w: bw, h: 0.75, rectRadius: 0.12, fill: { color: C.text2 }, line: { type: 'none' }, objectName: 'badge-head' });
    s.addShape(S.RECTANGLE, { x: bx, y: 2.3, w: bw, h: 0.25, fill: { color: C.text2 }, line: { type: 'none' }, objectName: 'badge-head-square' });
    d.text(s, [{ text: 'ANALYST CHECK-IN', options: { bold: true, charSpacing: 1 } }, { text: '   ·   type in the Meet chat, one line', options: { color: C.accent6 } }], { x: bx + 0.35, y: 1.8, w: bw - 0.6, h: 0.75, fontSize: 15, color: C.background1, valign: 'middle', fontFace: MONO });
    const fields = [
      ['FaIdBadge', 'Name', 'As it appears on the Meet list'],
      ['FaLocationDot', 'Location', 'City or province only'],
      ['FaShieldHalved', 'Why cybersecurity?', 'One sentence is enough'],
      ['FaScrewdriverWrench', 'One tech skill you have', 'Anything counts: phones, Excel, PC builds'],
    ];
    for (let i = 0; i < 4; i++) {
      const y = 2.8 + i * 0.75;
      d.numberBadge(s, i + 1, bx + 0.35, y + 0.08, 0.45, C.accent2);
      await d.iconAt(s, fields[i][0], bx + 1.0, y + 0.13, 0.36, '1F3864');
      d.text(s, [{ text: fields[i][1], options: { bold: true, color: C.text2, fontSize: 19, breakLine: true } }, { text: fields[i][2], options: { color: C.accent5, fontSize: 14 } }], { x: bx + 1.55, y: y - 0.02, w: bw - 1.8, h: 0.7, valign: 'middle' });
    }
    s.addShape(S.ROUNDED_RECTANGLE, { x: bx + 0.35, y: 5.88, w: bw - 0.7, h: 0.55, rectRadius: 0.08, fill: { color: C.background2 }, line: { type: 'none' }, objectName: 'example-line' });
    d.text(s, [{ text: 'e.g.  ', options: { color: C.accent5, italic: true } }, { text: 'Ana Reyes | Laoag, Ilocos Norte | protect our family store online | builds PCs', options: { color: C.text2 } }], { x: bx + 0.5, y: 5.88, w: bw - 0.9, h: 0.55, fontFace: MONO, fontSize: 12.5, valign: 'middle' });
  }

  // 3 — What this program is about
  {
    const s = d.add({ section: 'The Program', tag: 'The program', title: 'What This Program Is About', time: '3 min',
      say: "This is a TESDA qualification under the ICT sector: Cyber Threat Monitoring Level I. It trains two core skills. First, monitoring and reporting cyber threats: watching alerts from security tools, checking them and reporting them correctly. Second, conducting vulnerability scanning: scanning an organization's computers for weaknesses, on schedule and with permission, and reporting what you find. These are entry-level jobs you can actually apply for: Cybersecurity Analyst Level 1 in a SOC, Cybersecurity Support Staff who keep the security tools running, and Cybersecurity Help Desk Staff who receive incident reports from users. Banks, BPOs, hospitals and managed security providers here in the Philippines hire for these roles. On the left are the five things you should be able to do by the end of this introduction.",
      ask: "Which of the three job roles sounds most like you right now, and why?" });
    d.text(s, 'BY THE END OF THIS SESSION YOU CAN', { x: M, y: 1.85, w: 6, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent1, charSpacing: 1 });
    const objs = ['Describe the program goal and the jobs it leads to', 'Explain our day: live mornings, self-paced afternoons', 'Explain how morning sessions are used', 'Follow Meet etiquette and good async work habits', 'Describe submissions, attendance and assessment'];
    objs.forEach((o, i) => {
      const y = 2.3 + i * 0.86;
      d.numberBadge(s, i + 1, M, y + 0.06, 0.5, C.text2);
      d.text(s, o, { x: M + 0.75, y, w: 4.95, h: 0.7, fontSize: 18, valign: 'middle' });
    });
    const px = 6.55, pw = W - M - px;
    d.card(s, px, 1.8, pw, 4.9, { fill: C.text2 });
    d.text(s, 'TESDA  ·  ICT SECTOR', { x: px + 0.4, y: 2.05, w: pw - 0.8, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent6, charSpacing: 1 });
    d.text(s, 'Cyber Threat Monitoring Level I', { x: px + 0.4, y: 2.35, w: pw - 0.8, h: 0.55, fontSize: 23, color: C.background1, fontFace: '+mj-lt' });
    const core = [['FaSatelliteDish','CS-ICT251101', 'Monitor and report cyber threats'], ['FaBug', 'CS-ICT251102', 'Conduct vulnerability scanning']];
    for (let i = 0; i < 2; i++) {
      const y = 3.1 + i * 0.95;
      s.addShape(S.ROUNDED_RECTANGLE, { x: px + 0.4, y, w: pw - 0.8, h: 0.8, rectRadius: 0.1, fill: { color: '2A4A7F' }, line: { type: 'none' }, objectName: 'core-tile' });
      await d.iconAt(s, core[i][0], px + 0.62, y + 0.2, 0.4, 'A9C6E8');
      d.text(s, [{ text: core[i][1], options: { fontFace: MONO, fontSize: 12, color: C.accent6, bold: true, breakLine: true } }, { text: core[i][2], options: { fontSize: 17, color: C.background1 } }], { x: px + 1.25, y, w: pw - 1.8, h: 0.8, valign: 'middle' });
    }
    d.text(s, 'JOBS IT PREPARES YOU FOR', { x: px + 0.4, y: 5.1, w: pw - 0.8, h: 0.3, fontFace: MONO, fontSize: 11, bold: true, color: C.accent6, charSpacing: 1 });
    const jobs = ['Cybersecurity Analyst (L1)', 'Support Staff', 'Help Desk Staff'];
    let jx = px + 0.4;
    const jw = [2.3, 1.38, 1.45];
    jobs.forEach((j, i) => {
      s.addShape(S.ROUNDED_RECTANGLE, { x: jx, y: 5.5, w: jw[i], h: 0.48, rectRadius: 0.24, fill: { color: C.background1 }, line: { type: 'none' }, objectName: 'job-chip' });
      d.text(s, j, { x: jx, y: 5.5, w: jw[i], h: 0.48, align: 'center', valign: 'middle', fontSize: 13, bold: true, color: C.text2 });
      jx += jw[i] + 0.1;
    });
  }

  // 4 — Blended delivery
  {
    const s = d.add({ section: 'How We Train', tag: 'How we train', title: 'Our Learning Format: Blended Delivery', time: '2 min',
      say: "Every training day has the same shape, and it is split at lunch. In the morning we are synchronous, which simply means live: all of us together on Google Meet at the same time. In the afternoon we are asynchronous, which means self-paced: you work on your own, at your workstation, on that day's activities. Why do it this way? Because a SOC job is learned by doing. New concepts need a trainer who can explain, demonstrate and answer questions on the spot. But skills need quiet, focused practice time, and you cannot get that while sitting in a lecture. So mornings give you guidance, afternoons give you practice.",
      ask: "In your own words, what does 'asynchronous' mean for your afternoon?" });
    const y = 1.85, h = 3.6, w2 = (W - 2 * M - 0.4) / 2;
    d.card(s, M, y, w2, h, { fill: C.background2, flat: true });
    d.card(s, M + w2 + 0.4, y, w2, h, { fill: C.text2, flat: true });
    await d.iconCircle(s, 'FaSun', M + 0.45, y + 0.45, 1.0, C.accent2);
    await d.iconCircle(s, 'FaLaptopCode', M + w2 + 0.85, y + 0.45, 1.0, C.accent1);
    d.text(s, [{ text: 'MORNING', options: { fontFace: MONO, bold: true, fontSize: 13, color: C.accent2, charSpacing: 1, breakLine: true } }, { text: 'Synchronous · live', options: { fontSize: 23, color: C.text2, fontFace: '+mj-lt' } }], { x: M + 1.7, y: y + 0.42, w: w2 - 1.9, h: 1.1, valign: 'middle' });
    d.text(s, [{ text: 'AFTERNOON', options: { fontFace: MONO, bold: true, fontSize: 13, color: C.accent6, charSpacing: 1, breakLine: true } }, { text: 'Asynchronous · self-paced', options: { fontSize: 23, color: C.background1, fontFace: '+mj-lt' } }], { x: M + w2 + 2.1, y: y + 0.42, w: w2 - 1.9, h: 1.1, valign: 'middle' });
    d.bullets(s, ['Together on Google Meet', 'Lesson, demonstration or guided work', 'Ask questions as they come up'], { x: M + 0.5, y: y + 1.85, w: w2 - 0.9, h: 1.5, fontSize: 19, color: C.text1 });
    d.bullets(s, ['On your own, at your workstation', "The day's Student Activities", 'Submit outputs by end of day'], { x: M + w2 + 0.9, y: y + 1.85, w: w2 - 0.9, h: 1.5, fontSize: 19, color: C.background1 });
    s.addShape(S.ROUNDED_RECTANGLE, { x: W / 2 - 0.62, y: y + h / 2 - 0.3, w: 1.24, h: 0.6, rectRadius: 0.3, fill: { color: C.background1 }, line: { color: C.accent5, width: 1 }, objectName: 'noon-marker' });
    d.text(s, '12:00 NN', { x: W / 2 - 0.62, y: y + h / 2 - 0.3, w: 1.24, h: 0.6, align: 'center', valign: 'middle', fontFace: MONO, fontSize: 14, bold: true, color: C.text2 });
    await d.iconAt(s, 'FaLightbulb', M, 5.85, 0.42, 'BF8F00');
    d.text(s, [{ text: 'Why blended?  ', options: { bold: true, color: C.text2 } }, { text: 'Live guidance when an idea is new, plus real hands-on time to practice it.' }], { x: M + 0.65, y: 5.75, w: 11, h: 0.62, fontSize: 20, valign: 'middle' });
  }

  // 5 — Mornings via Google Meet
  {
    const s = d.add({ section: 'How We Train', tag: 'How we train', title: 'Mornings: Synchronous Sessions via Google Meet', time: '3 min',
      say: "Our mornings happen on Google Meet, live with me and your classmates. I will use the morning in one of two ways. Option A: I introduce a new lesson and demonstrate it. You watch me do the task first, then you do it in the afternoon. Option B: guided activity work. Here we work on the activities together: I answer questions, we review outputs you submitted, and I help you through the steps that are difficult. Some days are a mix of both. One important point: attendance is checked in the morning session. If you are not in the Meet, you are marked absent, even if you submit your afternoon work.",
      ask: "If I say today is an Option B morning, what should you have ready before joining?" });
    const mx = M, my = 1.8, mw = 6.6, mh = 4.25;
    s.addShape(S.ROUNDED_RECTANGLE, { x: mx, y: my, w: mw, h: mh, rectRadius: 0.12, fill: { color: '202124' }, line: { type: 'none' }, shadow: require('./lib').shadow(), objectName: 'meet-window' });
    s.addShape(S.ROUNDED_RECTANGLE, { x: mx + 0.2, y: my + 0.2, w: 4.6, h: 3.05, rectRadius: 0.08, fill: { color: C.background1 }, line: { type: 'none' }, objectName: 'shared-screen' });
    d.text(s, 'Trainer is presenting', { x: mx + 0.4, y: my + 0.35, w: 4.2, h: 0.3, fontSize: 11, color: C.accent5, fontFace: MONO });
    s.addShape(S.RECTANGLE, { x: mx + 0.45, y: my + 0.8, w: 2.3, h: 0.22, fill: { color: C.text2 }, line: { type: 'none' }, objectName: 'mini-title' });
    [0, 1, 2].forEach((i) => s.addShape(S.RECTANGLE, { x: mx + 0.45, y: my + 1.25 + i * 0.35, w: 3.6 - i * 0.6, h: 0.13, fill: { color: 'C9D6E6' }, line: { type: 'none' }, objectName: 'mini-line' }));
    s.addShape(S.ROUNDED_RECTANGLE, { x: mx + 0.45, y: my + 2.35, w: 1.5, h: 0.6, rectRadius: 0.06, fill: { color: C.accent1 }, line: { type: 'none' }, objectName: 'mini-chart' });
    const people = [['JR', '548235'], ['AM', 'BF8F00'], ['KD', '2E75B6']];
    people.forEach((p, i) => {
      const ty = my + 0.2 + i * 1.04;
      s.addShape(S.ROUNDED_RECTANGLE, { x: mx + 4.95, y: ty, w: 1.45, h: 0.95, rectRadius: 0.08, fill: { color: '3C4043' }, line: { type: 'none' }, objectName: 'tile' });
      s.addShape(S.OVAL, { x: mx + 5.43, y: ty + 0.24, w: 0.48, h: 0.48, fill: { color: p[1] }, line: { type: 'none' }, objectName: 'avatar' });
      d.text(s, p[0], { x: mx + 5.43, y: ty + 0.24, w: 0.48, h: 0.48, align: 'center', valign: 'middle', fontSize: 12, bold: true, color: C.background1 });
    });
    const ctrls = [['FaMicrophoneSlash', '3C4043'], ['FaVideo', '3C4043'], ['FaHand', '3C4043'], ['FaMessage', '3C4043'], ['FaPhoneSlash', 'C0392B']];
    for (let i = 0; i < ctrls.length; i++) {
      const cx = mx + 1.7 + i * 0.68;
      s.addShape(S.OVAL, { x: cx, y: my + 3.47, w: 0.52, h: 0.52, fill: { color: ctrls[i][1] }, line: { type: 'none' }, objectName: 'meet-ctrl' });
      await d.iconAt(s, ctrls[i][0], cx + 0.14, my + 3.61, 0.24, 'FFFFFF');
    }
    s.addShape(S.ROUNDED_RECTANGLE, { x: mx, y: 6.2, w: mw, h: 0.5, rectRadius: 0.25, fill: { color: C.background2 }, line: { type: 'none' }, objectName: 'attendance-chip' });
    await d.iconAt(s, 'FaClipboardCheck', mx + 0.25, 6.3, 0.3, '548235');
    d.text(s, [{ text: 'Attendance is checked here', options: { bold: true, color: C.accent3 } }, { text: ', in the live morning session', options: { color: C.text1 } }], { x: mx + 0.7, y: 6.2, w: mw - 0.9, h: 0.5, fontSize: 16, valign: 'middle' });
    const ox = 7.6, ow = W - M - ox;
    const opts = [['A', 'New lesson', 'Trainer introduces and demonstrates a new lesson', 'FaChalkboardUser'], ['B', 'Guided activity work', 'Q&A, review of your outputs, help on difficult steps', 'FaPeopleGroup']];
    for (let i = 0; i < 2; i++) {
      const y = 1.8 + i * 2.5;
      d.card(s, ox, y, ow, 2.2, { fill: C.background1, line: 'D5E0EE' });
      await d.iconCircle(s, opts[i][3], ox + 0.3, y + 0.3, 0.75, i ? C.accent3 : C.accent1);
      d.text(s, 'OPTION ' + opts[i][0], { x: ox + 1.25, y: y + 0.3, w: ow - 1.5, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: i ? C.accent3 : C.accent1, charSpacing: 1 });
      d.text(s, opts[i][1], { x: ox + 1.25, y: y + 0.6, w: ow - 1.5, h: 0.45, fontSize: 22, color: C.text2, fontFace: '+mj-lt' });
      d.text(s, opts[i][2], { x: ox + 0.3, y: y + 1.25, w: ow - 0.6, h: 0.8, fontSize: 17, color: C.text1 });
    }
  }

  // 6 — Afternoons
  {
    const s = d.add({ section: 'How We Train', tag: 'How we train', title: 'Afternoons: Fully Asynchronous Activity Work', time: '3 min',
      say: "After lunch you are on your own, but not alone. You will open that day's Student Activities and work through them in order. The Student Handout is your reference, and the assets folder holds the lab files the activities need, like sample logs or scripts. When you finish the activities, answer the Self-Check and write your Reflection, then submit your outputs the way I will show you shortly. On the right is your actual afternoon for today. Notice that each activity has a time allotment. Activity 1.3 is a group activity, so I will form your groups before the morning ends. Plan your afternoon so you finish before the deadline.",
      ask: "Looking at today's tracker, which activity needs a partner and which needs a group?" });
    const steps = [['FaFileLines', 'Work through the Student Activities', 'In order, one at a time'], ['FaBookOpen', 'Use the Handout and the assets folder', 'Reference notes and lab files'], ['FaCircleCheck', 'Complete the Self-Check and Reflection', 'Check what you learned today'], ['FaPaperPlane', 'Submit your outputs as instructed', 'Before the end-of-day deadline']];
    for (let i = 0; i < 4; i++) {
      const y = 1.85 + i * 1.18;
      await d.iconCircle(s, steps[i][0], M, y, 0.8, C.text2);
      d.text(s, [{ text: steps[i][1], options: { bold: true, fontSize: 19, color: C.text2, breakLine: true } }, { text: steps[i][2], options: { fontSize: 15, color: C.accent5 } }], { x: M + 1.05, y: y - 0.05, w: 5.4, h: 0.9, valign: 'middle' });
    }
    const tx = 7.3, tw = W - M - tx;
    d.card(s, tx, 1.8, tw, 4.9, { fill: C.background2, flat: true });
    d.text(s, "TODAY'S AFTERNOON TRACKER", { x: tx + 0.35, y: 2.0, w: tw - 0.7, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent1, charSpacing: 1 });
    const acts = [['1.1', 'CIA Triad Scenario Analysis', 'Individual', '45 min'], ['1.2', 'Threat, Vulnerability, Risk', 'Pair', '30 min'], ['1.3', 'SOC Roles and Code of Conduct', 'Group of 4–5', '60 min'], ['1.4', 'Workstation and OSH Check', 'Individual', '30 min'], ['SC', 'Self-Check and Reflection', 'Individual', 'last']];
    acts.forEach((a, i) => {
      const y = 2.45 + i * 0.82;
      s.addShape(S.ROUNDED_RECTANGLE, { x: tx + 0.3, y, w: tw - 0.6, h: 0.7, rectRadius: 0.08, fill: { color: C.background1 }, line: { type: 'none' }, objectName: 'tracker-row' });
      s.addShape(S.RECTANGLE, { x: tx + 0.5, y: y + 0.22, w: 0.26, h: 0.26, fill: { color: C.background1 }, line: { color: C.accent5, width: 1.25 }, objectName: 'checkbox' });
      d.text(s, [{ text: a[0] + '  ', options: { fontFace: MONO, bold: true, color: C.accent1 } }, { text: a[1], options: { color: C.text2, bold: true } }], { x: tx + 0.95, y: y + 0.04, w: tw - 2.05, h: 0.36, fontSize: 14, valign: 'middle' });
      d.text(s, a[2], { x: tx + 0.95, y: y + 0.36, w: tw - 2.5, h: 0.3, fontSize: 12.5, color: C.accent5, valign: 'middle' });
      d.text(s, a[3], { x: tx + tw - 1.25, y, w: 0.8, h: 0.7, fontSize: 14, bold: true, color: C.text2, align: 'right', valign: 'middle', fontFace: MONO });
    });
  }

  // 7 — A typical training day
  {
    const s = d.add({ section: 'How We Train', tag: 'Daily routine', title: 'A Typical Training Day', time: '2 min',
      say: "Here is the rhythm of every training day, from the night before until the next morning. Before the session, download the day's folder and skim the handout, even just ten minutes, so the lesson is not completely new. In the morning, join the live session on time. In the afternoon, do the activities. At the end of the day, submit your outputs and your reflection. And the next morning, we often start by reviewing those outputs live, so come ready to explain your answers. Notice the cycle: the review of today's work is part of tomorrow's session. [Fill in the times that apply to your class.]",
      ask: "What are the two things you do before the morning session starts?",
      do: 'Replace the [__:__] placeholders with your class schedule before presenting.' });
    const steps = [['FaDownload', 'Before session', 'Download the day folder; skim the Handout'], ['FaVideo', 'Morning live session', 'Lesson, demo or guided work on Meet'], ['FaLaptopCode', 'Afternoon activities', 'Student Activities and Self-Check'], ['FaUpload', 'End-of-day submission', 'Outputs and Reflection'], ['FaRotate', 'Next-morning review', 'Outputs discussed live']];
    const n = steps.length, gap = (W - 2 * M) / n, cy = 2.55;
    s.addShape(S.LINE, { x: M + gap / 2, y: cy + 0.45, w: gap * (n - 1), h: 0, line: { color: C.accent6, width: 3 }, objectName: 'timeline' });
    for (let i = 0; i < n; i++) {
      const cx = M + gap * i + gap / 2;
      await d.iconCircle(s, steps[i][0], cx - 0.45, cy, 0.9, i === 1 ? C.accent2 : C.text2);
      d.text(s, String(i + 1).padStart(2, '0'), { x: cx - 0.9, y: 1.95, w: 1.8, h: 0.4, align: 'center', fontFace: MONO, fontSize: 16, bold: true, color: C.accent1 });
      d.text(s, steps[i][1], { x: cx - 1.15, y: 3.7, w: 2.3, h: 0.8, align: 'center', valign: 'top', fontSize: 19, bold: true, color: C.text2 });
      d.text(s, steps[i][2], { x: cx - 1.15, y: 4.55, w: 2.3, h: 0.8, align: 'center', fontSize: 15, color: C.accent5 });
      s.addShape(S.ROUNDED_RECTANGLE, { x: cx - 0.7, y: 5.7, w: 1.4, h: 0.45, rectRadius: 0.22, fill: { color: C.background2 }, line: { color: C.accent6, width: 1, dashType: 'dash' }, objectName: 'time-placeholder' });
      d.text(s, '[__:__]', { x: cx - 0.7, y: 5.7, w: 1.4, h: 0.45, align: 'center', valign: 'middle', fontFace: MONO, fontSize: 14, color: C.accent2, bold: true });
    }
  }

  // 8 — Daily learning kit
  {
    const s = d.add({ section: 'How We Train', tag: 'Daily routine', title: 'Your Daily Learning Kit', time: '3 min',
      say: "Every day comes as one folder, and every folder looks the same. Here is the Day 2 folder as an example, because it has everything. The Student Handout is what you read: the knowledge. The Student Activities is what you do: the tasks, the work space and the Self-Check. Both come in Word and PDF. Use Word if you will type your answers, PDF if you will print or just read. The assets folder holds the lab files the activities ask for. On Day 2 that is a network diagram, a web server log and a small Python script. Today's Day 1 folder has no assets folder, because today's activities are worksheets only. Finally, the presentation is these slides.",
      ask: "Which file would you open if an activity says 'Open assets/web_access.log'?" });
    const fx = M, fy = 1.8, fw = 7.0, fh = 4.9;
    d.card(s, fx, fy, fw, fh, { fill: C.background1, line: 'D5E0EE' });
    s.addShape(S.ROUNDED_RECTANGLE, { x: fx + 0.25, y: fy + 0.25, w: fw - 0.5, h: 0.5, rectRadius: 0.08, fill: { color: C.background2 }, line: { type: 'none' }, objectName: 'path-bar' });
    await d.iconAt(s, 'FaFolderOpen', fx + 0.4, fy + 0.35, 0.3, 'BF8F00');
    d.text(s, 'Training  ›  Day_02_Computing_and_Network_Foundations', { x: fx + 0.85, y: fy + 0.25, w: fw - 1.2, h: 0.5, fontFace: MONO, fontSize: 12.5, color: C.text2, valign: 'middle' });
    const files = [
      [0, 'FaFolder', 'BF8F00', 'assets', 'Lab files'],
      [1, 'FaFileLines', '5B6B82', 'lab_network_topology.txt', ''],
      [1, 'FaFileCode', '5B6B82', 'log_counter.py', ''],
      [1, 'FaFileLines', '5B6B82', 'web_access.log', ''],
      [0, 'FaFileWord', '2E75B6', 'Day02_Student_Activities.docx', 'Do'],
      [0, 'FaFilePdf', 'C0392B', 'Day02_Student_Activities.pdf', 'Do'],
      [0, 'FaFileWord', '2E75B6', 'Day02_Student_Handout.docx', 'Read'],
      [0, 'FaFilePdf', 'C0392B', 'Day02_Student_Handout.pdf', 'Read'],
      [0, 'FaFilePowerpoint', 'BF8F00', 'Day02_Presentation.pptx', 'Slides'],
    ];
    for (let i = 0; i < files.length; i++) {
      const [ind, ic, col, name] = files[i];
      const y = fy + 0.95 + i * 0.42;
      await d.iconAt(s, ic, fx + 0.45 + ind * 0.45, y + 0.05, 0.27, col);
      d.text(s, name, { x: fx + 0.9 + ind * 0.45, y, w: 5, h: 0.37, fontFace: MONO, fontSize: 13.5, color: C.text1, valign: 'middle' });
    }
    const lx = 8.0, lw = W - M - lx;
    const legend = [['FaBookOpen', 'Student Handout', 'Read it: the knowledge for the day', C.accent1], ['FaPenToSquare', 'Student Activities', 'Do it: tasks, work space, Self-Check', C.text2], ['FaFolder', 'assets folder', 'Lab files the activities ask for', C.accent2], ['FaDisplay', 'Presentation', 'The morning slides', C.accent5]];
    for (let i = 0; i < 4; i++) {
      const y = 1.85 + i * 1.2;
      await d.iconCircle(s, legend[i][0], lx, y, 0.75, legend[i][3]);
      d.text(s, [{ text: legend[i][1], options: { bold: true, fontSize: 19, color: C.text2, breakLine: true } }, { text: legend[i][2], options: { fontSize: 15, color: C.accent5 } }], { x: lx + 0.95, y: y - 0.05, w: lw - 0.95, h: 0.85, valign: 'middle' });
    }
  }

  // 9 — Google Meet etiquette
  {
    const s = d.add({ section: 'Ground Rules', tag: 'Ground rules', title: 'Google Meet Etiquette', time: '3 min',
      say: "Four habits for our live sessions. One: join five minutes early using your registered name, so attendance is easy and I know who is who. Two: stay muted unless you are speaking. To ask a question, use the raise-hand button or type in the chat. Three: turn on your camera when I ask, for attendance, presentations and oral questioning. Four, and this is a security habit: do not record or share our sessions, links or screenshots without permission. And never share a screen that shows passwords, personal data or confidential lab information. In a real SOC, one careless screen share can leak client data.",
      ask: "You want to ask a question while I am talking. What are your two options?" });
    const cards = [['FaClock', 'Join early', 'Five minutes before start, with your registered name'], ['FaMicrophoneSlash', 'Mute unless speaking', 'Raise your hand or use the chat to ask'], ['FaVideo', 'Camera on when requested', 'Attendance, presentations, oral questions'], ['FaBan', 'Never share without permission', 'No recordings, links or sensitive screens']];
    const cw = (W - 2 * M - 0.4) / 2, ch = 1.7;
    for (let i = 0; i < 4; i++) {
      const x = M + (i % 2) * (cw + 0.4), y = 1.8 + Math.floor(i / 2) * (ch + 0.3);
      d.card(s, x, y, cw, ch, { fill: C.background2, flat: true });
      await d.iconCircle(s, cards[i][0], x + 0.35, y + 0.42, 0.85, i === 3 ? C.accent4 : C.text2);
      d.text(s, [{ text: cards[i][1], options: { bold: true, fontSize: 21, color: C.text2, breakLine: true } }, { text: cards[i][2], options: { fontSize: 16, color: C.text1 } }], { x: x + 1.45, y: y + 0.2, w: cw - 1.7, h: ch - 0.4, valign: 'middle' });
    }
    const bw = 4.6, bx = (W - bw) / 2, by = 5.85;
    s.addShape(S.ROUNDED_RECTANGLE, { x: bx, y: by, w: bw, h: 0.8, rectRadius: 0.4, fill: { color: '202124' }, line: { type: 'none' }, objectName: 'meet-bar' });
    const ctrls = [['FaMicrophoneSlash', 'C0392B'], ['FaVideo', '3C4043'], ['FaHand', 'BF8F00'], ['FaMessage', '3C4043'], ['FaDisplay', '3C4043']];
    for (let i = 0; i < ctrls.length; i++) {
      const cx = bx + 0.35 + i * 0.8;
      s.addShape(S.OVAL, { x: cx, y: by + 0.12, w: 0.56, h: 0.56, fill: { color: ctrls[i][1] }, line: { type: 'none' }, objectName: 'meet-ctrl' });
      await d.iconAt(s, ctrls[i][0], cx + 0.15, by + 0.27, 0.26, 'FFFFFF');
    }
  }

  // 10 — Succeeding in async work
  {
    const s = d.add({ section: 'Ground Rules', tag: 'Ground rules', title: 'Succeeding in Asynchronous Work', time: '3 min',
      say: "Working alone in the afternoon is a skill in itself, and SOC analysts need it, because many tasks are done alone on a night shift. Set a schedule and follow each activity's time allotment, so one hard activity does not eat your whole afternoon. Read the full instructions and check the required assets before you start. If you get stuck, do not freeze for an hour. Write down the activity and the step number, describe what happened, move on to the next task, and raise it the next morning or in our class channel. Finally, your output must be your own work. In group activities, show what each member contributed.",
      ask: "You are stuck on step 3 of an activity at 2 PM. What exactly do you do?" });
    const tips = [['FaCalendarCheck', 'Set a schedule', "Follow each activity's time allotment"], ['FaListCheck', 'Read first, then start', 'Check the instructions and required assets'], ['FaUserCheck', 'Your own work', "Group outputs show each member's part"]];
    for (let i = 0; i < 3; i++) {
      const y = 1.9 + i * 1.5;
      await d.iconCircle(s, tips[i][0], M, y, 0.85, C.text2);
      d.text(s, [{ text: tips[i][1], options: { bold: true, fontSize: 21, color: C.text2, breakLine: true } }, { text: tips[i][2], options: { fontSize: 17, color: C.accent5 } }], { x: M + 1.1, y: y - 0.05, w: 5.2, h: 0.95, valign: 'middle' });
    }
    const px = 7.0, pw = W - M - px;
    d.card(s, px, 1.8, pw, 4.9, { fill: C.background2, flat: true });
    await d.iconAt(s, 'FaCircleQuestion', px + 0.35, 2.05, 0.4, 'BF8F00');
    d.text(s, 'STUCK?  DO THIS', { x: px + 0.9, y: 2.03, w: pw - 1.2, h: 0.45, fontFace: MONO, fontSize: 15, bold: true, color: C.accent2, charSpacing: 1, valign: 'middle' });
    const flow = ['Note the activity and step number', 'Move on to the next task', 'Raise it next morning or in the class channel'];
    flow.forEach((f, i) => {
      const y = 2.75 + i * 0.95;
      d.numberBadge(s, i + 1, px + 0.35, y + 0.08, 0.5, C.accent2);
      d.text(s, f, { x: px + 1.05, y, w: pw - 1.35, h: 0.66, fontSize: 18, color: C.text2, valign: 'middle' });
      if (i < 2) s.addShape(S.LINE, { x: px + 0.6, y: y + 0.62, w: 0, h: 0.38, line: { color: C.accent2, width: 1.5, dashType: 'dash' }, objectName: 'flow-link' });
    });
    s.addShape(S.ROUNDED_RECTANGLE, { x: px + 0.35, y: 5.65, w: pw - 0.7, h: 0.8, rectRadius: 0.08, fill: { color: C.background1 }, line: { type: 'none' }, objectName: 'note-example' });
    d.text(s, [{ text: 'my note: ', options: { color: C.accent5, italic: true } }, { text: 'Act 2.1 step 3 — "ss -tunap" shows no process names', options: { color: C.text2 } }], { x: px + 0.5, y: 5.65, w: pw - 1.0, h: 0.8, fontFace: MONO, fontSize: 12.5, valign: 'middle' });
  }

  // 11 — Submissions, attendance, communication
  {
    const s = d.add({ section: 'Ground Rules', tag: 'Ground rules', title: 'Submissions, Attendance and Communication', time: '3 min',
      say: "Three practical things you must get right from day one. First, where to submit. [Name the channel or folder, for example the Google Classroom assignment for each day.] Use the file name format I give you so your work does not get lost. Second, the deadline: outputs are due at the end of each training day. [State the exact time.] Late or missing outputs can make an activity 'Not Yet Competent'. Third, our official channel for questions and announcements. [Name it.] Please do not message me on five different apps; use one channel so nothing is missed. And remember, attendance is taken live in the morning session.",
      ask: "Where do you submit, and by what time? Someone say it back to me.",
      do: 'Replace the amber [ ] placeholders with your submission channel, deadline time and official communication channel before presenting.' });
    const rows = [['FaInbox', 'WHERE TO SUBMIT', '[Channel or folder, e.g., Google Classroom: Day 1 assignment]', true], ['FaHourglassHalf', 'DEADLINE', '[__:__ PM] at the end of each training day', true], ['FaComments', 'QUESTIONS AND ANNOUNCEMENTS', '[Official class channel]', true], ['FaClipboardCheck', 'ATTENDANCE', 'Checked live during the morning Google Meet session', false]];
    for (let i = 0; i < 4; i++) {
      const y = 1.8 + i * 1.22;
      await d.iconCircle(s, rows[i][0], M, y + 0.12, 0.8, rows[i][3] ? C.text2 : C.accent3);
      d.text(s, rows[i][1], { x: M + 1.05, y: y + 0.05, w: 4, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent1, charSpacing: 1 });
      s.addShape(S.ROUNDED_RECTANGLE, { x: M + 1.05, y: y + 0.38, w: W - 2 * M - 1.05, h: 0.62, rectRadius: 0.08, fill: { color: rows[i][3] ? 'FFFBEF' : C.background2 }, line: rows[i][3] ? { color: C.accent2, width: 1, dashType: 'dash' } : { type: 'none' }, objectName: 'form-field' });
      d.text(s, rows[i][2], { x: M + 1.3, y: y + 0.38, w: W - 2 * M - 1.5, h: 0.62, fontSize: 18, color: rows[i][3] ? C.accent2 : C.text2, bold: !rows[i][3], valign: 'middle' });
    }
  }

  // 12 — How you will be assessed
  {
    const s = d.add({ section: 'Assessment', tag: 'Assessment', title: 'How You Will Be Assessed', time: '3 min',
      say: "This is Competency-Based Training. There is no class ranking and no curve. For each competency you are either Competent, meaning you performed all the critical parts to the workplace standard, or Not Yet Competent, which simply means you need more practice, and you will get another chance. Your evidence builds up every day: your activity outputs, your self-checks, and the demonstrations you do. At the end, the final assessment uses three methods from the Competency Standards: a written test, a demonstration with oral questioning, where you do the task and explain your decisions, and an interview. So your daily outputs are not homework; they are your preparation.",
      ask: "Is 'Not Yet Competent' a failing grade? What does it actually mean?" });
    const cw = (W - 2 * M - 0.9) / 3;
    const cols = [M, M + cw + 0.45, M + 2 * (cw + 0.45)];
    d.card(s, cols[0], 1.8, cw, 4.9, { fill: C.background2, flat: true });
    d.text(s, 'TWO POSSIBLE RESULTS', { x: cols[0] + 0.3, y: 2.0, w: cw - 0.6, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent1, charSpacing: 1 });
    const res = [['C', 'Competent', 'All critical aspects done to standard', C.accent3], ['NYC', 'Not Yet Competent', 'More practice, then another chance', C.accent2]];
    res.forEach((r, i) => {
      const y = 2.55 + i * 1.95;
      s.addShape(S.OVAL, { x: cols[0] + 0.3, y, w: 1.05, h: 1.05, fill: { color: r[3] }, line: { type: 'none' }, objectName: 'result-badge' });
      d.text(s, r[0], { x: cols[0] + 0.3, y, w: 1.05, h: 1.05, align: 'center', valign: 'middle', fontSize: r[0].length > 1 ? 20 : 30, bold: true, color: C.background1, fontFace: '+mj-lt' });
      d.text(s, [{ text: r[1], options: { bold: true, fontSize: 19, color: C.text2, breakLine: true } }, { text: r[2], options: { fontSize: 15, color: C.accent5 } }], { x: cols[0] + 1.5, y: y - 0.15, w: cw - 1.7, h: 1.35, valign: 'middle' });
    });
    d.card(s, cols[1], 1.8, cw, 4.9, { fill: C.background1, line: 'D5E0EE' });
    d.text(s, 'EVIDENCE YOU BUILD DAILY', { x: cols[1] + 0.3, y: 2.0, w: cw - 0.6, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent1, charSpacing: 1 });
    const ev = [['FaFileCircleCheck', 'Activity outputs'], ['FaListCheck', 'Self-checks'], ['FaPersonChalkboard', 'Demonstrations']];
    for (let i = 0; i < 3; i++) {
      const y = 2.6 + i * 1.3;
      await d.iconCircle(s, ev[i][0], cols[1] + 0.35, y, 0.85, C.text2);
      d.text(s, ev[i][1], { x: cols[1] + 1.4, y, w: cw - 1.6, h: 0.85, fontSize: 20, bold: true, color: C.text2, valign: 'middle' });
    }
    d.card(s, cols[2], 1.8, cw, 4.9, { fill: C.text2 });
    d.text(s, 'FINAL ASSESSMENT', { x: cols[2] + 0.3, y: 2.0, w: cw - 0.6, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent6, charSpacing: 1 });
    const fin = [['FaFilePen', 'Written test'], ['FaChalkboardUser', 'Demonstration with oral questioning'], ['FaComments', 'Interview']];
    for (let i = 0; i < 3; i++) {
      const y = 2.6 + i * 1.3;
      await d.iconCircle(s, fin[i][0], cols[2] + 0.35, y, 0.85, C.accent1);
      d.text(s, fin[i][1], { x: cols[2] + 1.4, y, w: cw - 1.6, h: 0.85, fontSize: 19, bold: true, color: C.background1, valign: 'middle' });
    }
  }

  // 13 — 15-day roadmap
  {
    const s = d.add({ section: 'Assessment', tag: 'Roadmap', title: 'The 15-Day Roadmap', time: '2 min',
      say: "Here is the whole journey. Days 1 to 4 are Foundations: today's orientation, then computing and networks, the threat landscape, and security tools and logs. Days 5 to 10 are the heart of the job, Monitor and Report Cyber Threats: checking alerts, triage and ticketing, checking that security solutions are healthy, manual verification, follow-up and escalation, and reporting. Days 11 to 14 cover Vulnerability Scanning: scheduling scans, running them on authorized assets and writing scan reports. Day 15 brings it all together in an integrated simulation and your assessment. You are here, at Day 1. Every day builds on the one before it, so try not to miss any.",
      ask: "Which block of days do you think will be the most challenging for you?" });
    const groups = [[1, 4, 'Foundations', C.accent1], [5, 10, 'Monitor and Report Cyber Threats', C.text2], [11, 14, 'Vulnerability Scanning', C.accent3], [15, 15, 'Simulation and Assessment', C.accent2]];
    // Day 15 gets a double-width column so its label fits
    const x0 = M, step = (W - 2 * M) / 16, dy = 3.75;
    const colX = (k) => x0 + (k - 1) * step;                 // left edge of day k's column
    const colW = (k) => (k === 15 ? 2 * step : step);
    const cxOf = (k) => colX(k) + colW(k) / 2;
    s.addShape(S.LINE, { x: cxOf(1), y: dy + 0.3, w: cxOf(15) - cxOf(1), h: 0, line: { color: 'C9D6E6', width: 4 }, objectName: 'road' });
    for (const [a, b, label, col] of groups) {
      const gx = colX(a) + 0.05, gw = colX(b) + colW(b) - colX(a) - 0.1;
      s.addShape(S.ROUNDED_RECTANGLE, { x: gx, y: 2.2, w: gw, h: 1.15, rectRadius: 0.1, fill: { color: col }, line: { type: 'none' }, objectName: 'phase' });
      d.text(s, [{ text: a === b ? `DAY ${a}` : `DAYS ${a}–${b}`, options: { fontFace: MONO, fontSize: 11, bold: true, color: C.background1, breakLine: true, charSpacing: 1 } }, { text: label, options: { fontSize: a === b ? 13 : 16, bold: true, color: C.background1 } }], { x: gx + 0.08, y: 2.2, w: gw - 0.16, h: 1.15, valign: 'middle', align: 'center' });
      for (let k = a; k <= b; k++) {
        const cx = cxOf(k);
        s.addShape(S.OVAL, { x: cx - 0.3, y: dy, w: 0.6, h: 0.6, fill: { color: k === 1 ? C.accent2 : C.background1 }, line: { color: col, width: 2.5 }, objectName: 'day-dot' });
        d.text(s, String(k), { x: cx - 0.3, y: dy, w: 0.6, h: 0.6, align: 'center', valign: 'middle', fontSize: 15, bold: true, color: k === 1 ? C.background1 : C.text2 });
      }
    }
    const hx = cxOf(1);
    s.addShape(S.ISOSCELES_TRIANGLE, { x: hx - 0.15, y: 4.5, w: 0.3, h: 0.22, fill: { color: C.accent2 }, line: { type: 'none' }, objectName: 'here-pointer' });
    s.addShape(S.ROUNDED_RECTANGLE, { x: hx - 0.35, y: 4.72, w: 1.9, h: 0.48, rectRadius: 0.24, fill: { color: C.accent2 }, line: { type: 'none' }, objectName: 'here-chip' });
    d.text(s, 'YOU ARE HERE', { x: hx - 0.35, y: 4.72, w: 1.9, h: 0.48, align: 'center', valign: 'middle', fontFace: MONO, fontSize: 12, bold: true, color: C.background1, charSpacing: 1 });
    const units = [[1, 4, 'Orientation, computing and networks, threats, tools and logs'], [5, 10, 'CS-ICT251101'], [11, 14, 'CS-ICT251102'], [15, 15, 'Integrated simulation']];
    for (const [a, b, t] of units) {
      const gx = colX(a), gw = colX(b) + colW(b) - colX(a);
      d.text(s, t, { x: gx + 0.08, y: 5.5, w: gw - 0.16, h: 0.8, align: a === 1 ? 'left' : 'center', fontSize: 13, color: C.accent5, fontFace: (a === 1 || a === 15) ? undefined : MONO, bold: !(a === 1 || a === 15) });
    }
  }

  // 14 — Lab rules, ethics, wellness
  {
    const s = d.add({ section: 'Assessment', tag: 'Ground rules', title: 'Lab Rules, Ethics and Wellness', time: '3 min',
      say: "Three commitments before we start the real work. Lab rules: you work only on the lab machines, virtual machines and files I provide. Never scan, probe or test any system outside our authorized training network, not even your school's or your barkada's Wi-Fi. That can be a crime under the Cybercrime Prevention Act. Confidentiality: our sample logs contain fake names and addresses, but treat them as if they belonged to a real client. That is the Data Privacy Act habit you will need at work. And wellness: SOC work means long screen time. Follow the 20-20-20 rule, keep a good posture, and rest between sessions.",
      ask: "Your friend asks you to 'test' the security of their shop's Wi-Fi this weekend. What do you say?" });
    const cw = (W - 2 * M - 0.8) / 3;
    const cols = [['FaComputer', 'Lab rules', ['Authorized lab machines and files only', 'Never scan outside the training network'], C.text2], ['FaUserShield', 'Confidentiality', ['Treat sample data as real client data', 'Data Privacy Act (RA 10173) applies'], C.accent1], ['FaEye', 'Wellness', null, C.accent3]];
    for (let i = 0; i < 3; i++) {
      const x = M + i * (cw + 0.4);
      d.card(s, x, 1.8, cw, 4.9, { fill: C.background2, flat: true });
      await d.iconCircle(s, cols[i][0], x + 0.35, 2.1, 0.9, cols[i][3]);
      d.text(s, cols[i][1], { x: x + 1.45, y: 2.1, w: cw - 1.6, h: 0.9, fontSize: 21, color: C.text2, valign: 'middle', fontFace: '+mj-lt' });
      if (cols[i][2]) {
        d.bullets(s, cols[i][2], { x: x + 0.35, y: 3.35, w: cw - 0.6, h: 2.4, fontSize: 19, gap: 14 });
        d.text(s, i === 0 ? 'RA 10175: unauthorized access is a crime' : 'Look only at the data your task needs', { x: x + 0.35, y: 5.85, w: cw - 0.6, h: 0.65, fontSize: 15, color: C.accent5, italic: true });
      } else {
        const nums = [['20', 'min', 'of screen work'], ['20', 'ft', 'look far away'], ['20', 'sec', 'rest your eyes']];
        nums.forEach((nn, k) => {
          const y = 3.3 + k * 0.82;
          d.text(s, [{ text: nn[0], options: { fontSize: 34, bold: true, color: C.accent3, fontFace: '+mj-lt' } }, { text: ' ' + nn[1], options: { fontSize: 17, bold: true, color: C.accent3 } }], { x: x + 0.35, y, w: 1.75, h: 0.72, valign: 'middle' });
          d.text(s, nn[2], { x: x + 2.05, y, w: cw - 2.2, h: 0.72, fontSize: 17, color: C.text1, valign: 'middle' });
        });
        d.text(s, 'Plus: good posture and real rest between sessions', { x: x + 0.35, y: 5.85, w: cw - 0.6, h: 0.65, fontSize: 15, color: C.accent5, italic: true });
      }
    }
  }

  // 15 — Ready to start (POLL)
  {
    const s = d.add({ layout: 'DARK_CLOSE', section: 'Close', tag: 'Ready', cue: POLL, title: "Ready to Start! Today's Plan and Q&A", time: '5 min',
      say: "That's how our program works. Here is the rest of today. This morning, after a short break, we start the Day 1 lesson: Orientation and Cybersecurity Foundations. You will meet the qualification in detail, the CIA triad, the SOC, and your legal duties. This afternoon you will do Day 1 Activities 1.1 to 1.4 on your own, plus the Self-Check. Before the break, a quick poll so I can pace this class correctly. In the chat, type a number from one to five: how confident are you with computers? One means you are just starting; five means you are the one who fixes everyone's laptop at home. There is no wrong answer. Then let's take your questions.",
      ask: "Any questions about the schedule, submissions or the Meet rules before we begin?",
      do: 'Read out the spread of poll answers (how many 1–2s vs 4–5s) and note it on the Class Profile Board; pair low and high scorers in Activity 1.2.' });
    const plan = [['FaSun', 'THIS MORNING', 'Day 1 lesson: Orientation and Cybersecurity Foundations'], ['FaLaptopCode', 'THIS AFTERNOON', 'Day 1 Activities 1.1–1.4 and Self-Check (asynchronous)'], ['FaCircleQuestion', 'NOW', 'Open Q&A: schedule, submissions, Meet rules']];
    for (let i = 0; i < 3; i++) {
      const y = 1.95 + i * 1.5;
      await d.iconCircle(s, plan[i][0], M, y, 0.9, i === 0 ? C.accent2 : C.accent1);
      d.text(s, [{ text: plan[i][1], options: { fontFace: MONO, fontSize: 12, bold: true, color: C.accent6, charSpacing: 1, breakLine: true } }, { text: plan[i][2], options: { fontSize: 20, color: C.background1 } }], { x: M + 1.15, y: y - 0.1, w: 5.6, h: 1.1, valign: 'middle' });
    }
    const px = 7.35, pw = W - M - px;
    d.card(s, px, 1.8, pw, 4.9, { fill: C.background1 });
    d.text(s, 'QUICK POLL  ·  TYPE IN CHAT', { x: px + 0.4, y: 2.05, w: pw - 0.8, h: 0.3, fontFace: MONO, fontSize: 12, bold: true, color: C.accent1, charSpacing: 1 });
    d.text(s, 'How confident are you with computers?', { x: px + 0.4, y: 2.45, w: pw - 0.8, h: 1.0, fontSize: 25, color: C.text2, fontFace: '+mj-lt' });
    const sw = (pw - 0.8) / 5;
    for (let k = 1; k <= 5; k++) {
      const cx = px + 0.4 + (k - 1) * sw + sw / 2;
      const shade = ['A9C6E8', '8FB4DC', '5B8FC7', '2E75B6', '1F3864'][k - 1];
      s.addShape(S.OVAL, { x: cx - 0.42, y: 3.85, w: 0.84, h: 0.84, fill: { color: shade }, line: { type: 'none' }, objectName: 'scale-dot' });
      d.text(s, String(k), { x: cx - 0.42, y: 3.85, w: 0.84, h: 0.84, align: 'center', valign: 'middle', fontSize: 24, bold: true, color: k < 3 ? C.text2 : C.background1 });
    }
    d.text(s, [{ text: '1', options: { bold: true } }, { text: ' = just starting' }], { x: px + 0.4, y: 4.95, w: 2.4, h: 0.4, fontSize: 15, color: C.accent5 });
    d.text(s, [{ text: '5', options: { bold: true } }, { text: " = I fix everyone's laptop" }], { x: px + pw - 3.4, y: 4.95, w: 3.0, h: 0.4, fontSize: 15, color: C.accent5, align: 'right' });
    s.addShape(S.ROUNDED_RECTANGLE, { x: px + 0.4, y: 5.65, w: pw - 0.8, h: 0.65, rectRadius: 0.08, fill: { color: C.background2 }, line: { type: 'none' }, objectName: 'chat-example' });
    d.text(s, [{ text: 'chat › ', options: { color: C.accent5 } }, { text: 'Ana Reyes: 3', options: { color: C.text2, bold: true } }], { x: px + 0.6, y: 5.65, w: pw - 1.2, h: 0.65, fontFace: MONO, fontSize: 15, valign: 'middle' });
  }

  return d.save(outDir);
}

module.exports = build;
if (require.main === module) build(process.argv[2] || 'out').catch((e) => { console.error(e); process.exit(1); });
