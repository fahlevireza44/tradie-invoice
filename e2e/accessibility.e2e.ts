import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const ROUTES = [
  { name: 'Dashboard', path: '/' },
  { name: 'Invoices', path: '/#/invoices' },
  { name: 'Quotes', path: '/#/quotes' },
  { name: 'Clients', path: '/#/clients' },
  { name: 'Business Profile', path: '/#/business-profile' },
  { name: 'Settings', path: '/#/settings' },
];

test.describe('WCAG 2.1 AA accessibility checks', () => {
  for (const route of ROUTES) {
    test(`${route.name} (${route.path}) has no WCAG 2.1 AA violations`, async ({ page }) => {
      await page.goto(route.path);
      await page.waitForLoadState('networkidle');

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze();

      expect(results.violations).toEqual([]);
    });
  }

  test('New Invoice form has no WCAG 2.1 AA violations', async ({ page }) => {
    await page.goto('/#/invoices');
    await page.getByRole('button', { name: '+ New Invoice' }).click();

    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();

    expect(results.violations).toEqual([]);
  });
});
