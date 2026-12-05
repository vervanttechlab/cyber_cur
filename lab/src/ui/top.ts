// Top trainees: one screenshot-sized summary of a day (or all days) for the trainer. Each trainee's activity progress
// as a percentage, their verdicts, and a summary of their activity log, ranked. Built from the classLog action
// (sync/Code.gs), so it needs no server change. Plain functions, unit-tested in tests/top.test.ts.
import type { Mission, ScenarioPack } from '../missions/types';
import type { ClassLog, LogTrainee } from './activity';
import { timeline, timeOf, stampOf } from './activity';

export interface TopRow {
  t: LogTrainee;
  pct: number;              // 0-100: the average of the activities' progress (steps done + answers checked; C = 100)
  done: number;             // activities finished (all steps + answers checked) or graded C
  submitted: number; c: number; total: number;
  checks: number; best: string;   // answer checks; the best check score ("24/30")
  commands: number; evidence: number; videos: number;
  first: number; last: number;    // first and last dated event of the day (ms)
  latest: string;           // the last thing they did
}

/** How far one activity is: steps done + answers checked, over steps + 1 (when it has a worksheet). Graded C = 1. */
export function actProgress(t: LogTrainee, m: Mission, verdict?: string): number {
  if (verdict === 'C') return 1;
  const s = t.state ?? {};
  const steps = (s.done?.[m.id] ?? []).filter((id) => m.steps.some((x) => x.id === id)).length;
  const ws = m.worksheet ? 1 : 0;
  const units = m.steps.length + ws;
  return units ? (steps + (ws && s.checked?.[m.worksheet!.id] ? 1 : 0)) / units : 0;
}

/** Every trainee who did something on the activities (day 0 = all days), best first. */
export function topRows(data: ClassLog, packs: ScenarioPack[], day: number): TopRow[] {
  const acts = packs.filter((p) => p.day > 0 && (!day || p.day === day)).flatMap((p) => p.missions.filter((m) => m.kind === 'activity'));
  const ids = new Set(acts.map((m) => m.id)), titles = new Set(acts.map((m) => m.title));
  const inDay = (d: number) => !day || d === day;
  const rows = data.trainees.map((t): TopRow => {
    const s = t.state ?? {};
    const sub = (m: Mission) => data.subs.filter((x) => x.email === t.email && x.act === m.id).sort((a, b) => a.ts - b.ts).pop();
    const per = acts.map((m) => ({ m, sub: sub(m) })).map((x) => ({ ...x, p: actProgress(t, x.m, x.sub?.verdict) }));
    const checks = (s.checks ?? []).filter((c) => ids.has(c.mission));
    const best = checks.reduce<typeof checks[number] | null>((b, c) => (!b || Number(c.ok) / (Number(c.total) || 1) > Number(b.ok) / (Number(b.total) || 1) ? c : b), null);
    const ev = timeline(t, packs).filter((e) => e.kind !== 'signin' && inDay(e.day));
    const last = ev[ev.length - 1];
    return {
      t, pct: acts.length ? Math.round((per.reduce((n, x) => n + x.p, 0) / acts.length) * 100) : 0,
      done: per.filter((x) => x.p === 1).length, submitted: per.filter((x) => x.sub).length, c: per.filter((x) => x.sub?.verdict === 'C').length, total: acts.length,
      checks: checks.length, best: best ? `${Number(best.ok) || 0}/${Number(best.total) || 0}` : '',   // numbers only: the saved state comes from the trainee's browser
      commands: (s.log ?? []).filter((l) => titles.has(l.mission)).length, evidence: (s.evidence ?? []).filter((e) => titles.has(e.mission)).length,
      videos: Object.keys(s.watchedAt ?? {}).filter((id) => ids.has(id) && s.watched?.[id] !== 'skipped').length,
      first: ev[0]?.at ?? 0, last: last?.at ?? 0,
      latest: last ? `${last.mission && !/Activity \d/.test(last.text) ? `${last.mission.replace(/ · .*/, '')}: ` : ''}${last.text}` : '',
    };
  });
  // most progress first; then more Competent, more submitted, the better check score; then who got there first
  const ratio = (b: string) => { const [o, n] = b.split('/').map(Number); return n ? o / n : 0; };
  return rows.filter((r) => r.pct > 0 || r.submitted)
    .sort((a, b) => b.pct - a.pct || b.c - a.c || b.submitted - a.submitted || ratio(b.best) - ratio(a.best) || (a.last || Infinity) - (b.last || Infinity) || a.t.name.localeCompare(b.t.name));
}

