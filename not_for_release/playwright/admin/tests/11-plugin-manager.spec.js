// 11. Plugin manager: the plugins are installed AND enabled, not just
//     named on the page. View only.
const { test, expect, go, loginAsAdmin } = require('./helpers');

const PLUGINS = [
  { name: 'Edit Orders', key: 'EditOrders' },
  { name: 'IEMS County Agency', key: 'IemsCountyAgency' },
  { name: "Products' Options' Stock Manager", key: 'POSM' },
];

test('11 plugin manager shows the plugins installed and enabled (view only)', async ({ page }) => {
  await loginAsAdmin(page);
  await go(page, 'plugin_manager');
  // The first table is "Installed (Enabled)"; "Not Installed" is a
  // separate table, so a row here means installed.
  const installed = page.locator('table').filter({
    has: page.locator('th', { hasText: 'Installed (Enabled)' }),
  }).first();
  for (const { name, key } of PLUGINS) {
    const row = installed.locator('tr.dataTableRow', { hasText: key });
    await expect(row, `${name} is in the installed table`).toHaveCount(1);
    await expect(row.locator('td').first(), `${name} name`).toContainText(name);
    await expect(row.locator('td.status-enabled'), `${name} is enabled`)
      .toHaveCount(1);
  }
});
