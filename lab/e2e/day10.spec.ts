// Day 10 (Institutional Assessment) in the app: the trainee is guided but never sees which answers are right; the trainer does.
import { test, expect, type Page } from '@playwright/test';
import { openDay, openMission, signInOnline, statusBar } from './lab';

const SYNC = 'http://localhost:4180';
const type = async (page: Page, line: string) => {
  await page.locator('.term.show .xterm-helper-textarea').focus();
  await page.keyboard.type(line, { delay: 2 }); await page.keyboard.press('Enter'); await page.waitForTimeout(150);
};
const flat = async (page: Page) => (await page.locator('.term.show .xterm-rows').innerText()).replace(/\n/g, '');

test('Day 10: guided, no marks for the trainee, marks for the trainer', async ({ page, request, browser }) => {
  test.setTimeout(120000);
  await request.post(`${SYNC}/__setting`, { data: { name: 'Trainer Emails', value: 'rosa.day10@example.com' } });
  await request.post(`${SYNC}/__setting`, { data: { name: 'Open Days', value: '10' } });
  await request.post(`${SYNC}/__roster`, { data: { email: 'ana.day10@example.com', name: 'Ana Cruz', seat: 11 } });
  await signInOnline(page, request, 'ana.day10@example.com', 'Ana Cruz');
  await openDay(page, 10);
  await expect(page.locator('#view')).toContainText('Institutional Assessment');
  await page.screenshot({ path: 'e2e/shots/36-day10-tasks.png' });
  await openMission(page, 'd10-act10.1');
  await expect(page.locator('#missions')).toContainText('You should see');
  await page.locator('#host-tabs button', { hasText: 'Ubuntu' }).click();
  await type(page, 'cat ~/day10/alert_queue.csv');
  await expect.poll(() => flat(page)).toContain('acknowledged');
  await page.locator('[data-k="new"]').fill('99');
  await page.locator('[data-k="host"]').fill('WRONG-PC');
  await page.getByRole('button', { name: 'Save and check for blanks' }).click();
  await expect(page.locator('#nb-body')).toContainText('2 of 8 answers filled in');
  await expect(page.locator('.mark')).toHaveCount(0);
  await expect(page.locator('[data-k].ok, [data-k].no')).toHaveCount(0);
  await expect(statusBar(page)).not.toContainText('correct');
  await page.waitForTimeout(5400);
  await page.screenshot({ path: 'e2e/shots/37-day10-task1.png' });
  await page.locator('#btn-submit').click();
  await expect(page.locator('#submit-dlg')).toContainText('2 / 8');
  await expect(page.locator('#submit-dlg')).not.toContainText('correct');
  await page.locator('#sb-go').click();
  await expect(page.locator('#submit-dlg')).toContainText('is with your trainer');
  await expect(page.locator('#submit-dlg')).not.toContainText('score');
  await page.locator('#submit-dlg [data-close]').last().click();
  for (const h of ['#/day/10', '#/progress']) {
    await page.evaluate((x) => { location.hash = x; }, h);
    await page.waitForFunction((x) => document.body.dataset.route === x, h);
    await expect(page.locator('#view')).not.toContainText('0/8');
  }
  const t = await (await browser.newContext({ viewport: { width: 1440, height: 860 } })).newPage();
  await signInOnline(t, request, 'rosa.day10@example.com', 'Rosa Bautista');
  await t.evaluate(() => { location.hash = '#/board/10'; });
  const cell = t.locator('.bcell[data-email="ana.day10@example.com"][data-act="d10-act10.1"]'), det = t.locator('#board-dlg');
  await expect(cell).toContainText('0/8');
  await cell.click();
  await expect(det.locator('.dsum')).toContainText('Re-checked on seat 11');
  await expect(det.locator('.dsum')).not.toContainText('Differs');
  await det.getByRole('button', { name: 'Not Yet Competent' }).click(); // graded: no submission is left waiting for the specs that follow
  await det.locator('#dt-fb').fill('Read rule S1.2 again.');
  await det.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(cell).toContainText('NYC');
});
