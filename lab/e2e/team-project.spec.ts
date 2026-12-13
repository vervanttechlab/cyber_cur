// Day 11-15 as a team project: the trainer turns it on, one member submits for the team, the Teams page shows who, one verdict reaches the members.
import { test, expect, type Page } from '@playwright/test';
import { openMission, signInOnline } from './lab';

const SYNC = 'http://localhost:4180';
const poll = (p: Page) => p.evaluate(() => window.dispatchEvent(new Event('focus')));
const go = (p: Page, h: string) => p.evaluate((x) => { location.hash = x; }, h);

test('one member submits for the team; one verdict reaches every member with a task of their own', async ({ browser, request }) => {
  test.setTimeout(150000);
  const set = (name: string, value: string) => request.post(`${SYNC}/__setting`, { data: { name, value } });
  await set('Trainer Emails', 'rosa.team@example.com'); await set('Assessment Active', 'YES');
  const people = [['ana.tp@example.com', 'Ana Cruz', 25], ['ben.tp@example.com', 'Ben Reyes', 26]] as const;
  for (const [email, name, seat] of people) await request.post(`${SYNC}/__roster`, { data: { email, name, seat, team: 'Team Bayani' } });
  const open = async (email: string, name: string) => { const p = await (await browser.newContext({ viewport: { width: 1440, height: 860 } })).newPage(); await signInOnline(p, request, email, name); return p; };
  const t = await open('rosa.team@example.com', 'Rosa Bautista');
  await expect(t.locator('#as-team')).toContainText('INDIVIDUAL');
  await t.locator('#as-teambtn').click(); await t.locator('#as-teambtn').click();
  await expect(t.locator('#as-team')).toContainText('TEAM PROJECT');
  await expect(t.locator('#as-text')).toHaveValue(/TEAM PROJECT/);

  const ana = await open(people[0][0], people[0][1]), ben = await open(people[1][0], people[1][1]);
  await go(ana, '#/day/11');
  await expect(ana.locator('#team-note')).toContainText('Team Bayani'); await expect(ana.locator('#team-note')).toContainText('You must submit at least one task yourself');
  const submit = async (p: Page, id: string, says: string) => {
    await openMission(p, id); await p.locator('#btn-submit').click();
    await expect(p.locator('#submit-dlg')).toContainText(says); await p.locator('#sb-go').click();
    await expect(p.locator('#submit-dlg')).toContainText('is with your trainer'); await p.locator('#submit-dlg [data-close]').last().click();
  };
  await submit(ana, 'd11-act11.1', 'for the whole team');
  await poll(ben); await go(ben, '#/day/11');
  const row = ben.locator('.actsrow[data-m="d11-act11.1"]');
  await expect(row).toContainText('by Ana Cruz'); await expect(row).toContainText('NEEDS YOUR OWN TASK');

  // the trainer sees who submitted on the Teams page, and grades it there
  await go(t, '#/teams');
  const team = t.locator('tr[data-tp="Team Bayani"]');
  await expect(team).toContainText('1/7 submitted'); await expect(team).toContainText('Ana Cruz'); await expect(team).toContainText('NEEDS OWN TASK Ben Reyes');
  await team.locator('.tp-cell').first().click();
  await expect(t.locator('#board-dlg')).toContainText('Your verdict also goes to Ben Reyes');
  await t.locator('#board-dlg').getByRole('button', { name: 'Competent', exact: true }).click();
  await t.locator('#board-dlg').getByRole('button', { name: 'Save', exact: true }).click();
  await expect(team).toContainText('1 C');

  // Ben submits a task of his own: the team result now counts for him, and he cannot submit Ana's task again
  await submit(ben, 'd11-act11.2', 'for the whole team');
  await openMission(ben, 'd11-act11.1');
  await expect(ben.locator('#btn-submit')).toBeDisabled(); await expect(ben.locator('#btn-submit')).toHaveText('Submitted by Ana Cruz');
  await go(ben, '#/day/11');
  await expect(row).toContainText('COMPETENT'); await expect(ben.locator('#team-note')).toContainText('the team results count for you');
  await ben.waitForTimeout(5400); await ben.screenshot({ path: 'e2e/shots/48-team-trainee.png' });
  await go(t, '#/board/11'); await t.locator('#bd-refresh').click();
  await expect(t.locator('.bcell[data-email="ben.tp@example.com"][data-act="d11-act11.1"]')).toContainText('by Ana Cruz');
  await t.waitForTimeout(5400); await t.screenshot({ path: 'e2e/shots/49-team-board.png' });
  await go(t, '#/teams'); await expect(team).toContainText('EVERY MEMBER SUBMITTED');
  await t.waitForTimeout(800); await t.screenshot({ path: 'e2e/shots/49-team-page.png' });
  // leave the shared test server as other specs expect it
  await set('Assessment Team Project', '');
});
