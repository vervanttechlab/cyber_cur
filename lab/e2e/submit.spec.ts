// Submissions and the trainer board (DAL3-style), against the real Code.gs on the local fake server:
// a trainee submits -> the trainer sees it, re-checked on the trainee's seat -> verdict + feedback -> the trainee sees it
// -> returned for redo -> the trainee submits again (attempt 2). Screenshots e2e/shots/60-*.
import { test, expect, type Page } from '@playwright/test';
import { openDay, openMission, statusBar, menu, signInOnline } from './lab';

const SYNC = 'http://localhost:4180';
async function type(page: Page, line: string) {
  await page.locator('.term.show .xterm-helper-textarea').focus();
  await page.keyboard.type(line, { delay: 2 });
  await page.keyboard.press('Enter');
  await page.waitForTimeout(150);
}
const poll = (page: Page) => page.evaluate(() => window.dispatchEvent(new Event('focus'))); // the lab checks in on focus

test('submit an activity, the trainer grades it and returns it for redo, the trainee submits again', async ({ browser, request }) => {
  test.setTimeout(120000);
  await request.post(`${SYNC}/__setting`, { data: { name: 'Trainer Emails', value: 'coach.submit@example.com' } });
  await request.post(`${SYNC}/__setting`, { data: { name: 'Open Days', value: '2' } });
  await request.post(`${SYNC}/__roster`, { data: { email: 'kim.submit@example.com', name: 'Kim Aquino', seat: 15, team: 'Blue Team' } });

  // the trainee works Activity 2.1 and submits it
  const kim = await (await browser.newContext({ viewport: { width: 1440, height: 860 } })).newPage();
  await signInOnline(kim, request, 'kim.submit@example.com', 'Kim Aquino');
  await expect(kim.locator('#who')).toContainText('Seat 15');
  await openMission(kim, 'd2-act2.1');
  await type(kim, 'ipconfig');
  await kim.locator('[data-k="t.ip.wc"]').fill('ipconfig');
  await kim.locator('[data-k="t.ip.wr"]').fill('10.10.20.115');
  await kim.locator('[data-k="t.gw.wr"]').fill('10.10.20.254'); // wrong on purpose
  await kim.getByRole('button', { name: 'Check my answers' }).click();
  await kim.locator('#btn-submit').click();
  const dlg = kim.locator('#submit-dlg');
  await expect(dlg).toContainText('Submit Activity 2.1?');
  await expect(dlg).toContainText('2 / 25'); // the auto-checked answers (an empty answer counts as wrong)
  await kim.screenshot({ path: 'e2e/shots/60-submit-dialog.png' });
  await dlg.getByRole('button', { name: 'Submit' }).click();
  await expect(dlg).toContainText('is with your trainer');
  await dlg.getByRole('button', { name: 'Stay here' }).click();
  await expect(statusBar(kim)).toContainText('Submitted 2/25 (attempt 1)');
  await expect(kim.locator('#btn-submit')).toHaveText('Submit again');
  await openDay(kim, 2);
  await expect(kim.locator('#view .row[data-m="d2-act2.1"]')).toContainText('SUBMITTED');
  await expect(kim.locator('#view .row[data-m="d2-act2.1"]')).toContainText('waiting for trainer');

  // the trainer opens the board: the work, re-checked on seat 15
  const coach = await (await browser.newContext({ viewport: { width: 1440, height: 860 } })).newPage();
  await signInOnline(coach, request, 'coach.submit@example.com', 'Coach Rosa');
  await expect(coach.locator('#bd-day')).toHaveValue('2'); // a trainer lands on the Trainer board
  await expect(coach.locator('#crumbs')).toHaveText('Trainer board');
  const cell = coach.locator('.bcell[data-email="kim.submit@example.com"][data-act="d2-act2.1"]');
  await expect(cell).toContainText('2/25');
  await expect(cell).toContainText('NEW');
  await expect(coach.locator('#bd-next')).toContainText('Grade next (1 waiting');
  await coach.screenshot({ path: 'e2e/shots/61-trainer-board.png' });
  await cell.click();
  const det = coach.locator('#board-dlg');
  await expect(det).toContainText('Kim Aquino · Activity 2.1');
  await expect(det.locator('.dsum')).toContainText('Re-checked on seat 15');
  await expect(det.locator('.dsum')).not.toContainText('Differs');
  await expect(det.locator('.ptable')).toContainText('10.10.20.115');
  await expect(det).toContainText('ipconfig'); // the command log
  await det.getByRole('button', { name: 'Not Yet Competent' }).click();
  await det.locator('#dt-fb').fill('- Check the default gateway line of ipconfig.');
  await coach.screenshot({ path: 'e2e/shots/62-trainer-detail.png' });
  await det.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(det).toBeHidden();
  await expect(cell).toContainText('NYC');

  // the trainee sees the verdict and the feedback
  await poll(kim);
  await expect(kim.locator('#toast')).toContainText('NOT YET COMPETENT');
  await expect(kim.locator('#view .row[data-m="d2-act2.1"]')).toContainText('NOT YET COMPETENT');
  await expect(kim.locator('#view .row[data-m="d2-act2.1"] .feedback')).toContainText('Check the default gateway');

  // returned for redo
  await cell.click();
  await det.getByRole('button', { name: 'Return for redo…' }).click();
  await det.locator('#dt-redo-note').fill('Fix the gateway, then submit again.');
  await det.getByRole('button', { name: 'Return to the trainee' }).click();
  await expect(cell).toContainText('REDO');
  await poll(kim);
  await expect(kim.locator('#view .row[data-m="d2-act2.1"]')).toContainText('REDO');
  await openMission(kim, 'd2-act2.1');
  await expect(kim.locator('#missions .note')).toContainText('Fix the gateway, then submit again.');
  await kim.locator('[data-k="t.gw.wr"]').fill('10.10.20.1');
  await kim.locator('#btn-submit').click();
  await expect(dlg).toContainText('3 / 25');
  await dlg.getByRole('button', { name: 'Submit' }).click();
  await expect(dlg).toContainText('Attempt 2');

  // the board: attempt 2 waits for a verdict; both attempts are kept
  await coach.locator('#bd-refresh').click();
  await expect(cell).toContainText('3/25');
  await expect(cell).toContainText('×2');
  await expect(cell).toContainText('NEW');
  await cell.click();
  await expect(det.locator('[data-attempt]')).toHaveCount(2);
  await det.getByRole('button', { name: 'Competent', exact: true }).click();
  await det.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(cell).toContainText('C');
  // the trainer's Day page shows the class, not the trainer's own progress; previews have no Watch first and no Submit
  await openDay(coach, 2);
  await expect(coach.locator('#view .row[data-m="d2-act2.1"]')).toContainText(/1\/\d+ submitted/); // the shared test server has the trainees of the other specs too
  await expect(coach.locator('#view .trainer-banner')).toBeVisible();
  await coach.screenshot({ path: 'e2e/shots/63-trainer-day.png' });
  await openMission(coach, 'd2-act2.1', { skipVideo: false });
  await expect(coach.locator('#watch')).toBeHidden();
  await expect(coach.locator('#btn-submit')).toBeHidden();
  await coach.evaluate(() => { location.hash = '#/board/2'; });
  await expect(cell).toContainText('C');
  // "✓ Day 2 C": every other Day 2 activity of Kim's becomes Competent in one click (it asks once more first), no dialog
  const dayBtn = coach.locator('.bd-day[data-email="kim.submit@example.com"]');
  await dayBtn.click();
  await expect(dayBtn).toHaveText('Sure? Click again');
  await dayBtn.click();
  await expect(coach.locator('#toast')).toContainText('Kim Aquino · Day 2:');
  await expect(coach.locator('#toast')).toContainText('marked Competent');
  await expect(dayBtn).toHaveCount(0);
  const row = coach.locator('tr', { has: coach.locator('a.tname', { hasText: 'Kim Aquino' }) });
  await expect(row.locator('.daydone')).toHaveText('Day 2 ✓');
  await expect(row.locator('.bcell .tag.good')).toHaveCount(await row.locator('.bcell').count());
  await coach.screenshot({ path: 'e2e/shots/64-trainer-day-marked.png' });
  // Top trainees: the day's ranking in one page, by the work score
  await expect(kim.locator('#sync')).toHaveText(/Saved online \d/, { timeout: 15000 }); // Kim's commands and checks are on the server
  await coach.locator('#bd-top').click();
  await coach.waitForFunction(() => document.body.dataset.route === '#/top/2');
  const top = coach.locator('.tp-table tbody tr', { hasText: 'Kim Aquino' });
  // ranked on the work, not the grades: 4 C (3 from the day button) but only Activity 2.1 has work behind it
  await expect(top).toContainText('4 C');
  await expect(top.locator('td').nth(3)).toContainText('3/47'); // the saved answers re-checked on seat 15: 3/25 + 0/10 + 0/7 + 0/5
  await expect(top.locator('td').nth(4)).toHaveText('0');       // no evidence pinned
  await expect(top.locator('td').nth(5)).toHaveText('1');       // ipconfig
  const score = Number(await top.locator('td.tp-pct b').innerText());
  expect(score).toBeGreaterThan(0);
  expect(score).toBeLessThan(25);
  await expect(coach.locator('.tp-head h2')).toContainText('Top 15 trainees · Day 2');
  await coach.screenshot({ path: 'e2e/shots/67-top-trainees.png' });
  await coach.locator('#tp-day').selectOption('0');
  await coach.waitForFunction(() => document.body.dataset.route === '#/top/0');
  await expect(coach.locator('.tp-head h2')).toContainText('All days');
  await coach.evaluate(() => { location.hash = '#/board/2'; });

  // "✉ Manual…": Kim sent Day 2 on Messenger; the trainer checked the evidence there and records Manual submission · Verified
  await coach.locator('.bd-turnin[data-email="kim.submit@example.com"]').click();
  const ti = coach.locator('#board-dlg');
  await expect(ti).toContainText('Manual submission · Verified · Kim Aquino · Day 2');
  const r21 = ti.locator('tr', { hasText: 'Activity 2.1' }), r22 = ti.locator('tr', { hasText: 'Activity 2.2' });
  await expect(r21).toContainText('already submitted in the lab (attempt 2, C)');
  await expect(r21).toContainText('3/25');                                 // Kim's own answers, re-checked on seat 15
  await expect(r21.locator('input')).not.toBeChecked();                     // already submitted: not ticked
  await expect(r22).toContainText('marked C on the board');
  await expect(r22).toContainText('no lab work saved: the record only');
  await expect(r22.locator('input')).toBeChecked();
  await expect(ti.locator('#ti-go')).toBeDisabled();                       // until the trainer confirms the check
  await ti.locator('#ti-v').check();
  await ti.locator('#ti-at').fill('2026-12-04T15:30');
  await coach.screenshot({ path: 'e2e/shots/68-manual-submission.png' });
  await ti.getByRole('button', { name: 'Record 3 activities as Manual submission · Verified' }).click();
  await expect(ti).toBeHidden();
  await expect(coach.locator('#toast')).toContainText('Kim Aquino · Day 2: 3 activities recorded as Manual submission · Verified, Competent');
  const c22 = coach.locator('.bcell[data-email="kim.submit@example.com"][data-act="d2-act2.2"]');
  await expect(c22).toContainText('✉ Manual · Verified');
  await c22.click();
  await expect(det).toContainText('Manual submission · Verified.');
  await expect(det).toContainText('Sent outside the lab (Messenger)');
  await expect(det).toContainText('No lab work was saved for this activity');
  await expect(det).toContainText('answer key for seat 15, verified by the trainer against the Messenger submission');
  await expect(det.locator('.dsum')).toContainText('10 / 10');            // Activity 2.2: the key scores full marks on seat 15
  await coach.screenshot({ path: 'e2e/shots/69-manual-record.png' });
  await expect(det.locator('#dt-fb')).toHaveValue('Manual submission · Verified (Messenger)');
  await det.locator('#dt-close').click();
  // Top trainees: the verified activities count in full, flagged
  await coach.locator('#bd-top').click();
  await coach.waitForFunction(() => document.body.dataset.route === '#/top/2');
  await expect(top).toContainText('✉ 3 manual · verified');
  expect(Number(await top.locator('td.tp-pct b').innerText())).toBeGreaterThan(75);
  await coach.evaluate(() => { location.hash = '#/board/2'; });
  await poll(kim);
  await openDay(kim, 2);
  await expect(kim.locator('#view .row[data-m="d2-act2.2"]')).toContainText('COMPETENT');
  const dl = coach.waitForEvent('download');
  await coach.locator('#bd-csv').click();
  expect((await dl).suggestedFilename()).toMatch(/^CTM_Grades_\d{4}-\d\d-\d\d\.csv$/);

  // trainees never reach the board
  await kim.evaluate(() => { location.hash = '#/board'; });
  await kim.waitForFunction(() => document.body.dataset.route === '#/');
});
