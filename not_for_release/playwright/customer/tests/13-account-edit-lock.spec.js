// 13. Account edit lock (IEMS_ACCOUNT_EDIT_LOCK_ENABLED, on by default).
//     With the lock on, only the telephone number can be changed and the
//     county and agency cannot. Skipped when the lock is switched off.
//     The tamper test saves the form once: locked fields are put back from
//     the database, so the customer's data ends up unchanged.
const { test, expect, CUSTOMER, go, loginAsCustomer, submitForm, mainPageOf }
  = require('./helpers');

async function openEdit(page) {
  await loginAsCustomer(page);
  await go(page, 'account_edit');
  expect(mainPageOf(page), 'account edit opens').toBe('account_edit');
  const unlocked = await page.locator('#iems-county-id-edit').count();
  test.skip(unlocked > 0, 'account edit lock is off for this store');
}

const values = (page) => page.evaluate(() => {
  const v = (n) => {
    const e = document.querySelector(`input[name=${n}]`);
    return e ? e.value : null;
  };
  return {
    firstname: v('firstname'), lastname: v('lastname'),
    email: v('email_address'), county: v('iems_county_id'),
    agency: v('iems_agency_id'),
  };
});

test('13a locked fields are read-only and the telephone is editable',
  async ({ page }) => {
    await openEdit(page);
    for (const id of ['#firstname', '#lastname', '#email-address']) {
      await expect(page.locator(id), `${id} is read-only`)
        .toHaveAttribute('readonly', '');
    }
    await expect(page.locator('#telephone')).not.toHaveAttribute('readonly');
    await expect(page.locator('input[type=hidden][name=iems_county_id]'))
      .toHaveCount(1);
    await expect(page.locator('input[type=hidden][name=iems_agency_id]'))
      .toHaveCount(1);
    await expect(page.locator('select[name=iems_county_id]')).toHaveCount(0);
  });

test('13b tampered name, email, county and agency are ignored',
  async ({ page }) => {
    await openEdit(page);
    const before = await values(page);
    expect(before.email).toBe(CUSTOMER.email);
    const form = page.locator('form[name=account_edit]');
    await page.evaluate(() => {
      const set = (n, v) => {
        const e = document.querySelector(`input[name=${n}]`);
        e.removeAttribute('readonly');
        e.value = v;
      };
      set('firstname', 'Tampered');
      set('lastname', 'Tampered');
      set('email_address', 'tampered@example.invalid');
      set('iems_county_id', '999999');
      set('iems_agency_id', '999999');
    });
    await submitForm(page, form);
    await go(page, 'account_edit');
    expect(await values(page), 'locked values come back from the database')
      .toEqual(before);
  });
