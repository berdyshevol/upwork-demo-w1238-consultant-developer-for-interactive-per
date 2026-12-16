import { test, expect } from '@playwright/test';

test('AC1: all eight MAPs appear in two labeled groups and Cash Flow Allocation opens its interactive page', async ({ page }) => {
  await page.goto('/');
  const foundational = page.getByTestId('group-foundational');
  const financial = page.getByTestId('group-financial');
  await expect(foundational.getByRole('heading', { name: 'Foundational MAPs' })).toBeVisible();
  await expect(financial.getByRole('heading', { name: 'Financial MAPs' })).toBeVisible();
  await expect(foundational.getByTestId('map-card')).toHaveCount(4);
  await expect(financial.getByTestId('map-card')).toHaveCount(4);
  await expect(page.getByText('Why this matters').first()).toBeVisible();
  // seven of eight are overview-only
  await expect(page.getByText('Coming in Phase 2')).toHaveCount(7);

  await page.getByRole('link', { name: 'Open the Cash Flow Allocation MAP' }).click();
  await expect(page).toHaveURL(/\/maps\/cash-flow/);
  await expect(page.getByRole('heading', { name: 'Cash Flow Allocation', level: 1 })).toBeVisible();
  for (const t of ['Learn', 'Tool', 'Assess', 'Goal & Jobs']) {
    await expect(page.getByRole('tab', { name: t })).toBeVisible();
  }
});

test('AC1b: Learn panel lesson cards navigate with next and previous', async ({ page }) => {
  await page.goto('/maps/cash-flow');
  await expect(page.getByText('Lesson 1 of 4')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Previous lesson' })).toBeDisabled();
  await page.getByRole('button', { name: 'Next lesson' }).click();
  await expect(page.getByText('Lesson 2 of 4')).toBeVisible();
  await page.getByRole('button', { name: 'Previous lesson' }).click();
  await expect(page.getByText('Lesson 1 of 4')).toBeVisible();
});
