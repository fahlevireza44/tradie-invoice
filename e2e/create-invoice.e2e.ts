import { expect, test } from '@playwright/test';

test.describe('Create client, invoice, and convert quote', () => {
  test('creates a client, creates an invoice with GST, and persists across reload', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Dashboard' })).toBeVisible();

    // 1. Add a new client
    await page.getByRole('link', { name: 'Clients' }).click();
    await page.getByRole('button', { name: '+ Add Client' }).click();
    await page.getByLabel('Client name *').fill('Bayside Electrical Pty Ltd');
    await page.getByLabel('Email (optional)').fill('accounts@bayside.example.com.au');
    await page.getByRole('button', { name: 'Add Client' }).click();

    await expect(page.getByText('Bayside Electrical Pty Ltd')).toBeVisible();

    // 2. Create an invoice for that client
    await page.getByRole('link', { name: 'Invoices' }).click();
    await page.getByRole('button', { name: '+ New Invoice' }).click();

    await page.getByLabel('Client *').selectOption({ label: 'Bayside Electrical Pty Ltd' });
    await page.getByLabel('Description *').fill('Switchboard upgrade');
    const unitPrice = page.getByLabel('Unit price ($)');
    await unitPrice.fill('200.00');
    await unitPrice.blur();

    // Verify live GST total ($200 + $20 GST = $220.00)
    await expect(page.getByText('$220.00').first()).toBeVisible();

    await page.getByRole('button', { name: 'Create Invoice' }).click();
    await expect(page.getByRole('cell', { name: 'INV-0004' })).toBeVisible();

    // 3. Reload and verify persistence in IndexedDB
    await page.reload();
    await expect(page.getByRole('cell', { name: 'INV-0004' })).toBeVisible();
  });

  test('converts a quote into an invoice', async ({ page }) => {
    await page.goto('/#/quotes');
    await expect(page.getByRole('heading', { name: 'Quotes' })).toBeVisible();

    const convertBtn = page.getByRole('button', { name: 'Convert to Invoice' }).first();
    await expect(convertBtn).toBeVisible();
    await convertBtn.click();

    await expect(page.getByRole('status')).toContainText('Converted');
    await page.getByRole('link', { name: 'Invoices' }).click();
    await expect(page.getByRole('cell', { name: 'INV-0004' })).toBeVisible();
  });
});
