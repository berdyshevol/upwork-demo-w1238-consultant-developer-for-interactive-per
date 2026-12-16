import { test, expect } from '@playwright/test';
import { fillCalculator, pickAndGenerate, waitSaved } from './helpers';

test('AC5: reloading keeps all entries, and Reset demo clears them', async ({ page }) => {
  await page.goto('/maps/cash-flow');
  await page.getByRole('tab', { name: 'Tool' }).click();
  await fillCalculator(page, { income: '3200', taxes: '800', savings: '200', spending: '2050' });
  await waitSaved(page);

  // assessment: 10+10+10+10+5 = 45
  await page.getByRole('tab', { name: 'Assess' }).click();
  for (let q = 1; q <= 4; q++) await page.getByTestId(`q${q}-opt2`).check();
  await page.getByTestId('q5-opt1').check();
  await expect(page.getByTestId('assessment-score')).toHaveText('45');
  await expect(page.getByTestId('assessment-label')).toHaveText('Getting started');
  await waitSaved(page);

  await page.getByRole('tab', { name: 'Goal & Jobs' }).click();
  await page.getByLabel('Goal').fill('Build $1,000 emergency fund by June');
  await page.getByLabel('Target amount').fill('1000');
  await page.getByLabel('Target date').fill('2027-06-30');
  await waitSaved(page);

  await pickAndGenerate(page, ['Weekly spending review']);
  await page.goto('/plan');
  await page.getByLabel('Day for Weekly spending review').selectOption('Sun');
  await page.getByLabel('Time for Weekly spending review').selectOption('19:00');
  await page.getByTestId('job-weekly-spending-review').getByRole('checkbox').first().check();
  await waitSaved(page);

  await page.reload();
  await expect(page.getByTestId('slot-Sun-19:00')).toContainText('Weekly spending review');
  await expect(page.getByTestId('job-weekly-spending-review').getByRole('checkbox').first()).toBeChecked();

  await page.goto('/maps/cash-flow');
  await page.getByRole('tab', { name: 'Tool' }).click();
  await expect(page.getByLabel('Monthly take-home income')).toHaveValue('3200');
  await expect(page.getByTestId('unallocated')).toHaveText('$150');
  await page.getByRole('tab', { name: 'Assess' }).click();
  await expect(page.getByTestId('assessment-score')).toHaveText('45');
  await page.getByRole('tab', { name: 'Goal & Jobs' }).click();
  await expect(page.getByLabel('Goal')).toHaveValue('Build $1,000 emergency fund by June');
  await expect(page.getByTestId('plan-weekly-spending-review')).toBeVisible();

  // Reset
  await page.getByRole('button', { name: 'Reset demo' }).click();
  await page.getByRole('button', { name: 'Yes, clear my data' }).click();
  await waitSaved(page);
  await page.reload();
  await page.getByRole('tab', { name: 'Goal & Jobs' }).click();
  await expect(page.getByLabel('Goal')).toHaveValue('');
  await expect(page.getByTestId('plan-weekly-spending-review')).toHaveCount(0);
  await page.goto('/plan');
  await expect(page.getByText('No jobs yet')).toBeVisible();
});

test('AC5b: a corrupted state cookie falls back to an empty journey instead of crashing', async ({ page, context, baseURL }) => {
  await context.addCookies([{ name: 'yfj_state', value: 'not-valid-json!!', url: baseURL! }]);
  await page.goto('/plan');
  await expect(page.getByText('No jobs yet')).toBeVisible();
});