const esc = (s: string) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]!));
const span = (a: number, b: number, allDays: boolean) => (!a ? '' : allDays ? `${stampOf(a)} – ${stampOf(b)}` : `${timeOf(a).replace(/:\d\d (?=[AP]M)/, ' ')} – ${timeOf(b).replace(/:\d\d (?=[AP]M)/, ' ')}`);

export function topHtml(data: ClassLog, packs: ScenarioPack[], day: number, limit: number): string {
  const all = topRows(data, packs, day), rows = limit ? all.slice(0, limit) : all;
  const days = packs.filter((p) => p.day > 0);
  const pack = days.find((p) => p.day === day);
  const avg = all.length ? Math.round(all.reduce((n, r) => n + r.pct, 0) / all.length) : 0;
  const medal = (i: number) => ['🥇', '🥈', '🥉'][i] ?? String(i + 1);
  const body = rows.map((r, i) => `<tr class="${i < 3 ? 'tp-podium' : ''}">
      <td class="tp-rank">${medal(i)}</td>
      <td><b>${esc(r.t.name || r.t.email)}</b><div class="small muted">Seat ${String(Number(r.t.seat) || 0).padStart(2, '0')}${r.t.team ? ` · ${esc(r.t.team)}` : ''}</div></td>
      <td class="tp-pct"><div class="tp-bar"><span style="width:${r.pct}%" class="${r.pct === 100 ? 'full' : ''}"></span></div><b>${r.pct}%</b></td>
      <td class="center">${r.done}/${r.total}</td><td class="center">${r.submitted}/${r.total}</td><td class="center">${r.c ? `<span class="tag good">${r.c} C</span>` : '<span class="muted">–</span>'}</td>
      <td class="center">${r.checks || '–'}${r.best ? `<div class="small muted">best ${esc(r.best)}</div>` : ''}</td>
      <td class="center">${r.commands}</td><td class="center">${r.evidence}</td><td class="center">${r.videos}</td>
      <td class="small nowrap">${esc(span(r.first, r.last, !day))}</td>
      <td class="small tp-latest" title="${esc(r.latest)}">${esc(r.latest)}</td></tr>`).join('');
  return `<div class="topreport">
    <div class="boardbar tp-bar-top"><label class="small muted">Day <select id="tp-day"><option value="0" ${!day ? 'selected' : ''}>All days</option>${days.map((p) => `<option value="${p.day}" ${p.day === day ? 'selected' : ''}>Day ${p.day}</option>`).join('')}</select></label>
      <label class="small muted">Show <select id="tp-limit">${[10, 15, 20, 0].map((n) => `<option value="${n}" ${n === limit ? 'selected' : ''}>${n ? `Top ${n}` : 'Everyone'}</option>`).join('')}</select></label>
      <span class="grow"></span><button class="btn" id="tp-refresh">Refresh</button></div>
    <div class="tp-card">
      <div class="tp-head"><div><div class="kicker">Cyber Threat Monitoring Level I · CTM Virtual Lab</div>
        <h2>${limit ? `Top ${limit} trainees` : 'All trainees'} · ${pack ? `Day ${day}: ${esc(pack.title.replace(/^Day \d+ · /, ''))}` : 'All days'}</h2></div>
        <div class="tp-stamp small muted">As of ${esc(stampOf(data.generated))}</div></div>
      <div class="bstats"><span><b>${all.length}</b> of ${data.trainees.length} trainees working on the activities</span><span><b>${avg}%</b> class average</span>
        <span><b>${all.filter((r) => r.pct === 100).length}</b> at 100%</span><span><b>${all.reduce((n, r) => n + r.submitted, 0)}</b> submissions</span><span><b>${all.reduce((n, r) => n + r.c, 0)}</b> Competent</span></div>
      <table class="rp-table tp-table"><thead><tr><th>#</th><th>Trainee</th><th>Progress</th><th>Finished</th><th>Submitted</th><th>Verdict</th><th>Answer checks</th><th>Commands</th><th>Evidence</th><th>Videos</th><th>Active</th><th>Latest activity</th></tr></thead>
        <tbody>${body || '<tr><td colspan="12" class="muted">No one has worked on these activities yet.</td></tr>'}</tbody></table>
      <p class="small muted tp-foot">Progress = the average of the activities: steps done and "Check my answers" used (an activity graded Competent counts 100%). Ranked by progress, then Competent, submissions, best answer check, and who got there first. Commands, evidence and videos count the activities only.</p>
    </div></div>`;
}
