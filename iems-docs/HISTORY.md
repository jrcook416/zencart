# HISTORY

Reconstructed from `git log` of `v222-iems-dev` (HEAD 1c1c62364 at first writing; extended to 854f1e6e8 on 2026-12-01), `IEMS-CHANGES.md`, the IEMS README text (`iems-docs/README.md`; formerly in the root README, commits 9e100688d and 80a9c5ca8) and the 2026-07-16 handoff. Dates are commit dates. Items without a hash are from README prose and are **unverified** against git.

## Before this repository's 2.2.2 fork
README prose (written 2026-08-05, commits 9e100688d and 80a9c5ca8) was confirmed correct by Jeremiah on 2026-11-30 (`DECISIONS.md` Q5); git only partly corroborates it:
- 2012 or 2013: IEMS Zen Cart installations commissioned; five custom installations; managed outside version control until 2018 (README only; not in this repo's git).
- 2019: placed under version control with v1.5.6 (README only). The repo's `v1.5.6` tag (5d8ba1378, 2019-01-04) is the upstream Zen Cart release, not an IEMS-authored commit. No IEMS-authored commit from 2019 exists in this history.
- 2022-2023: v1.5.7 and v1.5.8 development (README). One tag, `v157d-EO` (35038957e, "updating after deleting the dist-configure file.", author Jeremiah Cook, dated 2022-04-08), is the only pre-2026 Jeremiah-authored commit found; it is not an ancestor of `v222-iems-dev`. It stands for 1.5.7d with Edit Orders (Jeremiah, 2026-11-30).
- June 2026: 2.2.2 fork development began (README). The first fork-specific commits in git are dated 2026-07-07 (below).
- Production status: as of 2026-11-07 the 2.2.2 revision without the multi-store work is live in production (stated by Jeremiah; see `DECISIONS.md` D9). The README sentence "Version 1.5.6 remains in production today" predates this and is stale.
- All other tags (v1.5.0 to v2.2.2, 43 total) are upstream Zen Cart release tags.

## Timeline (verified from git)
| Date | Commit | Event |
|------|--------|-------|
| 2026-07-07 | 6973f37a8, 3c783aac9 | Feature-test workflows and support files synced with upstream 2.2 |
| 2026-07-07 | 9b454992e | Fix `buy_now` referer host matching for CI port |
| 2026-07-07 | 5e35fd685 | Import IEMS template files from v300 branch |
| 2026-07-07 | d731857df, 395e35ca5, e77e2bece, 8acdbc3ed, 0a709bddc | Import DbIo, Edit Orders, One-Page Checkout, Priority Handling, Postcode Auto Fill plugin sources |
| 2026-07-08 | 975ffeafd | Import ZCA Bootstrap Template v3.8.0 |
| 2026-07-08 | 7f1583a7c, b6f3c5f87, 8ce7f1df9, 35bb4b4b5, 75f9dff0f | Plugin branches merged into `v222-iems-dev` |
| 2026-07-08 | 0b2773b1b, 8da1b2d40, c1da5e252, ddd29d73a, b56db83ea | `is_guest_order` guard, seeder refactor, LowOrderFeeTest isolation |
| 2026-07-09 | f054d1e3e | Local Docker feature-test procedure documented |
| 2026-07-11 | 3e8b8d6ba .. 43edd8df1 | Template inheritance experiments; replaced by standalone IEMS template copy (43edd8df1) |
| 2026-07-16 | b796b3a72 | IEMS handoff document added (now `handoffs/2026-07-16-...`) |
| 2026-07-16 | b1b5b5ac0, 38eb7f98a, 0e16e0f2b, 8f7351638, 88097e60b | County/agency/unit foundation schema; legacy agency and Marion County unit imports; `iems_data.md` |
| 2026-07-17 | 0b6dcca32 | First `IemsCountyAgency` plugin commit ("branch 2 work"); hotfixes 166690b24, 8d8c3deef |
| 2026-08-01 | 5cc68901a, ae02de400, aeba260a8, f7502b153 | Customer affiliation self-edit; admin-configurable account-edit lock (v1.1.0); units import completed |
| 2026-08-01 | 5606328a3 | `IEMS-CHANGES.md` added; upstream/2.2 merged (e2b325505) |
| 2026-08-03 | 3d2c0759d, 0d37beb04, fd5415a1c, 058c0dea4, 5fb363d44 | Agency management v1.2.5, profile authorization v1.3.0, unit management v1.4.0, Edit Orders zen_config fix |
| 2026-08-05 | 9e100688d, 80a9c5ca8 | README project history and EMS reference |
| 2026-09-18 | 89963d285 | v1.5.0 mandatory per-order unit selection |
| 2026-09-18 | 590f90252 | v1.5.5 agency fallback for agencies with zero active units |
| 2026-09-18 | b8e36d881 | v1.6.0 delivery flag; `iemspickup`/`iemsdelivery` shipping modules |
| 2026-09-18 | de1a8e232, 099d832dc, 913c9b045 | v1.7.0 managed unit delivery addresses; checkout-loop fix; shipping prerequisites documented |
| 2026-09-19 | aa2f60f66, fd30d72e6 | v1.8.0 agency payment methods (version directory first added in aa2f60f66; fd30d72e6 carries the same subject, relationship not examined) |
| 2026-09-19 | a631f4717, 4a7af2d34 | v1.9.0 agency shipping model added (a631f4717); merged by 4a7af2d34 |
| 2026-09-19 | 0e7088437 | v1.9.1 checkout presentation ("Ordering Unit") |
| 2026-09-19 | d84cfb3ec, 18c5c3394, 1d570644e | v1.9.2 delivery identity/address |
| 2026-09-19 | 2341ccab9, 62bb25742, e26092de1 | v1.9.4 admin order address display added, reverted, compatibility releases restored (v1.9.4/v1.9.5) |
| 2026-09-19 | c42e564d7, 979db3ecd, 20f662fcb | Direct `admin/orders.php` delivery-suburb edits (later replaced by v1.9.6) |
| 2026-09-19 | efe18e542 | IEMS reporting roadmap documented in handoff |
| 2026-10-22 | 64cf51778 | v1.9.6: Orders-list unit display moved to `zcObserverIemsOrdersList`; `admin/orders.php` restored to stock (PR #59 merged 2026-10-31, 230115eae) |
| 2026-10-31 | bf41a5eee | `wombat/` and `YOUR_ADMIN/` merged into `admin/` (PR #61, 643a7d082) |
| 2026-11-06 | f089ec107 | Password-reset link opens on login-to-browse stores (PR #62, 1c1c62364) |
| 2026-11-07 | 64527aa .. 561045a, 0925e25c1 | IEMS docs moved into `iems-docs/` and aligned (D10) |
| 2026-11-25 | 8a6f588, 12adf6e | Header logo switched to `logo.png` in the `iems` template (PR #68) |
| 2026-11-25 | 14559bd, f1fc5cb | `not_for_release/iems-browser-tests/make-testdb.sh`: scrubbed store database copy for local tests (PR #71) |
| 2026-11-25 | e3eff37, 4b97f3c | `iems` template: checkout payment Continue no longer throws a JavaScript error when the customer has no gift certificate balance (PR #73) |
| 2026-11-25..30 | f1998cd .. 853ff61, 4c128a2 | Playwright customer and admin browser tests in `not_for_release/playwright/` (PR #72, merged 2026-11-30 Central) |
| 2026-12-01 | 0d6dcc9, d51e0f8, 854f1e6 | DECISIONS Q5 resolved (pre-2026 history confirmed; `v157d-EO` = 1.5.7d with Edit Orders), Q6 removed (PR #75) |
| 2026-12-01 | 25ef06863, a8d61041a | CI: new `IEMS Plugin Harness Tests` workflow runs the newest `IemsCountyAgency` version's harnesses on PHP 8.2-8.5; passed on all four (PR #77). Documented that harnesses fail on CRLF (Windows autocrlf) checkouts |
| 2026-12-01 | 337712483, f09ac0cb1 | Playwright: customer tests 12 (create account) and 13 (account-edit lock), 6 tests, green locally; README updated. Pins that any active agency in the chosen county can be self-picked at sign-up (PR #79) |
| 2026-12-01 | 16020f28b, 2a3b20f48 | Playwright: customer test 14 (8 tests, needs `ZC_DB_USER`) adds temporary `PWFIX*` agencies/units and checks per-unit shipping options, exact out-of-county price ($40.50, $41.79) and the payment module per agency; green locally with tests 7-9. Writes to the local test database and restores it; README documents this (PR #81) |
| 2026-12-01 | 333ced719, 3533ad977 | Playwright admin: test 14 (5 tests, needs `ZC_DB_USER`) adds, edits, validates, deactivates and reactivates an IEMS agency and unit (temporary `PWADM*` rows, deleted afterwards); test 11 checks the plugins are installed and enabled; admin log check fails when the logs folder is missing; test 8 checks Shipping Export is absent. Admin suite 19 passed locally; README documents the DB writes (PR #83) |

## Production and store branches (from day-summary issues)
These are not on `v222-iems-dev`; sources are the "MM/DD work" issues.
| Date | Source | Event |
|------|--------|-------|
| 2026-11-06 | cutover | Five stores moved from 1.5.6 to 2.2.2 on the `v222-<store>` branches (IEMS Legacy Bridge); old 1.5.6 folders and databases kept |
| 2026-11-09 | #66 | Shipping Export (Inflow) defaults to match 1.5.6; Edit Orders can add any product; automatic Edit Orders status comment removed (all six store branches, b18c95d3) |
| 2026-11-11 | #67 | Edit Orders unit dropdown replaces Suburb; checkout gate via `checkout_shipping_address` (store branches, e7ff42cc3) |
| 2026-11-25 | #74 | Logo on `v222-iems` (PRs #69, #70); auto-deploy to production goes live (see README "Branches and deployment") |

## Version to commit map (IemsCountyAgency)
Source: the commit that first added `zc_plugins/IemsCountyAgency/<version>/manifest.php` (all 17 version directories still exist).

| Version | Commit | Date |
|---------|--------|------|
| v1.0.0 | 0b6dcca32 | 2026-07-17 |
| v1.1.0 | ae02de400 | 2026-08-01 |
| v1.2.0 | 00c2433f0 | 2026-08-03 |
| v1.2.5 | 3d2c0759d | 2026-08-03 |
| v1.3.0 | 0d37beb04 | 2026-08-03 |
| v1.4.0 | 058c0dea4 | 2026-08-03 |
| v1.5.0 | 89963d285 | 2026-09-18 |
| v1.5.5 | 590f90252 | 2026-09-18 |
| v1.6.0 | b8e36d881 | 2026-09-18 |
| v1.7.0 | de1a8e232 | 2026-09-18 |
| v1.8.0 | aa2f60f66 | 2026-09-19 |
| v1.9.0 | a631f4717 | 2026-09-19 |
| v1.9.1 | 0e7088437 | 2026-09-19 |
| v1.9.2 | 18c5c3394 | 2026-09-19 |
| v1.9.4 | 2341ccab9 (removed in 62bb25742, restored in e26092de1) | 2026-09-19 |
| v1.9.5 | e26092de1 | 2026-09-19 |
| v1.9.6 | 64cf51778 | 2026-10-22 |

No git tags exist for these plugin versions.

## Open items
See `TODO.md` and "Open questions" in `DECISIONS.md`.
