// 8. Shipping Export. The Shipping Export page (IEMS- order prefix) is part
//    of the IEMS Legacy Bridge, which is on the live store branches only.
//    v222-iems-dev does not have it, so this test checks it is NOT here:
//    no menu link and no page. If it is ever merged into this branch the
//    test fails, and it must be replaced by a real test of the page.
const { test, expect, go, loginAsAdmin } = require('./helpers');

test('8 Shipping Export is not on v222-iems-dev', async ({ page }) => {
  await loginAsAdmin(page);
  await go(page, 'orders'); // any page with the full admin menu
  await expect(page.locator('nav.navbar a[href*="cmd=shipping_export"]'),
    'Shipping Export menu link').toHaveCount(0);
  await expect(page.locator('nav.navbar'), 'Shipping Export menu entry')
    .not.toContainText(/Shipping Export/i);

  const res = await page.goto('index.php?cmd=shipping_export');
  expect(res, 'response').not.toBeNull();
  await expect(page.locator('body'),
    'no Shipping Export page content').not.toContainText(/Shipping Export/i);
});
