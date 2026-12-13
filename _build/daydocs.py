"""daydocs.py - builds a day's Student Handout and Student Activities (.docx) in exactly the Day 4 look.

The Day 4 documents are the templates: their tables (banner, header block, data tables, NOTE/TIP/CAUTION boxes,
activity info, criteria, sign-off), paragraph styles, list numbering, header and footer are cloned and refilled.
Content lives in a per-day module (e.g. day05_docs.py) as plain Python data. Usage: see day05_docs.py.
"""
import copy, os, re
from docx import Document
from docx.oxml.ns import qn

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
D4 = os.path.join(REPO, 'Day_04_Security_Solutions_and_Log_Management')
TPL_ACT = os.path.join(D4, 'Day04_Student_Activities.docx')
TPL_HO = os.path.join(D4, 'Day04_Student_Handout.docx')


def _set_par(p_el, text):
    """Replace the text of a <w:p>, keeping its paragraph properties and its first run's formatting."""
    runs = p_el.findall(qn('w:r'))
    rpr = copy.deepcopy(runs[0].find(qn('w:rPr'))) if runs and runs[0].find(qn('w:rPr')) is not None else None
    for r in p_el.findall(qn('w:r')) + p_el.findall(qn('w:hyperlink')):
        p_el.remove(r)
    for i, line in enumerate(str(text).split('\n')):
        r = p_el.makeelement(qn('w:r'), {})
        if rpr is not None: r.append(copy.deepcopy(rpr))
        if i:
            r.append(r.makeelement(qn('w:br'), {}))
        t = r.makeelement(qn('w:t'), {}); t.text = line; t.set(qn('xml:space'), 'preserve'); r.append(t)
        p_el.append(r)
    return p_el


def _set_cell(tc, lines):
    """Fill a <w:tc> with one paragraph per line, cloning the cell's existing paragraphs as formats."""
    lines = lines if isinstance(lines, (list, tuple)) else [lines]
    paras = tc.findall(qn('w:p'))
    protos = [copy.deepcopy(p) for p in paras]
    for p in paras: tc.remove(p)
    for i, line in enumerate(lines):
        tc.append(_set_par(copy.deepcopy(protos[min(i, len(protos) - 1)]), line))


