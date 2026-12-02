// Temporary agencies and units for the shipping/payment tests, written
// straight to the local test database with the mysql command-line client.
// Nothing here runs unless ZC_DB_USER is set (ZC_DB_PASSWORD, ZC_DB_NAME
// and ZC_DB_HOST are also read; no credentials live in the repo).
//
// What it changes, and puts back:
//  - adds four agencies and their units, all with agency_identifier
//    starting "PWFIX"; they are deleted again afterwards.
//  - points the test customer's agency affiliation at one of them for the
//    run, then restores the original row. The original is saved to a file
//    in the OS temp folder first, so if a run is killed the next run (or
//    `node -e "require('./tests/db-fixture').restore()"`) puts it back.
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { CUSTOMER } = require('./helpers');

const SAVED = path.join(os.tmpdir(), 'iems-pw-fixture-affiliation.json');

const enabled = () => !!process.env.ZC_DB_USER;

function sql(query) {
  const args = ['-h', process.env.ZC_DB_HOST || 'localhost',
    '-u', process.env.ZC_DB_USER, '-N', '-B',
    process.env.ZC_DB_NAME || 'iems_testdb'];
  const r = spawnSync('mysql', args, {
    input: query, encoding: 'utf8',
    env: { ...process.env, MYSQL_PWD: process.env.ZC_DB_PASSWORD || '' },
  });
  if (r.status !== 0) {
    throw new Error(`mysql failed: ${r.stderr || r.error}`);
  }
  return r.stdout.trim();
}

const customerId = () => sql(
  'SELECT customers_id FROM customers WHERE customers_email_address='
  + `'${CUSTOMER.email.replace(/'/g, "''")}'`);

// One agency per row. Marion and IEMS agencies sit in Marion County (49),
// the out-of-county agency in the first other active county.
const AGENCIES = [
  { id: 'PWFIXM', name: 'Playwright Marion', category: 'marion',
    delivery: 1, payment: 'invoice', county: 'marion' },
  { id: 'PWFIXI', name: 'Playwright IEMS', category: 'iems',
    delivery: 1, payment: 'iems_unit', county: 'marion' },
  { id: 'PWFIXN', name: 'Playwright No Delivery', category: 'marion',
    delivery: 0, payment: 'invoice', county: 'marion' },
  { id: 'PWFIXO', name: 'Playwright Out Of County', category: 'out_of_county',
    delivery: 1, payment: 'invoice', county: 'other' },
];

// Units. Out-of-county miles drive the price: 35.00 + miles x 0.55.
const UNITS = [
  { agency: 'PWFIXM', id: 'PWM1', name: 'Marion Unit', miles: null },
  { agency: 'PWFIXI', id: 'PWI1', name: 'IEMS Unit', miles: null },
  { agency: 'PWFIXN', id: 'PWN1', name: 'No Delivery Unit', miles: null },
  { agency: 'PWFIXO', id: 'PWO1', name: 'Ten Mile Unit', miles: '10.00' },
  { agency: 'PWFIXO', id: 'PWO2', name: 'Odd Mile Unit', miles: '12.34' },
  { agency: 'PWFIXO', id: 'PWO3', name: 'No Miles Unit', miles: null },
];

const MARION = "(SELECT county_ID FROM iems_counties "
  + "WHERE county_number IN ('49','049') AND status=1 LIMIT 1)";
const OTHER = "(SELECT county_ID FROM iems_counties "
  + "WHERE county_number NOT IN ('49','049') AND status=1 "
  + 'ORDER BY county_ID LIMIT 1)';

function removeFixtures() {
  sql("DELETE u FROM iems_units u JOIN iems_agencies a "
    + 'ON a.agency_ID=u.agency_ID '
    + "WHERE a.agency_identifier LIKE 'PWFIX%';"
    + "DELETE FROM iems_agencies WHERE agency_identifier LIKE 'PWFIX%';");
}

function restore() {
  if (!enabled() || !fs.existsSync(SAVED)) return;
  const { county, agency } = JSON.parse(fs.readFileSync(SAVED, 'utf8'));
  sql(`UPDATE iems_customer_affiliations SET county_ID=${Number(county)}, `
    + `agency_ID=${Number(agency)} WHERE customer_id=${Number(customerId())};`);
  removeFixtures();
  fs.unlinkSync(SAVED);
}

function setup() {
  restore(); // a killed earlier run
  removeFixtures();
  const cid = Number(customerId());
  const [county, agency] = sql('SELECT county_ID, agency_ID FROM '
    + `iems_customer_affiliations WHERE customer_id=${cid}`).split('\t');
  if (!county) throw new Error('test customer has no agency affiliation');
  fs.writeFileSync(SAVED, JSON.stringify({ county, agency }));

  for (const a of AGENCIES) {
    sql('INSERT INTO iems_agencies (county_ID, agency_identifier, '
      + 'agency_name, delivery_enabled, payment_mode, status, '
      + `shipping_category) VALUES (${a.county === 'marion' ? MARION : OTHER}, `
      + `'${a.id}', '${a.name}', ${a.delivery}, '${a.payment}', 1, `
      + `'${a.category}');`);
  }
  for (const u of UNITS) {
    sql('INSERT INTO iems_units (county_ID, agency_ID, unit_identifier, '
      + 'unit_name, delivery_street_address, delivery_city, '
      + 'delivery_postcode, status, one_way_miles) '
      + 'SELECT county_ID, agency_ID, '
      + `'${u.id}', '${u.name}', '1 Test Street', 'Indianapolis', '46204', 1, `
      + `${u.miles === null ? 'NULL' : u.miles} FROM iems_agencies `
      + `WHERE agency_identifier='${u.agency}';`);
  }
}

// Points the test customer at one fixture agency (by agency_identifier).
function affiliateWith(agencyIdentifier) {
  const cid = Number(customerId());
  sql('UPDATE iems_customer_affiliations f JOIN iems_agencies a '
    + `ON a.agency_identifier='${agencyIdentifier}' `
    + 'SET f.county_ID=a.county_ID, f.agency_ID=a.agency_ID '
    + `WHERE f.customer_id=${cid};`);
}

module.exports = { enabled, setup, restore, affiliateWith, UNITS };
