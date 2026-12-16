import { test, expect } from '@playwright/test';
import { pickAndGenerate, waitSaved } from './helpers';

test('AC4: assigning a job to a calendar slot and checking off steps updates the progress bars', async ({ page }) => {
  await pickAndGenerate(page, ['Set up automatic transfer', 'Weekly spending review']);
  await page.getByRole('link', { name: 'Weekly Plan' }).first().click();
  await expect(page).toHaveURL(/\/plan/);

  await page.getByLabel('Day for Weekly spending review').selectOption('Sun');
  await page.getByLabel('Time for Weekly spending review').selectOption('19:00');
  await expect(page.getByTestId('slot-Sun-19:00')).toContainText('Weekly spending review');

  const job = page.getByTestId('job-weekly-spending-review');
  const bar = page.getByRole('progressbar', { name: 'Weekly spending review progress' });
  const mapBar = page.getByRole('progressbar', { name: 'Cash Flow Allocation MAP progress' });
  await expect(bar).toHaveAttribute('aria-valuenow', '0');
  await expect(mapBar).toHaveAttribute('aria-valuenow', '0');

  const steps = job.getByRole('checkbox');
  const n = await steps.count();
  await steps.nth(0).check();
  await steps.nth(1).check();
  await expect(bar).toHaveAttribute('aria-valuenow', String(Math.round((2 / n) * 100)));
  await expect(mapBar).not.toHaveAttribute('aria-valuenow', '0');
  await waitSaved(page);
});
