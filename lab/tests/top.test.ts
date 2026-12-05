// Top trainees report: progress percentage per trainee, ranking, the log summary, and the page.
import { describe, it, expect } from 'vitest';
import { DAY2 } from '../src/missions/day02';
import { DAY5 } from '../src/missions/day05';
import { DAY6 } from '../src/missions/day06';
import type { ClassLog, LogTrainee } from '../src/ui/activity';
import { actProgress, topRows, topHtml } from '../src/ui/top';

const PACKS = [DAY2, DAY5, DAY6];
const at = (h: number, m: number) => new Date(2026, 11, 5, h, m).getTime();
const acts5 = DAY5.missions.filter((m) => m.kind === 'activity');
const [A1, A2] = acts5;
const allSteps = (m: typeof A1) => m.steps.map((s) => s.id);

function trainee(email: string, name: string, seat: number, state: LogTrainee['state']): LogTrainee {
  return { email, name, seat, team: 'Blue', signedIn: true, firstSignIn: at(8, 0), lastSync: at(9, 0), events: [{ at: at(8, 0), event: 'Signed in', detail: 'Seat', by: '' }], state };
}
const ana = trainee('ana@example.com', 'Ana Reyes', 3, {
  started: { [A1.id]: at(8, 10) }, done: { [A1.id]: allSteps(A1), [A2.id]: [A2.steps[0].id] }, stepAt: { [`${A1.id}|${A1.steps[0].id}`]: at(8, 15) },
  checked: { [A1.worksheet!.id]: true }, checks: [{ mission: A1.id, at: at(8, 40), ok: 20, total: 30 }, { mission: A1.id, at: at(8, 50), ok: 28, total: 30 }],
  watched: { [A1.id]: 'done', [A2.id]: 'skipped' }, watchedAt: { [A1.id]: at(8, 5), [A2.id]: at(9, 0) },
  log: [{ at: at(8, 20), time: '', host: 'h', line: 'grep x', mission: A1.title, day: 5 }, { at: at(9, 5), time: '', host: 'h', line: 'ls', mission: 'Workspace', day: 5 }],
  evidence: [{ at: at(8, 30), time: '', host: 'h', cmd: 'grep x', note: '', mission: A1.title, day: 5 }],
});
const ben = trainee('ben@example.com', 'Ben Cruz', 4, { started: { [A2.id]: at(8, 30) }, done: { [A2.id]: [A2.steps[0].id] } });
const cy = trainee('cy@example.com', 'Cy Lim', 5, {});       // marked Competent on 5.1 by the trainer, nothing else
const dee = trainee('dee@example.com', 'Dee Tan', 6, null);   // never saved: not listed
const sub = (email: string, act: string, verdict: '' | 'C' | 'NYC', ts: number) => ({ email, act, day: 5, title: act, attempt: 1, attempts: 1, ts, score: 0, max: 0, verdict, feedback: '', gradedAt: 0, late: false });
const data: ClassLog = { day: 5, generated: at(11, 0), trainees: [dee, cy, ben, ana], subs: [sub('ana@example.com', A1.id, '', at(8, 55)), sub('cy@example.com', A1.id, 'C', at(10, 0))] };

describe('Top trainees report', () => {
  it('progress of one activity: steps + answers checked; Competent = 100%', () => {
    expect(actProgress(ana, A1)).toBe(1);
    expect(actProgress(ana, A2)).toBeCloseTo(1 / (A2.steps.length + 1));
    expect(actProgress(cy, A1, 'C')).toBe(1);
    expect(actProgress(dee, A1)).toBe(0);
  });

  it('ranks by progress, then Competent; leaves out trainees with nothing', () => {
    const rows = topRows(data, PACKS, 5);
    expect(rows.map((r) => r.t.name)).toEqual(['Ana Reyes', 'Cy Lim', 'Ben Cruz']);
    const a = rows[0];
    const want = Math.round(((1 + 1 / (A2.steps.length + 1)) / acts5.length) * 100);
    expect(a).toMatchObject({ pct: want, done: 1, submitted: 1, c: 0, total: acts5.length, checks: 2, best: '28/30', commands: 1, evidence: 1, videos: 1 });
    expect(a.first).toBe(at(8, 5));      // sign-in left out; the Watch first video is the first thing
    expect(a.last).toBe(at(9, 5));
    expect(a.latest).toBe('Workspace: ls');
    expect(rows[1]).toMatchObject({ pct: Math.round(100 / acts5.length), c: 1, done: 1 });
    // Ana and Cy tie on progress when Ana's 5.2 step is undone: Cy's C ranks first
    const tie: ClassLog = { ...data, trainees: [{ ...ana, state: { ...ana.state, done: { [A1.id]: allSteps(A1) } } }, cy] };
    expect(topRows(tie, PACKS, 5).map((r) => r.t.name)).toEqual(['Cy Lim', 'Ana Reyes']);
  });

  it('all days: every activity counts', () => {
    const rows = topRows(data, PACKS, 0);
    const n = PACKS.flatMap((p) => p.missions).filter((m) => m.kind === 'activity').length;
    expect(rows[0].total).toBe(n);
    expect(rows[0].t.name).toBe('Ana Reyes');
  });

  it('the page: a limited list with medals, class figures, and the selectors', () => {
    const html = topHtml(data, PACKS, 5, 2);
    expect(html).toContain('Top 2 trainees · Day 5: Checking for Alerts');
    expect(html).toContain('🥇');
    expect(html).toContain('🥈');
    expect(html).not.toContain('Ben Cruz');
    expect(html).toContain('<b>3</b> of 4 trainees working on the activities');
    expect(html).toContain('<b>1</b> Competent');
    expect(html).toContain('best 28/30');
    expect(topHtml(data, PACKS, 5, 0)).toContain('Ben Cruz');
    expect(topHtml({ ...data, trainees: [dee] }, PACKS, 5, 15)).toContain('No one has worked on these activities yet.');
    // a tampered saved state cannot put HTML in the page
    const evil = { ...ana, name: '<img src=x onerror=alert(1)>', state: { ...ana.state, checks: [{ mission: A1.id, at: at(8, 40), ok: '<script>x</script>' as unknown as number, total: 3 }] } };
    const h = topHtml({ ...data, trainees: [evil] }, PACKS, 5, 15);
    expect(h).not.toContain('<script>');
    expect(h).not.toContain('<img');
    expect(h).toContain('best 0/3');
  });
});
