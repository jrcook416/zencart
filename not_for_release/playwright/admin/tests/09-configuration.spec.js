// 9. Configuration: opens My Store, Shipping/Packaging and Email.
//    View only; nothing is saved.
const { test, expect, go, loginAsAdmin } = require('./helpers');

// Group 12 is "Email" on a new install and "E-Mail Options" on stores
// upgraded from older Zen Cart, so it is matched either way.
const GROUPS = [
  [1, /My Store/],
  [7, /Shipping\/Packaging/],
  [12, /E-?mail/i],
];

test('9 configuration groups open (view only)', async ({ page }) => {
  await loginAsAdmin(page);
  for (const [gID, name] of GROUPS) {
    await go(page, 'configuration', `gID=${gID}`);
    await expect(page.locator('h1').first(), `${name} heading`)
      .toContainText(name);
    // Each setting is one row (div.row-hover) with its edit box.
    expect(await page.locator('.row-hover').count(), `${name} settings`)
      .toBeGreaterThan(1);
  }
});
