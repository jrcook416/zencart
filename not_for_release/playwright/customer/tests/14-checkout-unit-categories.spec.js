// 14. Shipping and payment options per unit category (IEMS County Agency).
// Test 8 and 9 use whatever units the test customer already has. These
// need one unit of each kind, so they add temporary PWFIX* agencies and
// units to the local test database and point the test customer at them
// (see db-fixture.js; everything is put back afterwards).
// Skipped unless ZC_DB_USER is set.
const { test, expect } = require('./helpers');
const co = require('./checkout-agency');
const fx = require('./db-fixture');

test.skip((process.env.ZC_CHECKOUT_VARIANT || 'agency') !== 'agency',
  'checkout variant is not "agency"');
test.skip(!fx.enabled(),
  'ZC_DB_USER not set: needs database access to add temporary units');

// Each test logs in and walks to checkout, about 75s on the local store.
test.describe.configure({ mode: 'serial', timeout: 180 * 1000 });
test.beforeAll(() => fx.setup());
test.afterAll(() => fx.restore());

const DELIVERY = /^iemsdelivery_/;
const titles = (opts) => opts.map((o) => o.title);

async function optionsFor(page, agency, unitText) {
  fx.affiliateWith(agency);
  await co.startCheckout(page);
  const unit = await co.chooseUnit(page, unitText);
  const opts = await co.shippingOptions(page);
  await test.info().attach(`options-${unitText}.json`,
    { body: JSON.stringify({ unit: unit.text, opts }, null, 2) });
  return opts.filter((o) => /^iems(pickup|delivery)_/.test(o.value));
}

function expectOnly(opts, expected) {
  expect(titles(opts), 'IEMS shipping titles offered').toEqual(
    expect.arrayContaining(expected.map((e) => expect.stringContaining(e))));
  expect(opts.length, `IEMS options: ${titles(opts)}`)
    .toBe(expected.length);
}

test('14a Marion unit: free Marion delivery, no out-of-county',
  async ({ page }) => {
    const opts = await optionsFor(page, 'PWFIXM', 'PWM1');
    expectOnly(opts, [co.SHIP.pickup, co.SHIP.marion]);
    for (const o of opts) expect(o.price, o.title).toBe(0);
  });

test('14b IEMS unit: free IEMS delivery', async ({ page }) => {
  const opts = await optionsFor(page, 'PWFIXI', 'PWI1');
  expectOnly(opts, [co.SHIP.pickup, co.SHIP.iems]);
  for (const o of opts) expect(o.price, o.title).toBe(0);
});

test('14c agency with delivery off: pickup only', async ({ page }) => {
  const opts = await optionsFor(page, 'PWFIXN', 'PWN1');
  expectOnly(opts, [co.SHIP.pickup]);
  expect(opts.some((o) => DELIVERY.test(o.value)), 'no delivery').toBe(false);
});

// 35.00 + 10.00 x 0.55 = 40.50; 35.00 + 12.34 x 0.55 = 41.787 -> 41.79
for (const [unit, price] of [['PWO1', 40.5], ['PWO2', 41.79]]) {
  test(`14d out-of-county ${unit}: flat rate + miles x per-mile rate`,
    async ({ page }) => {
      const opts = await optionsFor(page, 'PWFIXO', unit);
      expectOnly(opts, [co.SHIP.pickup, co.SHIP.outOfCounty]);
      const d = opts.find((o) => DELIVERY.test(o.value));
      expect(d.price, `${unit} out-of-county price`).toBe(price);
      expect(opts.find((o) => !DELIVERY.test(o.value)).price,
        `${unit} pickup is free`).toBe(0);
    });
}

test('14e out-of-county unit with no miles: pickup only', async ({ page }) => {
  const opts = await optionsFor(page, 'PWFIXO', 'PWO3');
  expectOnly(opts, [co.SHIP.pickup]);
});

// Stops at the confirm page; no order is placed.
test('14f invoice agency is offered only the invoice payment',
  async ({ page }) => {
    fx.affiliateWith('PWFIXM');
    const { offered } = await co.goToConfirm(page, 'PWM1');
    expect(offered).toEqual(['iemsinvoice']);
  });

test('14g iems_unit agency is offered only the unit payment',
  async ({ page }) => {
    fx.affiliateWith('PWFIXI');
    const { offered } = await co.goToConfirm(page, 'PWI1');
    expect(offered).toEqual(['iemsunit']);
  });
