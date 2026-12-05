// Top trainees report: the work score (steps, correct answers, evidence), ranking by real work only, the log summary, the page.
import { describe, it, expect } from 'vitest';
import { DAY2 } from '../src/missions/day02';
import { DAY5 } from '../src/missions/day05';
import { DAY6 } from '../src/missions/day06';
import type { ClassLog, LogTrainee } from '../src/ui/activity';
import { actScore, topRows, topHtml, submittedAnswers, POINTS, type Answers } from '../src/ui/top';

const PACKS = [DAY2, DAY5, DAY6];
const at = (h: number, m: number) => new Date(2026, 11, 5, h, m).getTime();
const acts5 = DAY5.missions.filter((m) => m.kind === 'activity');
const [A1, A2] = acts5;
const allSteps = (m: typeof A1) => m.steps.map((s) => s.id);

function trainee(email: string, name: string, seat: number, state: LogTrainee['state']): LogTrainee {
  return { email, name, seat, team: 'Blue', signedIn: true, firstSignIn: at(8, 0), lastSync: at(9, 0), events: [{ at: at(8, 0), event: 'Signed in', detail: 'Seat', by: '' }], state };
}
const ev = (mission: string, h: number, m: number) => ({ at: at(h, m), time: '', host: 'h', cmd: 'grep x', note: '', mission, day: 5 });
// Ana: 5.1 all steps, answers 18/20 right, evidence pinned; one step of 5.2
const ana = trainee('ana@example.com', 'Ana Reyes', 3, {
  started: { [A1.id]: at(8, 10) }, done: { [A1.id]: allSteps(A1), [A2.id]: [A2.steps[0].id] }, stepAt: { [`${A1.id}|${A1.steps[0].id}`]: at(8, 15) },
  checked: { [A1.worksheet!.id]: true }, checks: [{ mission: A1.id, at: at(8, 40), ok: 10, total: 12 }, { mission: A1.id, at: at(8, 50), ok: 18, total: 19 }],
  watched: { [A1.id]: 'done', [A2.id]: 'skipped' }, watchedAt: { [A1.id]: at(8, 5), [A2.id]: at(9, 0) },
  ws: { [A1.worksheet!.id]: { q: 'answers' } },
  log: [{ at: at(8, 20), time: '', host: 'h', line: 'grep x', mission: A1.title, day: 5 }, { at: at(9, 5), time: '', host: 'h', line: 'ls', mission: 'Workspace', day: 5 }],
  evidence: [ev(A1.title, 8, 30)],
});
// Ben: every step of 5.1 but no answers and no evidence
const ben = trainee('ben@example.com', 'Ben Cruz', 4, { started: { [A1.id]: at(8, 30) }, done: { [A1.id]: allSteps(A1) } });
// Cy: marked Competent on every Day 5 activity by the trainer, no lab work at all
const cy = trainee('cy@example.com', 'Cy Lim', 5, {});
const dee = trainee('dee@example.com', 'Dee Tan', 6, null);   // never saved: not listed
const sub = (email: string, act: string, verdict: '' | 'C' | 'NYC', ts: number, score = 0, max = 0) =>
  ({ email, act, day: 5, title: act, attempt: 1, attempts: 1, ts, score, max, verdict, feedback: '', gradedAt: 0, late: false });
const data: ClassLog = { day: 5, generated: at(11, 0), trainees: [dee, cy, ben, ana],
  subs: [sub('ana@example.com', A1.id, '', at(8, 55), 15, 20), ...acts5.map((m) => sub('cy@example.com', m.id, 'C', at(10, 0)))] };
// the live re-check on the seat (stands in for recheckOn): Ana's saved 5.1 answers are 18 of 20 right
const live: Answers = (t, m) => (t.email === 'ana@example.com' && m.id === A1.id ? { auto: 18, max: 20 } : null);