class Builder:
    def __init__(self, template, day, kind, header_title, footer_title):
        self.doc = Document(template)
        body = self.doc.element.body
        kids = list(body.iterchildren())
        self.sect = kids[-1]
        self.tables = [copy.deepcopy(t) for t in kids if t.tag == qn('w:tbl')]
        self.paras = {}
        for p in (k for k in kids if k.tag == qn('w:p')):
            sty = p.find('.//' + qn('w:pStyle'))
            name = sty.get(qn('w:val')) if sty is not None else 'Normal'
            num = p.find('.//' + qn('w:numPr'))
            key = name + (':num' + num.find(qn('w:numId')).get(qn('w:val')) + ':' + num.find(qn('w:ilvl')).get(qn('w:val')) if num is not None else '')
            if p.findall('.//' + qn('w:t')) and key not in self.paras: self.paras[key] = copy.deepcopy(p)
        empty = [k for k in kids if k.tag == qn('w:p') and not ''.join(t.text or '' for t in k.iter(qn('w:t')))]
        is_break = lambda k: any(b.get(qn('w:type')) == 'page' for b in k.iter(qn('w:br')))
        self.spacer = copy.deepcopy(next((k for k in empty if not is_break(k)), None))       # the gap after each table
        self.breaker = copy.deepcopy(next((k for k in empty if is_break(k)), None))         # a page break paragraph
        for k in kids[:-1]: body.remove(k)
        self.body = body
        self.numbering = self.doc.part.numbering_part.element
        dd = f'Day {day if isinstance(day, str) else f"{day:02d}"}'
        for part in (self.doc.sections[0].header, self.doc.sections[0].footer):
            for p in part.paragraphs:
                for r in p.runs:
                    new = re.sub(r'Day 0?4 \| Student \w+', f'{dd} | Student {kind}', r.text)
                    new = re.sub(r'Day 04: [^\t]*', f'{dd}: {footer_title}', new).replace('Day 04', dd)
                    if new != r.text: r.text = new  # only touch text runs: runs holding PAGE / NUMPAGES fields stay intact

    # ---------------------------------------------------------------- paragraphs
    def _add(self, el): self.body.insert(len(self.body) - 1, el); return el

    def _para(self, key, text):
        proto = self.paras.get(key)
        if proto is None: raise KeyError(f'no paragraph prototype {key}; have {list(self.paras)}')
        return self._add(_set_par(copy.deepcopy(proto), text))

    def h1(self, text, new_page=False):
        if new_page:  # a spacer right before a page break could end up alone on an empty page: drop it
            prev = self.body[len(self.body) - 2] if len(self.body) > 1 else None
            if prev is not None and prev.tag == qn('w:p') and not ''.join(t.text or '' for t in prev.iter(qn('w:t'))):
                self.body.remove(prev)
        el = self._para('Heading1', text)
        if new_page:  # "page break before" on the heading itself: never leaves an empty page behind
            ppr = el.find(qn('w:pPr'))
            if ppr is None: ppr = el.makeelement(qn('w:pPr'), {}); el.insert(0, ppr)
            ppr.insert(0, ppr.makeelement(qn('w:pageBreakBefore'), {}))
        return el
    def h2(self, text): return self._para('Heading2', text)
    def p(self, text): return self._para('Normal', text)

    def _new_num(self, like_num_id):
        """A fresh w:num that uses the same list style as like_num_id but restarts at 1."""
        nums = self.numbering.findall(qn('w:num'))
        src = next(n for n in nums if n.get(qn('w:numId')) == str(like_num_id))
        new_id = str(max(int(n.get(qn('w:numId'))) for n in nums) + 1)
        n = copy.deepcopy(src); n.set(qn('w:numId'), new_id)
        for o in n.findall(qn('w:lvlOverride')): n.remove(o)
        ov = n.makeelement(qn('w:lvlOverride'), {qn('w:ilvl'): '0'})
        so = ov.makeelement(qn('w:startOverride'), {qn('w:val'): '1'}); ov.append(so); n.append(ov)
        self.numbering.append(n)
        return new_id

    def _list(self, key, items, restart_like=None):
        nid = self._new_num(restart_like) if restart_like else None
        for it in items:
            el = self._para(key, it)
            if nid:
                el.find('.//' + qn('w:numId')).set(qn('w:val'), nid)

    def numbered(self, items):
        key = next(k for k in self.paras if k.startswith('ListParagraph:num') and k.endswith(':0') and k.split(':')[1] in ('num2', 'num3'))
        self._list(key, items, restart_like=key.split(':')[1][3:])

    def bullets(self, items):
        key = next(k for k in self.paras if k.startswith('ListParagraph:num') and k.split(':')[1] in ('num1', 'num4'))
        self._list(key, items)

    def mcq(self, questions):
        """[(question, [a, b, c, d]), ...] numbered 1..n with a-d sub-items (the template's Self-Check list)."""
        lvl0 = next(k for k in self.paras if k.startswith('ListParagraph:num') and k.endswith(':0') and k.split(':')[1] not in ('num1', 'num2', 'num3', 'num4', 'num5'))
        lvl1 = lvl0[:-1] + '1'
        nid = self._new_num(lvl0.split(':')[1][3:])
        for q, choices in questions:
            self._para(lvl0, q).find('.//' + qn('w:numId')).set(qn('w:val'), nid)
            for i, c in enumerate(choices):
                self._para(lvl1, c).find('.//' + qn('w:numId')).set(qn('w:val'), nid)  # Word numbers these a), b), c), d)

    # ---------------------------------------------------------------- tables
    def table(self, proto_idx, rows, header=None):
        """Clone template table proto_idx. header: list (replaces row 0). rows: list of lists (data rows; the
        template's data rows are reused in turn so zebra shading and widths are kept)."""
        t = copy.deepcopy(self.tables[proto_idx])
        trs = t.findall(qn('w:tr'))
        has_head = header is not None
        head, data = (trs[0], trs[1:]) if has_head else (None, trs)
        protos = [copy.deepcopy(r) for r in (data or trs)]
        for r in (data if has_head else trs): t.remove(r)
        if has_head:
            for tc, txt in zip(head.findall(qn('w:tc')), header): _set_cell(tc, txt)
        for i, row in enumerate(rows):
            tr = copy.deepcopy(protos[i % min(2, len(protos))])  # alternate the first two data rows (zebra shading)
            for tc, txt in zip(tr.findall(qn('w:tc')), row): _set_cell(tc, txt)
            t.append(tr)
        self._add(t)
        self.gap()
        return t

    def box(self, proto_idx, lines):
        """A one-cell box (banner, NOTE, TIP, CAUTION) with one paragraph per line."""
        t = copy.deepcopy(self.tables[proto_idx])
        _set_cell(t.find('.//' + qn('w:tc')), lines)
        for tr in t.findall(qn('w:tr')):  # a box never breaks across pages (title and text stay together)
            trpr = tr.find(qn('w:trPr'))
            if trpr is None: trpr = tr.makeelement(qn('w:trPr'), {}); tr.insert(0, trpr)
            if trpr.find(qn('w:cantSplit')) is None: trpr.append(trpr.makeelement(qn('w:cantSplit'), {}))
        self._add(t)
        self.gap()
        return t

    def gap(self):
        if self.spacer is not None: self._add(copy.deepcopy(self.spacer))

    def page_break(self):
        if self.breaker is not None: self._add(copy.deepcopy(self.breaker))

    def save(self, path):
        os.makedirs(os.path.dirname(path), exist_ok=True)
        self.doc.save(path)
        print('wrote', path)


def header_block(b, banner_idx, info_idx, day, kind, title, sub, unit, coverage):
    b.box(banner_idx, [f'DAY {day if isinstance(day, str) else f"{day:02d}"}  •  STUDENT {kind.upper()}', title, sub])
    b.table(info_idx, [['Qualification', 'Cyber Threat Monitoring Level I'], ['Unit of Competency', unit], ['Coverage', coverage], ['Duration', 'Days 11–15' if isinstance(day, str) else '8 hours (1 training day)']])
