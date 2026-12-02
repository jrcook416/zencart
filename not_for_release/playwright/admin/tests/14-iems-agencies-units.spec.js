// 14. IEMS Agencies and IEMS Units: create, edit, check the validation,
//     deactivate and reactivate. Writes to the local test database, so it
//     only runs when ZC_DB_USER is set (see db.js): the temporary rows
//     (agency identifier PWADM1) are deleted again before and after.
const { test, expect, go, loginAsAdmin, submitForm } = require('./helpers');
const db = require('./db');

test.describe.configure({ mode: 'serial' });
test.skip(!db.enabled(), 'set ZC_DB_USER to run: this test adds rows to '
  + 'the test database and removes them afterwards');

const AGENCY = { identifier: 'PWADM1', name: 'Playwright Admin Agency' };
const UNIT = { identifier: 'PWU1', name: 'Playwright Admin Unit' };
let agencyId = null;
let unitId = null;

// Picks the <option> whose text matches, in a <select>.
async function pick(select, re) {
  const value = await select.evaluate((el, src) => {
    const rx = new RegExp(src);
    const o = [...el.options].find((x) => rx.test(x.text));
    return o ? o.value : null;
  }, re.source);
  expect(value, `option matching ${re} in ${await select.getAttribute('id')}`)
    .not.toBeNull();
  await select.selectOption(value);
}

// Admin messages (success and error) sit at the top of the page.
const body = (page) => page.locator('body');

// The status buttons ask "are you sure?" with confirm(). The shared test
// fails on any pop-up, so check the wording is there, then submit the form
// without the pop-up.
async function pressStatusButton(page, row, label) {
  const form = row.locator('form').filter({
    has: page.locator(`button:has-text("${label}")`) });
  expect(await form.getAttribute('onsubmit'), 'confirm prompt on the button')
    .toContain('confirm(');
  await form.evaluate((f) => { f.onsubmit = null; });
  await submitForm(page, form);
}

const agencyRow = (page) => page.locator('table tbody tr',
  { hasText: AGENCY.identifier });
const unitRow = (page) => page.locator('table tbody tr',
  { hasText: UNIT.identifier });

test.beforeAll(() => { db.removeTestRows(); });
test.afterAll(() => {
  db.removeTestRows();
  expect(db.leftovers(), 'PWADM rows left in the database').toBe(0);
});

