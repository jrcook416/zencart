# TODO

Updated: 2026-12-01. Owner of this file: Jeremiah. Work items for assistants (Claude, GitHub Copilot) are under "Work queue". Every item below comes from a GitHub issue, a day-summary issue, a merged PR, the 2026-12-01 test review, or an earlier version of this file; none are newly invented. Rules for doing the work: `README.md` "Start here" and `DECISIONS.md`.

Scope: only issues against `v222-iems-dev` in this fork matter now. Upstream `zencart/zencart` bugs come after the fork work is done (see "After the fork work").

## Jeremiah (owner)
- [ ] Close #36 (agency dropdown is on the create-account template on `v222-iems-dev`).
- [ ] #35: the county and agency dropdowns have a blank first option, but its text is the stock `PULL_DOWN_DEFAULT` ("Please Choose Your Country"). Choose the wording, or close as is.
- [ ] Decide whether the IEMS Legacy Bridge work on the live store branches comes to `v222-iems-dev` (Shipping Export with Inflow defaults, Edit Orders unit dropdown and "add any product", no automatic Edit Orders status comment, checkout gate via `checkout_shipping_address`; day summaries #66, #67).
- [ ] Store merge (on hold): recommendation is to copy the customer tables from each store rather than make customers re-register; duplicate emails across stores need a ruling first.
- [ ] Approve which test-gap items (below) to build.

## Work queue (assistants)
Each item is one branch and one PR into `v222-iems-dev`. Ask Jeremiah before starting anything not marked ready.

### Ready (issue exists)
- [ ] #38 `employee_number`: add the field and require it for IEMS customers (conditional on agency). Not built. Ask Jeremiah for the exact rule (which agencies, format, where it shows) before coding.
- [ ] #21 ActiveSearch (live search suggestions) in the search boxes of the `iems` template. Not built.

### Planned (needs a plan approved first)
- [ ] Per-agency product rules and stock min/max (`DECISIONS.md` F5): customer group from county + agency; per group, which products are allowed and their minimum and maximum. These per-agency settings are the reason five store databases exist today, so this is the main blocker to one multi-agency store.
- [ ] Per-agency templates (look per agency on the shared `iems` template base).
- [ ] Chief's CSV report: administrative export for the Chief to analyze theoretical usage in Excel (reporting roadmap in the 2026-07-16 handoff, commit efe18e542). Spec not written yet.
- [ ] Add-ons used on 1.5.6 and missing from 2.2: Add Customers, Order Comment Boilerplate, Sales Report, Image Handler. Find 2.2-compatible versions; install as plugins, no core edits.
- [ ] Legacy migration/backfill and anomaly reporting (handoff "Branch 5"); ties to the store merge.
- [ ] Final operator runbook.

### Test gaps (2026-12-01 review; need Jeremiah's OK)
CI never installs the IEMS plugin, so green CI does not test IEMS. Proposed, in order:
1. [x] Run the 7 plugin harnesses as a CI step: done, workflow `iems_plugin_harness_suite.yml` (PR #77), green on PHP 8.2-8.5. Harnesses fail on CRLF checkouts (Windows `core.autocrlf=true`); run them in WSL/Linux (README "What CI does"). It is not one of the three store-deploy workflows, so it does not gate auto-deploy.
2. [x] Playwright: create account and the account-edit lock: done, customer tests 12 and 13 (6 tests, green locally; they write nothing except re-saving the test customer's own values in 13b). Not covered: a successful registration (it would create a customer in the test database). Finding for Jeremiah: any ACTIVE agency in the chosen county can be self-picked at sign-up; test 12 pins that and does not enforce a rule. Whether to restrict it is a decision (top risk in the security review).
3. [ ] Playwright: tighten customer tests 8 and 9. Partly done: customer test 14 (8 tests, needs `ZC_DB_USER`) adds temporary `PWFIX*` units and checks per-unit shipping options (a Marion unit gets no Out-of-County option), the exact out-of-county amount (35.00 + miles x 0.55), delivery off and missing miles giving pickup only, and each payment module. It writes to the local test database (adds `PWFIX*` rows, repoints the test customer's affiliation, then restores both). Still open: the chosen unit on the placed order (`delivery_suburb`, packing slip, invoice), which needs `ZC_PLACE_ORDER=1`.
4. [x] Playwright admin: done. Admin test 14 (5 tests, needs `ZC_DB_USER`) creates, edits, validates, deactivates and reactivates an agency and a unit (temporary `PWADM*` rows, deleted afterwards); test 11 checks the three plugins are in the Installed (Enabled) table; the admin log check now fails when the logs folder is missing; test 8 now checks Shipping Export is absent instead of skipping. Admin suite: 19 passed locally. Not covered: moving an agency to another county (cascade to units and affiliations) and the customer tests' log check, which still skips quietly when the logs folder is missing.
5. [ ] Later: a CI job that installs the plugin on the demo database and runs Playwright there.
6. [ ] A real-database plugin install/upgrade test (the installer harness uses a fake database).

Smaller notes from the review: customer test 11 (place order) only runs with `ZC_PLACE_ORDER=1`; customer test 6 would pass with a $0.00 product.

## After the fork work
- [ ] Upstream zencart/zencart #8073 (account-creation exploit).
- [ ] Upstream zencart/zencart #8047 (suburb warning).

## Done since 2026-11-07
- [x] Password-reset link works on login-to-browse stores (PR #62; #63 on stable).
- [x] Header logo `logo.png` (PR #68 on dev; #69, #70 on `v222-iems`).
- [x] `make-testdb.sh`, scrubbed store database copy for local tests (PR #71).
- [x] Checkout payment Continue JavaScript error fixed in the `iems` template (PR #73).
- [x] Playwright customer and admin tests (PR #72).
- [x] DECISIONS Q5 resolved, Q6 removed (PR #75).
- [x] Plugin harnesses run in CI on PHP 8.2-8.5 (PR #77).
- [x] Playwright create-account and account-edit lock tests, customer tests 12 and 13 (PR #79).
- [x] Playwright customer test 14: per-unit shipping options, exact out-of-county price and payment module per agency, using temporary `PWFIX*` fixtures (PR #81). Part of test gap #3; the placed-order unit check is still open.
- [x] Playwright admin (test gap #4): admin test 14 (IEMS Agencies and Units add/edit/validate/deactivate/reactivate, temporary `PWADM*` rows), test 11 checks plugins installed and enabled, admin log check fails on a missing logs folder, test 8 checks Shipping Export is absent (PR #83).
- [x] Pre-2026 README history confirmed; stale "1.5.6 remains in production" sentence already replaced (DECISIONS Q9).

## Not building
Not stated in repo files. Ask Jeremiah before adding anything here.
