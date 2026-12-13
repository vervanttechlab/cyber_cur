// Day 10 (Post-Test) and Day 11-15 (Institutional Assessment): one label each, locked or active per batch from the Trainer board,
// one post with the links to copy, and an assessment that never shows the trainee which answers are right.
import { test, expect, type Page } from '@playwright/test';
import { openMission, signInOnline, statusBar } from './lab';

const SYNC = 'http://localhost:4180';
const type = async (page: Page, line: string) => {
  await page.locator('.term.show .xterm-helper-textarea').focus();
  await page.keyboard.type(line, { delay: 2 }); await page.keyboard.press('Enter'); await page.waitForTimeout(200);
};
const poll = (p: Page) => p.evaluate(() => window.dispatchEvent(new Event('focus')));

test('the trainer locks, activates and shares; the trainee is guided and sees no marks', async ({ page, request, browser }) => {
  test.setTimeout(120000);
  await request.post(`${SYNC}/__setting`, { data: { name: 'Trainer Emails', value: 'rosa.day11@example.com' } });
  await request.post(`${SYNC}/__setting`, { data: { name: 'Open Days', value: '' } });
  await request.post(`${SYNC}/__roster`, { data: { email: 'ana.day11@example.com', name: 'Ana Cruz', seat: 29 } });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 860 }, permissions: ['clipboard-read', 'clipboard-write'] });
  const t = await ctx.newPage();
  await signInOnline(t, request, 'rosa.day11@example.com', 'Rosa Bautista');
  await expect(t.locator('#as-state')).toHaveText('ACTIVE'); // Batch 1 is active by default

  // lock it: the trainee sees a lock on both, cannot open a task, and has no evidence files
  await t.locator('#as-toggle').click(); await t.locator('#as-toggle').click();
  await expect(t.locator('#as-state')).toHaveText('LOCKED');
  await expect(t.locator('#as-copy')).toBeDisabled();
  await signInOnline(page, request, 'ana.day11@example.com', 'Ana Cruz');
  const exam = page.locator('#view .daysrow', { hasText: 'Post-Test' }), block = page.locator('#view .daysrow', { hasText: 'Institutional Assessment' });
  await expect(exam).toContainText('Day 10'); await expect(exam).toContainText('LOCKED');
  await expect(block).toContainText('Day 11–15'); await expect(block).toContainText('LOCKED');
  await page.evaluate(() => { location.hash = '#/m/d11-act11.1'; });
  await expect(page.locator('#view .gate-note')).toContainText('not active yet for Batch 1');
  await page.evaluate(() => { location.hash = '#/lesson/11'; });
  await expect(page.locator('#view .gate-note')).toContainText('not active yet');
  await page.evaluate(() => { location.hash = '#/post-test'; });
  await expect(page.locator('#view .gate-note')).toContainText('not active yet for Batch 1');
  await openMission(page, 'workspace');
  await page.locator('#host-tabs button', { hasText: 'my copy' }).last().click();
  await type(page, 'ls ~/assessment');
  await expect.poll(async () => (await page.locator('.term.show .xterm-rows').innerText())).toContain('No such file');

  // activate it, copy the post
  await t.locator('#as-toggle').click(); await t.locator('#as-toggle').click();
  await expect(t.locator('#as-state')).toHaveText('ACTIVE');
  await t.locator('#as-copy').click();
  await expect(t.locator('#toast')).toContainText('Copied');
  const post = await t.evaluate(() => navigator.clipboard.readText());
  expect(post).toContain('https://vervanttechlab.github.io/ctm-virtual-lab/?batch=b1#/day/11');
  expect(post).toContain('DAY 11–15 · INSTITUTIONAL ASSESSMENT');
  expect(post).toContain('https://vervanttechlab.github.io/ctm-virtual-lab/posttest/?batch=b1');
  await t.locator('.ascard summary').click();
  await t.locator('#as-text').fill(post + '\nSee you at 8:00 AM.');
  await t.locator('#bd-refresh').click();
  await expect(t.locator('#as-text')).toHaveValue(/See you at 8:00 AM/); // a redraw keeps the trainer's edits
  await t.waitForTimeout(5400);
  await t.screenshot({ path: 'e2e/shots/42-assessment-share.png' });
  await poll(page);
  await page.evaluate(() => { location.hash = '#/'; });
  await expect(block).toContainText('OPEN TODAY');
  await block.scrollIntoViewIfNeeded();
  await page.waitForTimeout(5400);
  await page.screenshot({ path: 'e2e/shots/43-assessment-home.png' });

  // the link from the post: seven tasks
  await page.evaluate(() => { location.hash = '#/day/11'; });
  await expect(page.locator('#view .actsrow[data-m]')).toHaveCount(7);
  await page.screenshot({ path: 'e2e/shots/44-assessment-tasks.png' });
  await openMission(page, 'd11-act11.1');
  await page.locator('#host-tabs button', { hasText: 'Ubuntu' }).click();
  await type(page, 'cat ~/assessment/alert_queue.csv');
  await expect.poll(async () => (await page.locator('.term.show .xterm-rows').innerText()).replace(/\n/g, '')).toContain('acknowledged');
  await page.locator('[data-k="new"]').fill('99');
  await page.locator('[data-k="host"]').fill('WRONG-PC');
  await page.getByRole('button', { name: 'Save and check for blanks' }).click();
  await expect(page.locator('#nb-body')).toContainText('2 of 8 answers filled in');
  await expect(page.locator('.mark')).toHaveCount(0);
  await expect(statusBar(page)).not.toContainText('correct');
  expect(await page.locator('body').innerText()).not.toMatch(/Day 11(?!–15)|Day 1[2-5]|Capstone/i);
  await page.waitForTimeout(5400);
  await page.screenshot({ path: 'e2e/shots/45-assessment-task1.png' });
  await page.locator('#btn-submit').click();
  await expect(page.locator('#submit-dlg')).toContainText('2 / 8');
  await expect(page.locator('#submit-dlg')).not.toContainText('correct');
  await page.locator('#sb-go').click();
  await expect(page.locator('#submit-dlg')).toContainText('is with your trainer');
  await expect(page.locator('#submit-dlg')).not.toContainText('score');
  await page.locator('#submit-dlg [data-close]').last().click();
  for (const h of ['#/day/11', '#/progress']) {
    await page.evaluate((x) => { location.hash = x; }, h);
    await page.waitForFunction((x) => document.body.dataset.route === x, h);
    await expect(page.locator('#view')).not.toContainText('0/8');
  }

  // the trainer sees the marks (not late: the assessment was active) and grades it
  await t.evaluate(() => { location.hash = '#/board/11'; });
  await t.locator('#bd-refresh').click();
  const cell = t.locator('.bcell[data-email="ana.day11@example.com"][data-act="d11-act11.1"]'), det = t.locator('#board-dlg');
  await expect(cell).toContainText('0/8'); await expect(cell).not.toContainText('LATE');
  await cell.click();
  await expect(det.locator('.dsum')).toContainText('Re-checked on seat 29');
  await det.getByRole('button', { name: 'Not Yet Competent' }).click();
  await det.locator('#dt-fb').fill('Read rule S1.2 again.');
  await det.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(cell).toContainText('NYC');
});
