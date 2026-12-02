// 12. Create account (IEMS county and agency). Nothing is saved: every
//     test stops before a customer is created.
//     Pins what is true today: any active agency in the chosen county can
//     be picked at sign-up. Whether that should be restricted is a
//     decision for Jeremiah, not something this test enforces.
const { test, expect, go, submitForm, mainPageOf } = require('./helpers');

const COUNTY = '#iems-county-id';
const AGENCY = '#iems-agency-id';

async function openForm(page) {
  // The first request of a new session only starts the session, so its
  // token would be refused on submit. Visit the store first.
  await go(page, 'index');
  await go(page, 'create_account');
  expect(mainPageOf(page), 'create account page opens').toBe('create_account');
  return page.locator('form[name=createAccountForm]');
}

async function labels(select) {
  return select.locator('option').evaluateAll(
    (os) => os.map((o) => ({ value: o.value, text: o.textContent.trim() })));
}

test('12a county and agency selects exist with a blank first option',
  async ({ page }) => {
    await openForm(page);
    for (const sel of [COUNTY, AGENCY]) {
      await expect(page.locator(sel), `${sel} shows`).toBeVisible();
      const opts = await labels(page.locator(sel));
      expect(opts[0].value, `${sel} first option is blank`).toBe('');
    }
    const counties = await labels(page.locator(COUNTY));
    expect(counties.length, 'counties are listed').toBeGreaterThan(1);
  });

test('12b the agency list follows the chosen county', async ({ page }) => {
  await openForm(page);
  const counties = (await labels(page.locator(COUNTY)))
    .filter((c) => c.value !== '');
  const seen = [];
  for (const c of counties) {
    await page.selectOption(COUNTY, c.value);
    const agencies = (await labels(page.locator(AGENCY)))
      .filter((a) => a.value !== '').map((a) => a.value);
    seen.push(agencies);
    if (seen.filter((a) => a.length).length >= 2) break;
  }
  const nonEmpty = seen.filter((a) => a.length);
  expect(nonEmpty.length, 'at least two counties have agencies')
    .toBeGreaterThanOrEqual(2);
  expect(nonEmpty[0].some((id) => nonEmpty[1].includes(id)),
    'two counties do not share agencies').toBe(false);
});

test('12c submitting with no county or agency is refused',
  async ({ page }) => {
    const form = await openForm(page);
    // Skip the browser's own required-field check to reach the server.
    await form.evaluate((f) => { f.noValidate = true; f.onsubmit = null; });
    await page.fill('input[name=firstname]', 'Playwright');
    await page.fill('input[name=lastname]', 'Nobody');
    await page.fill('input[name=email_address]',
      `pw-nobody-${Date.now()}@example.invalid`);
    await submitForm(page, form);
    expect(mainPageOf(page), 'still on create account').toBe('create_account');
    await expect(page.locator('body')).toContainText(
      'Please select your county.');
  });

test('12d an agency from another county is refused', async ({ page }) => {
  const form = await openForm(page);
  const counties = (await labels(page.locator(COUNTY)))
    .filter((c) => c.value !== '');
  let countyA = null;
  let agencyB = null;
  const byCounty = [];
  for (const c of counties) {
    await page.selectOption(COUNTY, c.value);
    const ids = (await labels(page.locator(AGENCY)))
      .filter((a) => a.value !== '');
    if (ids.length) byCounty.push({ county: c.value, agency: ids[0].value });
    if (byCounty.length === 2) break;
  }
  expect(byCounty.length, 'two counties with agencies').toBe(2);
  countyA = byCounty[0].county;
  agencyB = byCounty[1].agency;

  await form.evaluate((f) => { f.noValidate = true; f.onsubmit = null; });
  await page.selectOption(COUNTY, countyA);
  // Force the other county's agency in, as a tampered request would.
  await page.evaluate(([sel, v]) => {
    const s = document.querySelector(sel);
    const o = document.createElement('option');
    o.value = v; o.textContent = 'tampered';
    s.appendChild(o);
    s.value = v;
  }, [AGENCY, agencyB]);
  await page.fill('input[name=firstname]', 'Playwright');
  await page.fill('input[name=lastname]', 'Nobody');
  await page.fill('input[name=email_address]',
    `pw-nobody-${Date.now()}@example.invalid`);
  await submitForm(page, form);
  expect(mainPageOf(page), 'still on create account').toBe('create_account');
  await expect(page.locator('body')).toContainText(
    'The selected agency is invalid, inactive, or does not belong to the '
    + 'selected county.');
});
