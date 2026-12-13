// The answer key used to print a "Manual submission · Verified" record: every value is proven by the graders,
// full marks on every activity of Days 2-9 for every seat 1-40.
import { describe, it, expect } from 'vitest';
import { DAY2 } from '../src/missions/day02'; import { DAY3 } from '../src/missions/day03'; import { DAY4 } from '../src/missions/day04';
import { DAY5 } from '../src/missions/day05'; import { DAY6 } from '../src/missions/day06'; import { DAY7 } from '../src/missions/day07';
import { DAY8 } from '../src/missions/day08'; import { DAY9 } from '../src/missions/day09'; import { DAY10 } from '../src/missions/day10';
import { seatHosts, demoWindows, demoLinux } from '../src/hosts/hosts';
import type { HostId } from '../src/missions/types';
import type { Host } from '../src/shell/types';
import { autoScore } from '../src/ui/submit';
import { solve } from '../src/missions/solve';

const acts = [DAY2, DAY3, DAY4, DAY5, DAY6, DAY7, DAY8, DAY9, DAY10].flatMap((p) => p.missions).filter((m) => m.kind === 'activity');
const dw = demoWindows(), dl = demoLinux();

describe('answer key for Manual submission · Verified records', () => {
  for (let n = 1; n <= 40; n++) it(`seat ${n}: full marks on all ${acts.length} activities`, () => {
    const s = seatHosts(n);
    const ctx = { facts: s.facts, hosts: { 'demo-win': dw, 'demo-linux': dl, 'seat-win': s.win, 'seat-linux': s.linux } as Record<HostId, Host> };
    const short: string[] = [];
    for (const m of acts) {
      const v = solve(m, ctx);
      if (!v) continue;
      // every box the grader checks is right (incl. "_found"-type totals); boxes it skips when empty are optional
      // (Activity 2.3 has 6 rows for 4 suspicious sources, so rows 5-6 stay empty)
      const g = m.worksheet!.grade!(v, ctx);
      const wrong = Object.entries(g).filter(([, x]) => !x.ok).map(([k]) => k);
      const sc = autoScore(m.worksheet!, v, ctx);
      const missing = Object.entries(sc.verdicts).filter(([k, ok]) => !ok && k in g).map(([k]) => k);
      if (wrong.length || missing.length) short.push(`${m.id}: ${[...wrong, ...missing].join(' ')}`);
      if (m.id !== 'd2-act2.3' && sc.auto !== sc.max) short.push(`${m.id} ${sc.auto}/${sc.max}`);
    }
    expect(short).toEqual([]);
  });
});