test('14a create an agency', async ({ page }) => {
  await loginAsAdmin(page);
  await go(page, 'iems_agencies', 'action=new');
  const form = page.locator('form[name=iems_agency]');
  await pick(form.locator('#county_id'), /\b0*49\b/);
  await form.locator('#agency_identifier').fill(AGENCY.identifier);
  await form.locator('#agency_name').fill(AGENCY.name);
  await form.locator('#delivery_enabled').check();
  await form.locator('#shipping_category').selectOption('marion');
  await form.locator('#payment_mode').selectOption('invoice');
  await submitForm(page, form);

  const m = (await body(page).innerText()).match(/Agency #(\d+) was created/);
  expect(m, 'created message').not.toBeNull();
  agencyId = m[1];

  await go(page, 'iems_agencies', `search=${AGENCY.identifier}&status=all`);
  const row = agencyRow(page);
  await expect(row, 'new agency listed').toHaveCount(1);
  await expect(row).toContainText(AGENCY.name);
  await expect(row).toContainText('Enabled');
  await expect(row).toContainText('Invoice Billing to Agency');
  await expect(row).toContainText('Marion');
  await expect(row).toContainText('Active');
});

test('14b an agency identifier can not be used twice in a county',
  async ({ page }) => {
    await loginAsAdmin(page);
    await go(page, 'iems_agencies', 'action=new');
    const form = page.locator('form[name=iems_agency]');
    await pick(form.locator('#county_id'), /\b0*49\b/);
    await form.locator('#agency_identifier').fill(AGENCY.identifier);
    await form.locator('#agency_name').fill('Playwright Duplicate');
    await form.locator('#shipping_category').selectOption('marion');
    await submitForm(page, form);
    await expect(body(page)).toContainText(
      'That agency identifier is already used in the selected county.');
    await go(page, 'iems_agencies', `search=${AGENCY.identifier}&status=all`);
    await expect(agencyRow(page), 'still one agency').toHaveCount(1);
  });

test('14c edit the agency', async ({ page }) => {
  expect(agencyId, '14a must create the agency first').not.toBeNull();
  await loginAsAdmin(page);
  await go(page, 'iems_agencies', `action=edit&agency_id=${agencyId}`);
  const form = page.locator('form[name=iems_agency]');
  await expect(form.locator('#agency_identifier')).toHaveValue(AGENCY.identifier);
  await form.locator('#agency_name').fill(`${AGENCY.name} Edited`);
  await form.locator('#delivery_enabled').uncheck();
  await form.locator('#payment_mode').selectOption('iems_unit');
  await form.locator('#shipping_category').selectOption('iems');
  await submitForm(page, form);
  await expect(body(page)).toContainText(`Agency #${agencyId} was updated.`);

  await go(page, 'iems_agencies', `search=${AGENCY.identifier}&status=all`);
  const row = agencyRow(page);
  await expect(row).toContainText(`${AGENCY.name} Edited`);
  await expect(row).toContainText('Disabled');
  await expect(row).toContainText('Indianapolis EMS Unit');
  await expect(row).toContainText('IEMS');
});

test('14d create and edit a unit', async ({ page }) => {
  expect(agencyId, '14a must create the agency first').not.toBeNull();
  await loginAsAdmin(page);
  await go(page, 'iems_units', 'action=new');
  const form = page.locator('form[name=iems_unit]');
  await pick(form.locator('#agency_id'), new RegExp(AGENCY.identifier));
  await form.locator('#unit_identifier').fill(UNIT.identifier);
  await form.locator('#unit_name').fill(UNIT.name);
  await form.locator('#delivery_street_address').fill('1 Test Street');
  await form.locator('#delivery_city').fill('Indianapolis');
  await form.locator('#delivery_postcode').fill('46204');
  await form.locator('#one_way_miles').fill('12.34');
  await submitForm(page, form);
  const m = (await body(page).innerText()).match(/Unit #(\d+) was created/);
  expect(m, 'created message').not.toBeNull();
  unitId = m[1];

  await go(page, 'iems_units', `search=${UNIT.identifier}&status=all`);
  let row = unitRow(page);
  await expect(row, 'new unit listed').toHaveCount(1);
  await expect(row).toContainText(UNIT.name);
  await expect(row).toContainText('12.34');

  await go(page, 'iems_units', `action=edit&unit_id=${unitId}`);
  const edit = page.locator('form[name=iems_unit]');
  await expect(edit.locator('#one_way_miles')).toHaveValue('12.34');
  await edit.locator('#one_way_miles').fill('');
  await submitForm(page, edit);
  await expect(body(page)).toContainText(`Unit #${unitId} was updated.`);
  await go(page, 'iems_units', `search=${UNIT.identifier}&status=all`);
  row = unitRow(page);
  await expect(row, 'blank miles means not set').toContainText('Not set');
});

test('14e deactivate and reactivate the unit and the agency',
  async ({ page }) => {
    expect(agencyId && unitId, 'earlier tests must create the rows')
      .toBeTruthy();
    await loginAsAdmin(page);
    for (const [cmd, rowOf, what, id, term] of [
      ['iems_units', unitRow, 'Unit', unitId, UNIT.identifier],
      ['iems_agencies', agencyRow, 'Agency', agencyId, AGENCY.identifier],
    ]) {
      const search = `search=${term}&status=all`;
      await go(page, cmd, search);
      await pressStatusButton(page, rowOf(page), 'Deactivate');
      await expect(body(page)).toContainText(`${what} #${id} was deactivated.`);
      await go(page, cmd, search);
      await expect(rowOf(page)).toContainText('Inactive');
      await pressStatusButton(page, rowOf(page), 'Reactivate');
      await expect(body(page)).toContainText(`${what} #${id} was reactivated.`);
      await go(page, cmd, search);
      await expect(rowOf(page)).toContainText('Active');
      await expect(rowOf(page)).not.toContainText('Inactive');
    }
  });
