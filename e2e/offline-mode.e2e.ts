import { expect, test } from '@playwright/test';

test.describe('PWA offline mode and JSON backup', () => {
  test('works offline after service worker caches app shell and assets', async ({
    page,
    context,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    // Wait for service worker to be ready, then reload once online so SW caches JS/CSS assets
    await page.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        await navigator.serviceWorker.ready;
      }
    });
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Go offline
    await context.setOffline(true);
    await page.reload();

    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    await expect(page.getByText('Offline', { exact: true })).toBeVisible();

    // Create an invoice while offline
    await page.goto('/#/invoices');
    await page.getByRole('button', { name: '+ New Invoice' }).click();
    await page.getByLabel('Description *').fill('Emergency call-out (offline)');
    const unitPrice = page.getByLabel('Unit price ($)');
    await unitPrice.fill('150.00');
    await unitPrice.blur();
    await page.getByRole('button', { name: 'Create Invoice' }).click();

    await expect(page.getByRole('cell', { name: 'INV-0004' })).toBeVisible();

    // Go back online and verify data remains intact
    await context.setOffline(false);
    await page.reload();
    await expect(page.getByRole('cell', { name: 'INV-0004' })).toBeVisible();
  });
});
