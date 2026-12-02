// Shared deck framework for the Cyber Threat Monitoring Level I presentations.
// Theme, layouts, the "case tag" motif, cue badges, icons and speaker-note/script export.
const fs = require('fs');
const path = require('path');
const pptxgen = require('pptxgenjs');
const React = require('react');
const ReactDOMServer = require('react-dom/server');
const sharp = require('sharp');
const fa = require('react-icons/fa6');
const si = require('react-icons/si');

const SKILL = 'C:/Users/CHESTER/.claude/skills/synced/16cd5d5e-6160-41b3-8973-9bd495dda4e7_27ff9246-ac5f-4fb0-8f0c-d1a198840aa6/pptx';
const { applyTheme } = require(SKILL + '/scripts/apply_theme.js');

const ASSETS = path.join(__dirname, 'assets');
const asset = (f) => path.join(ASSETS, f);

// Palette from the curriculum's VISUAL DESIGN spec (navy primary, blue accent, amber warnings, green key points)
const THEME = {
  name: 'CTM Level I SOC',
  headFontFace: 'Segoe UI Semibold',
  bodyFontFace: 'Calibri',
  colors: {
    dk1: '1B2A41', lt1: 'FFFFFF', dk2: '1F3864', lt2: 'EEF3F9',
    accent1: '2E75B6', accent2: 'BF8F00', accent3: '548235', accent4: 'C0392B',
    accent5: '5B6B82', accent6: 'A9C6E8', hlink: '2E75B6', folHlink: '5B6B82',
  },
};
const HEX = THEME.colors;
const MONO = 'Consolas';
const W = 13.333, H = 7.5, M = 0.6;

