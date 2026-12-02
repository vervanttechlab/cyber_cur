// Batches: a second class signs in to its own Sheet (here a second fake server) and its own saved work on this computer,
// and Batch 1's saved work and Sheet are untouched.
import { test, expect } from '@playwright/test';
import { signInOnline } from './lab';

const SYNC2 = 'http://localhost:4181';
const KEY1 = 'ctm-virtual-lab:v1', KEY2 = 'ctm-virtual-lab:v1@b2';
const saved = (page: import('@playwright/test').Page, k: string) => page.evaluate((k) => { const s = localStorage.getItem(k); return s ? JSON.parse(s) : null; }, k);

test('Batch 2 has its own sign-in, saved work and Sheet; Batch 1 is untouched', async ({ page, request }) => {
  // Batch 1 (the default, no ?batch): exactly as before batches existed
  await signInOnline(page, request, 'ana.batch1@example.com', 'Ana Batch One');
  await expect(page.locator('body')).toContainText('Seat');
  await page.waitForTimeout(600);
  const b1 = await saved(page, KEY1);
  expect(b1.email).toBe('ana.batch1@example.com');

  // Batch 2 on the same computer: a fresh sign-in, not Batch 1's session
  await page.goto(`/?batch=b2&sync=${SYNC2}/exec`);
  await expect(page.getByRole('button', { name: 'Send me a code' })).toBeVisible();
  await page.getByLabel('Your full name').fill('Ben Batch Two');
  await page.getByLabel('Email').fill('ben.batch2@example.com');
  await page.getByRole('button', { name: 'Send me a code' }).click();
  const { code } = await (await request.get(`${SYNC2}/__code?email=ben.batch2@example.com`)).json();
  await page.getByLabel('Code').fill(code);
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.waitForTimeout(600);
  expect((await saved(page, KEY2)).email).toBe('ben.batch2@example.com');
  expect(await saved(page, KEY1)).toEqual(b1); // Batch 1's saved work on this computer is unchanged
  expect(await page.evaluate(() => localStorage.getItem('ctm-batch'))).toBe('b2');

  // each Sheet has only its own trainee
  const emails = async (base: string) => ((await (await request.get(`${base}/__progress`)).json()) as unknown[][]).map((r) => r[0]);
  expect(await emails('http://localhost:4180')).toContain('ana.batch1@example.com');
  expect(await emails('http://localhost:4180')).not.toContain('ben.batch2@example.com');
  expect(await emails(SYNC2)).toContain('ben.batch2@example.com');
  expect(await emails(SYNC2)).not.toContain('ana.batch1@example.com');

  // back to Batch 1: Ana's session comes back as it was
  await page.goto(`/?batch=b1&sync=http://localhost:4180/exec`);
  await page.waitForTimeout(600);
  expect((await saved(page, KEY1)).email).toBe('ana.batch1@example.com');
  await expect(page.getByRole('button', { name: 'Send me a code' })).toHaveCount(0);
});