describe('Top trainees report', () => {
  it('work score of one activity: 40 steps + 40 correct answers + 20 evidence', () => {
    expect(POINTS.steps + POINTS.answers + POINTS.evidence).toBe(100);
    expect(actScore(ana, A1, { auto: 18, max: 20 })).toMatchObject({ steps: 40, answers: 36, evidence: 20, score: 96, ok: 18, max: 20 });
    expect(actScore(ben, A1, { auto: 0, max: 20 }).score).toBe(40);           // steps alone
    expect(actScore(ben, A1, null).score).toBe(40);                            // answers not available: they score 0
    expect(actScore(ben, { ...A1, worksheet: undefined }, null).score).toBe(80); // nothing to check: the steps carry 80
    expect(actScore(cy, A1, null).score).toBe(0);                              // a C with no work is worth nothing
    expect(actScore(ana, A1, { auto: '<b>' as unknown as number, max: 20 }).answers).toBe(0); // tampered numbers count 0
  });

  it('ranks by real work: a trainer C without work is not listed; verdicts never raise the rank', () => {
    const rows = topRows(data, PACKS, 5, live);
    expect(rows.map((r) => r.t.name)).toEqual(['Ana Reyes', 'Ben Cruz']);
    const a = rows[0], n = acts5.length;
    const a2 = (1 / A2.steps.length) * POINTS.steps;
    expect(a.score).toBe(Math.round((96 + a2) / n));
    expect(a).toMatchObject({ ok: 18, max: 20, evidence: 1, commands: 1, checks: 2, done: 1, submitted: 1, c: 0, total: n, videos: 1 });
    expect(a.evidencePts).toBe(Math.round(20 / n));
    expect(a.first).toBe(at(8, 5));
    expect(a.last).toBe(at(9, 5));
    expect(a.latest).toBe('Workspace: ls');
  });

  it('without the live answers it uses the submitted score; ties go to more evidence', () => {
    const rows = topRows(data, PACKS, 5, () => null);
    expect(rows[0]).toMatchObject({ ok: 15, max: 20 });                       // Ana's submission: 15/20
    expect(submittedAnswers(data)(cy, A1)).toBeNull();                         // trainer-made rows (0/0) are no work
    const twin = (email: string, name: string, evidence: ReturnType<typeof ev>[], log = 0) =>
      trainee(email, name, 9, { done: { [A2.id]: allSteps(A2) }, evidence, log: Array.from({ length: log }, () => ({ at: at(9, 0), time: '', host: 'h', line: 'x', mission: A2.title, day: 5 })) });
    // pinned evidence adds points
    const more: ClassLog = { ...data, subs: [], trainees: [twin('x@example.com', 'Xi', []), twin('y@example.com', 'Yo', [ev(A2.title, 9, 0)])] };
    expect(topRows(more, PACKS, 5, () => null).map((x) => x.t.name)).toEqual(['Yo', 'Xi']);
    // same score: more evidence items, then more commands
    const tie: ClassLog = { ...data, subs: [], trainees: [twin('x@example.com', 'Xi', [ev(A2.title, 9, 0)], 5), twin('y@example.com', 'Yo', [ev(A2.title, 9, 0), ev(A2.title, 9, 1)])] };
    expect(topRows(tie, PACKS, 5, () => null).map((x) => x.t.name)).toEqual(['Yo', 'Xi']);
    const tie2: ClassLog = { ...data, subs: [], trainees: [twin('x@example.com', 'Xi', [ev(A2.title, 9, 0)], 1), twin('y@example.com', 'Yo', [ev(A2.title, 9, 0)], 4)] };
    expect(topRows(tie2, PACKS, 5, () => null).map((x) => x.t.name)).toEqual(['Yo', 'Xi']);
  });

  it('a Manual submission · Verified counts in full, flagged; a plain trainer C does not', () => {
    const msub = { ...sub('dee@example.com', A1.id, 'C', at(10, 0)), manual: true };
    const rows = topRows({ ...data, trainees: [cy, { ...dee, state: {} }], subs: [...data.subs, msub] }, PACKS, 5, () => null);
    expect(rows.map((r) => r.t.name)).toEqual(['Dee Tan']);                   // Cy (C without work) still not listed
    expect(rows[0]).toMatchObject({ score: Math.round(100 / acts5.length), manual: 1, submitted: 1, c: 1 });
    expect(topHtml({ ...data, trainees: [{ ...dee, state: {} }], subs: [msub] }, PACKS, 5, 15, () => null)).toContain('✉ 1 manual · verified');
  });

  it('all days: every activity counts', () => {
    const rows = topRows(data, PACKS, 0, live);
    expect(rows[0].total).toBe(PACKS.flatMap((p) => p.missions).filter((m) => m.kind === 'activity').length);
    expect(rows[0].t.name).toBe('Ana Reyes');
  });

  it('the page: a limited list with medals, the score parts, class figures; nothing injected', () => {
    const html = topHtml(data, PACKS, 5, 1, live);
    expect(html).toContain('Top 1 trainees · Day 5: Checking for Alerts');
    expect(html).toContain('🥇');
    expect(html).not.toContain('Ben Cruz');
    expect(html).toContain('18/20<div class="small muted">90% correct</div>');
    expect(html).toContain('<b>2</b> of 4 trainees working on the activities');
    expect(html).toContain('<th>Work score</th>');
    expect(html).toContain('does not raise the rank');
    expect(topHtml(data, PACKS, 5, 0, live)).toContain('Ben Cruz');
    expect(topHtml({ ...data, trainees: [dee, cy] }, PACKS, 5, 15, live)).toContain('No lab work on these activities yet.');
    const evil = { ...ana, name: '<img src=x onerror=alert(1)>', seat: '<b>' as unknown as number };
    const h = topHtml({ ...data, trainees: [evil] }, PACKS, 5, 15, () => ({ auto: '<script>' as unknown as number, max: 20 }));
    expect(h).not.toContain('<script>');
    expect(h).not.toContain('<img');
    expect(h).toContain('Seat 00');
  });
});
