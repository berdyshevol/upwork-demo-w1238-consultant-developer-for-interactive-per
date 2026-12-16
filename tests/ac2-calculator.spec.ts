import { test, expect } from '@playwright/test';
import { fillCalculator } from './helpers';

test('AC2: entering income and allocations updates totals, unallocated and the chart against the guideline as you type', async ({ page }) => {
  await page.goto('/maps/cash-flow');
  await page.getByRole('tab', { name: 'Tool' }).click();
  await fillCalculator(page, { income: '3200', taxes: '800', savings: '200', spending: '2050' });

  await expect(page.getByTestId('total-allocated')).toHaveText('$3,050');
  await expect(page.getByTestId('unallocated')).toHaveText('$150');
  await expect(page.getByTestId('pct-savings')).toHaveText('6%');
  await expect(page.getByTestId('guideline-savings')).toHaveText('20%');
  await expect(page.getByTestId('allocation-chart')).toBeVisible();
  await expect(page.getByTestId('allocation-chart').locator('.recharts-bar-rectangle').first()).toBeVisible();
  await expect(page.getByText('Savings is 14 points below the 20% guideline')).toBeVisible();

  // live update while typing
  await page.getByLabel('Savings', { exact: true }).fill('350');
  await expect(page.getByTestId('unallocated')).toHaveText('$0');
  await expect(page.getByTestId('pct-savings')).toHaveText('11%');
});

test('AC2b: allocating more than income is flagged as over-allocated', async ({ page }) => {
  await page.goto('/maps/cash-flow');
  await page.getByRole('tab', { name: 'Tool' }).click();
  await fillCalculator(page, { income: '2000', taxes: '500', savings: '400', spending: '1300' });
  await expect(page.getByTestId('unallocated')).toHaveText('-$200');
  await expect(page.getByText('Over-allocated by $200')).toBeVisible();
});
