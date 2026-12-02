// Cleanup for the admin tests that add agencies and units. The admin pages
// can only deactivate, not delete, so the temporary rows (agency_identifier
// starting "PWADM") are removed straight from the local test database with
// the mysql command-line client. Nothing here runs unless ZC_DB_USER is set
// (ZC_DB_PASSWORD, ZC_DB_NAME and ZC_DB_HOST are also read; no credentials
// live in the repo).
const { spawnSync } = require('child_process');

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

function removeTestRows() {
  sql('DELETE u FROM iems_units u JOIN iems_agencies a '
    + 'ON a.agency_ID=u.agency_ID '
    + "WHERE a.agency_identifier LIKE 'PWADM%';"
    + "DELETE FROM iems_agencies WHERE agency_identifier LIKE 'PWADM%';");
}

// Rows left behind (0 = clean).
function leftovers() {
  return Number(sql("SELECT COUNT(*) FROM iems_agencies "
    + "WHERE agency_identifier LIKE 'PWADM%'"));
}

module.exports = { enabled, sql, removeTestRows, leftovers };