const ICON_SETS = { ...fa, ...si };
const iconCache = new Map();
async function icon(name, color = 'FFFFFF') {
  const key = name + color;
  if (iconCache.has(key)) return iconCache.get(key);
  const Comp = ICON_SETS[name];
  if (!Comp) throw new Error('Unknown icon ' + name);
  const svg = ReactDOMServer.renderToStaticMarkup(React.createElement(Comp, { color: '#' + color, size: 256 }));
  const buf = await sharp(Buffer.from(svg)).resize(256, 256, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const data = 'image/png;base64,' + buf.toString('base64');
  iconCache.set(key, data);
  return data;
}

function shadow() { return { type: 'outer', color: HEX.dk2, opacity: 0.14, blur: 10, offset: 3, angle: 90 }; }

class Deck {
  constructor({ day, fileName, title, subject, sectionNames }) {
    this.day = day;
    this.fileName = fileName;
    this.pres = new pptxgen();
    const p = this.pres;
    p.layout = 'LAYOUT_WIDE';
    p.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
    p.title = title; p.subject = subject || title; p.author = 'Cyber Threat Monitoring Level I Trainer';
    p.company = 'TESDA Competency-Based Training';
    this.C = p.SchemeColor;
    this.S = p.shapes;
    this.slides = [];
    this.n = 0;
    this.section = null;
    this.defineLayouts();
  }

  defineLayouts() {
    const p = this.pres, C = this.C;
    const footer = `Cyber Threat Monitoring Level I  |  Day ${this.day}`;
    p.defineSlideMaster({
      title: 'CONTENT', background: { color: 'FFFFFF' },
      objects: [
        { placeholder: { options: { name: 'title', type: 'title', x: M, y: 0.68, w: W - 2 * M, h: 0.8, fontSize: 32, color: C.text2, align: 'left', valign: 'middle', margin: 0, fontFace: '+mj-lt' }, text: '' } },
        { text: { text: footer, options: { x: M, y: 7.0, w: 6, h: 0.3, fontSize: 10, color: C.accent5, margin: 0 } } },
      ],
      slideNumber: { x: W - M - 0.6, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: C.accent5, align: 'right', margin: 0 },
    });
    const darkTitle = {
      DARK: { x: M, y: 2.2, w: 7.3, h: 2.0, fontSize: 40, valign: 'bottom' },
      DARK_CLOSE: { x: M, y: 0.68, w: W - 2 * M, h: 0.8, fontSize: 32, valign: 'middle' },
    };
    for (const [name, bg] of [['DARK', 'bg_dark.png'], ['DARK_CLOSE', 'bg_dark_close.png']]) {
      p.defineSlideMaster({
        title: name, background: { path: asset(bg) },
        objects: [
          { placeholder: { options: { name: 'title', type: 'title', ...darkTitle[name], color: C.background1, align: 'left', margin: 0, fontFace: '+mj-lt' }, text: '' } },
          { text: { text: footer, options: { x: M, y: 7.0, w: 6, h: 0.3, fontSize: 10, color: C.accent6, margin: 0 } } },
        ],
        slideNumber: { x: W - M - 0.6, y: 7.0, w: 0.6, h: 0.3, fontSize: 10, color: C.accent6, align: 'right', margin: 0 },
      });
    }
  }

  // meta: { section, tag, cue, title, time, say, ask, do, layout }
  add(meta) {
    const p = this.pres;
    if (meta.section && meta.section !== this.section) { p.addSection({ title: meta.section }); this.section = meta.section; }
    const layout = meta.layout || 'CONTENT';
    const slide = p.addSlide({ masterName: layout, sectionTitle: this.section || undefined });
    this.n += 1;
    slide.addText(meta.title, { placeholder: 'title' });
    if (meta.tag) this.caseTag(slide, meta.tag, layout !== 'CONTENT');
    if (meta.cue) this.cueBadge(slide, meta.cue);
    slide.addNotes(this.notesText(meta));
    this.slides.push({ n: this.n, title: meta.title, section: this.section, time: meta.time || '', cue: meta.cue ? meta.cue.label : '', say: meta.say || '', ask: meta.ask || '', do: meta.do || '' });
    return slide;
  }

  notesText(m) {
    const head = [`SLIDE ${this.n}`, m.time ? `about ${m.time}` : '', m.cue ? m.cue.label : ''].filter(Boolean).join('  |  ');
    const parts = [head, '', 'SAY: ' + (m.say || '')];
    if (m.ask) parts.push('', 'ASK: ' + m.ask);
    if (m.do) parts.push('', 'DO: ' + m.do);
    return parts.join('\n');
  }

  // Motif: a small monospace "case tag" like a SIEM category label, above every title
  caseTag(slide, text, dark) {
    const C = this.C;
    const label = `D${String(this.day).padStart(2, '0')}  ›  ${text.toUpperCase()}`;
    const w = 0.42 + label.length * 0.083;
    slide.addShape(this.S.ROUNDED_RECTANGLE, { x: M, y: 0.34, w, h: 0.3, rectRadius: 0.15, fill: { color: dark ? C.text2 : C.background2 }, line: { color: dark ? C.accent6 : C.background2, width: 0.75 }, objectName: 'case-tag' });
    slide.addShape(this.S.OVAL, { x: M + 0.13, y: 0.445, w: 0.09, h: 0.09, fill: { color: dark ? C.accent3 : C.accent1 }, line: { type: 'none' }, objectName: 'case-tag-dot' });
    slide.addText(label, { x: M + 0.3, y: 0.34, w: w - 0.34, h: 0.3, fontFace: MONO, fontSize: 10.5, bold: true, color: dark ? C.background1 : C.accent1, valign: 'middle', margin: 0, isTextBox: true, objectName: 'case-tag-text' });
  }

  // Cue badge top-right: ICEBREAKER / LIVE DEMO / POLL / ACTIVITY
  cueBadge(slide, cue) {
    const C = this.C;
    const fill = { icebreaker: C.accent2, demo: C.accent3, poll: C.accent1, activity: C.text2 }[cue.kind];
    const w = 0.55 + cue.label.length * 0.1;
    const x = W - M - w;
    slide.addShape(this.S.ROUNDED_RECTANGLE, { x, y: 0.3, w, h: 0.38, rectRadius: 0.19, fill: { color: fill }, line: { type: 'none' }, objectName: 'cue-badge' });
    slide.addImage({ data: cue.iconData, x: x + 0.13, y: 0.38, w: 0.22, h: 0.22, objectName: 'cue-icon' });
    slide.addText(cue.label, { x: x + 0.42, y: 0.3, w: w - 0.5, h: 0.38, fontSize: 11, bold: true, color: C.background1, valign: 'middle', margin: 0, isTextBox: true, charSpacing: 1, objectName: 'cue-text' });
  }

  async cue(kind, label) {
    const ic = { icebreaker: 'FaComments', demo: 'FaCirclePlay', poll: 'FaSquarePollVertical', activity: 'FaPenToSquare' }[kind];
    return { kind, label, iconData: await icon(ic, 'FFFFFF') };
  }

  // Title-slide furniture shared by the lesson decks: logo pill, kicker, Watch/Verify/Report chips, trainer line, photo
  async titleDecor(s, { kicker, sub, photo }) {
    const C = this.C, S = this.S;
    if (photo) s.addImage({ path: asset(photo), x: 8.33, y: 0, w: 5.0, h: 7.5, sizing: { type: 'cover', w: 5.0, h: 7.5 }, objectName: 'title-photo' });
    this.card(s, M, 0.45, 3.25, 0.85, { fill: C.background1, flat: true, radius: 0.2 });
    s.addImage({ path: asset('logo_tesda.png'), x: M + 0.18, y: 0.52, w: 0.71, h: 0.71 });
    s.addImage({ path: asset('logo_bagong_pilipinas.png'), x: M + 1.13, y: 0.52, w: 0.76, h: 0.71 });
    s.addImage({ path: asset('logo_vervant.png'), x: M + 2.13, y: 0.55, w: 0.95, h: 0.66, sizing: { type: 'contain', w: 0.95, h: 0.66 } });
    this.text(s, kicker, { x: M, y: 1.75, w: 7.3, h: 0.35, fontFace: MONO, fontSize: 13, bold: true, color: C.accent6, charSpacing: 1 });
    if (sub) this.text(s, sub, { x: M, y: 4.3, w: 7.3, h: 0.7, fontSize: 18, color: C.accent6 });
    const words = [['FaEye', 'WATCH'], ['FaMagnifyingGlass', 'VERIFY'], ['FaBullhorn', 'REPORT']];
    for (let i = 0; i < 3; i++) {
      const x = M + i * 2.05;
      this.card(s, x, 5.1, 1.85, 0.5, { fill: C.text2, line: C.accent6, flat: true, radius: 0.25 });
      await this.iconAt(s, words[i][0], x + 0.2, 5.22, 0.26, 'A9C6E8');
      this.text(s, words[i][1], { x: x + 0.6, y: 5.1, w: 1.2, h: 0.5, fontSize: 14, bold: true, color: C.background1, valign: 'middle', charSpacing: 1 });
    }
    this.text(s, [
      { text: '[Trainer Name]', options: { bold: true, fontSize: 17, color: C.background1 } },
      { text: '   ·   [Date]', options: { fontSize: 15, color: C.accent6 } },
    ], { x: M, y: 6.0, w: 7.3, h: 0.45, valign: 'middle' });
  }

  // ---- drawing helpers ----
  text(slide, text, opts) { slide.addText(text, { isTextBox: true, margin: 0, fontSize: 18, color: this.C.text1, valign: 'top', ...opts }); }

  card(slide, x, y, w, h, opts = {}) {
    slide.addShape(this.S.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: opts.radius ?? 0.12, fill: { color: opts.fill || this.C.background1 }, line: opts.line ? { color: opts.line, width: opts.lineWidth || 1 } : { type: 'none' }, shadow: opts.flat ? undefined : shadow(), objectName: opts.name || 'card' });
  }

  async iconCircle(slide, name, x, y, d, fill, color = 'FFFFFF') {
    slide.addShape(this.S.OVAL, { x, y, w: d, h: d, fill: { color: fill || this.C.text2 }, line: { type: 'none' }, objectName: 'icon-circle' });
    const pad = d * 0.25;
    slide.addImage({ data: await icon(name, color), x: x + pad, y: y + pad, w: d - 2 * pad, h: d - 2 * pad, objectName: 'icon-' + name });
  }

  async iconAt(slide, name, x, y, s, color) {
    slide.addImage({ data: await icon(name, color), x, y, w: s, h: s, objectName: 'icon-' + name });
  }

  numberBadge(slide, n, x, y, d, fill, color) {
    slide.addShape(this.S.OVAL, { x, y, w: d, h: d, fill: { color: fill || this.C.accent1 }, line: { type: 'none' }, objectName: 'num-badge' });
    slide.addText(String(n), { x, y, w: d, h: d, align: 'center', valign: 'middle', fontSize: d * 26, bold: true, color: color || this.C.background1, margin: 0, isTextBox: true, fontFace: '+mj-lt' });
  }

  bullets(slide, items, opts) {
    const runs = items.map((it, i) => {
      const last = i === items.length - 1;
      if (typeof it === 'string') return { text: it, options: { bullet: { indent: 18 }, breakLine: !last, paraSpaceAfter: opts.gap ?? 10 } };
      return [
        { text: it.lead, options: { bold: true, color: it.leadColor || this.C.text2, bullet: { indent: 18 }, paraSpaceAfter: opts.gap ?? 10 } },
        { text: ' ' + it.text, options: { breakLine: !last } },
      ];
    }).flat();
    this.text(slide, runs, { fontSize: 20, ...opts });
  }

  // Terminal / console panel. lines: array of string or [{text, color, bold}]
  terminal(slide, x, y, w, h, lines, opts = {}) {
    const C = this.C;
    slide.addShape(this.S.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.1, fill: { color: '0E1A2E' }, line: { color: '2A3F5F', width: 1 }, shadow: shadow(), objectName: 'terminal' });
    ['C0392B', 'BF8F00', '548235'].forEach((c, i) => slide.addShape(this.S.OVAL, { x: x + 0.2 + i * 0.2, y: y + 0.16, w: 0.12, h: 0.12, fill: { color: c }, line: { type: 'none' }, objectName: 'term-dot' }));
    if (opts.title) this.text(slide, opts.title, { x: x + 0.9, y: y + 0.08, w: w - 1.1, h: 0.28, fontFace: MONO, fontSize: 11, color: 'A9C6E8', valign: 'middle' });
    const runs = [];
    lines.forEach((ln, i) => {
      const segs = typeof ln === 'string' ? [{ text: ln }] : ln;
      segs.forEach((s, j) => runs.push({ text: s.text, options: { color: s.color || 'D6E2F0', bold: !!s.bold, highlight: s.highlight, breakLine: j === segs.length - 1 && i < lines.length - 1 } }));
    });
    this.text(slide, runs, { x: x + 0.25, y: y + 0.48, w: w - 0.5, h: h - 0.6, fontFace: MONO, fontSize: opts.fontSize || 14, color: 'D6E2F0', lineSpacingMultiple: 1.1 });
  }

  chevron(slide, x, y, w, h, fill, first) {
    slide.addShape(first ? this.S.PENTAGON : this.S.CHEVRON, { x, y, w, h, fill: { color: fill }, line: { type: 'none' }, objectName: 'flow-step' });
  }

  arrow(slide, x1, y1, x2, y2, color, width = 2) {
    slide.addShape(this.S.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1) || 0.001, h: Math.abs(y2 - y1) || 0.001, flipH: x2 < x1, flipV: y2 < y1, line: { color: color || this.C.accent5, width, endArrowType: 'triangle' }, objectName: 'arrow' });
  }

  async save(outDir) {
    fs.mkdirSync(outDir, { recursive: true });
    const file = path.join(outDir, this.fileName + '.pptx');
    await this.pres.writeFile({ fileName: file });
    await applyTheme(file, THEME);
    fs.writeFileSync(path.join(outDir, this.fileName + '.script.json'), JSON.stringify({ day: this.day, deck: this.pres.title, slides: this.slides }, null, 2));
    console.log('wrote', file, this.n, 'slides');
    return file;
  }
}

module.exports = { Deck, THEME, HEX, MONO, W, H, M, icon, asset, shadow };
