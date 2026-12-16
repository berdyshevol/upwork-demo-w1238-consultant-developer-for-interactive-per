import { expect, type Page } from '@playwright/test';

/** Wait until the visitor's state has been written to the cookie. */
export async function waitSaved(page: Page) {
  await expect(page.getByTestId('save-status')).toHaveText('Saved to this browser');
}

export async function fillCalculator(page: Page, v: { income: string; taxes: string; savings: string; spending: string }) {
  await page.getByLabel('Monthly take-home income').fill(v.income);
  await page.getByLabel('Taxes & benefits').fill(v.taxes);
  await page.getByLabel('Savings', { exact: true }).fill(v.savings);
  await page.getByLabel('Spending', { exact: true }).fill(v.spending);
}

/** Choose jobs on the Goal & Jobs tab and generate plans (no key → seeded fallback). */
export async function pickAndGenerate(page: Page, jobs: string[]) {
  await page.goto('/maps/cash-flow');
  await page.getByRole('tab', { name: 'Goal & Jobs' }).click();
  for (const j of jobs) await page.getByRole('checkbox', { name: j }).check();
  await page.getByRole('button', { name: 'Generate Job Plans' }).click();
  for (const j of jobs) await expect(page.getByTestId(`plan-${slug(j)}`)).toBeVisible();
  await waitSaved(page);
}

export function slug(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}
