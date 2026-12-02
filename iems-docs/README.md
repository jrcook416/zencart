Zen Cart&reg; - The Art of E-Commerce
===============

Zen Cart&reg; was the first Open Source e-Commerce web application to be fully PA-DSS Certified.

Zen Cart v2.2.2 is the latest major update to the project.  It contains bugfixes and updates for PHP8 applied on top of the PA-DSS Certified version v1.5.4.

Zen Cart is free and open source software, with free community-driven support available 24/7 on the Zen Cart&reg; Support Site forums at [zen-cart.com/forum](https://www.zen-cart.com/forum.php)

--------------------

This fork of Zen Cart&reg; was specifically written for the Logistics Section at Indianapolis Emergency Medical Services, the emergency medical services agency providing 911 services to Indianapolis/Marion County, Indiana.  

Indianapolis EMS started using Zen Cart&reg; in either 2012 or 2013.  The system has maintained almost 100% uptime over the last 13 or 14 years.  When the system was first built, files were edited by hand and uploaded to a web server.  Development was tedious and time-consuming.  With the advent of version control via Git or Subversion, the IEMS Zen Cart&reg; project was placed under version control in 2019 with version 1.5.6.  Version 1.5.6 was sunset and pulled from production on November 6, 2026.  Development on versions 1.5.7 and 1.5.8 started in 2022 with active development ending in June of 2023 on version 1.5.8.  Development of the 2.2.2 fork began in June of 2026.

This fork of Zen Cart was specifically written to support the Indianapolis EMS Logistics Section and their mutual aid partners in Indiana Hospital Preparedness District Five.  Prior to the development of Zen Cart and the underlying inventory control and management system and processes, Logistics depended on a labor-intensive set of processes to manage the inventory and the workforce. 

In 2012 or 2013, the Zen Cart project was commissioned to fork the Zen Cart code to solve these problems.  Five custom Zen Cart installations were created.  From then until 2018, the installations were managed outside of version control.  With the release of v1.5.6, IEMS-specific code was created on a development branch and then pushed into five separate branches for each installation.  For redundancy, global changes were made in the same fashion with each individual installation holding the respective branches for the others.  Version 1.5.7 development started in 2022 with plans to upgrade to 1.5.8, but that work was stopped in 2023 and resumed in 2026. 

---------------------

IEMS Project Documentation
--------------------------
Project documentation for this fork lives in this folder (`iems-docs/`), kept outside upstream `docs/` (upstream Zen Cart content) so upstream merges do not collide. The root `README.md` is kept consistent with upstream Zen Cart so upstream merges stay clean; the IEMS-specific text (the fork description above and this section) lives only here. Where the files below disagree with this README, this README wins for IEMS matters.

| File | Purpose |
|------|---------|
| [`TODO.md`](TODO.md) | Live task state by owner; "Not building" list |
| [`DECISIONS.md`](DECISIONS.md) | Rulings and standing constraints, one place |
| [`HISTORY.md`](HISTORY.md) | Dated project history, reconstructed from git |
| [`handoffs/`](handoffs/) | Dated, never-edited handoff records ([`TEMPLATE.md`](handoffs/TEMPLATE.md)) |
| [`IEMS-CHANGES.md`](IEMS-CHANGES.md) | Per-version technical change log (fork vs upstream 2.2.2) |
| [`iems_data.md`](iems_data.md) | IEMS data definitions |
| [`AGENTS.md`](AGENTS.md), [`CONVENTIONS.md`](CONVENTIONS.md), [`CLAUDE.md`](CLAUDE.md) | Agent guidance, coding standards, Claude rules |

**Production status.** Since 2026-11-06 the five IEMS stores run Zen Cart 2.2.2 from the `v222-<store>` branches (the IEMS Legacy Bridge code, without the multi-agency work on this branch); 1.5.6 is retired (`DECISIONS.md` D9). Store-branch changes go live automatically once CI is green (see "Branches and deployment" below). All IEMS documentation lives in this folder; AGENTS.md and CLAUDE.md stay here (D10).

**One source of truth.** Decisions and standing constraints: `DECISIONS.md`. Live state: `TODO.md`. Version-level technical detail: `IEMS-CHANGES.md`. Timeline: `HISTORY.md`. Handoffs are records only and are not edited after sending; the 2026-07-16 handoff holds historical requirements, and where it conflicts with `DECISIONS.md` or `TODO.md`, those win. The system of record is git: entries cite commit hashes, and anything not verifiable from git or the files is marked **unverified**.

**Roles.** Formal role approval is unverified (see `DECISIONS.md` open questions). Jeremiah (jrcook416) is project owner/developer, approves changes, and commits and pushes manually. AI assistants (Claude, GitHub Copilot) propose plans, implement approved work and stage changes; they never auto-commit, push or deploy.

**Handoff naming.** `iems-docs/handoffs/YYYY-MM-DD-<from>-to-<to>-<topic>.md`, lowercase, kebab-case topic, `-2` for same-day duplicates. The pre-convention handoff was renamed with `git mv` (history preserved); content unchanged.

Start here (for Copilot and other assistants)
---------------------------------------------
Current as of 2026-12-01. Read this section, then `TODO.md` (what to do next), `DECISIONS.md` (rules), `IEMS-CHANGES.md` (what the custom code does) and `AGENTS.md`/`CONVENTIONS.md` (how to write it).

**Branches and deployment**

| Branch | What it is | How it changes |
|--------|------------|----------------|
| `v222-iems-dev` (default) | Multi-agency development: `IemsCountyAgency` plugin, `iems` template, Playwright tests. Not deployed anywhere. | Branch + PR into it; CI green; Jeremiah merges. |
| `v222-iems-stable` | Clean Zen Cart 2.2 baseline. | Jeremiah only. |
| `v222-stores`, `v222-iems`, `v222-external`, `v222-ifd`, `v222-leo`, `v222-wayne` | The five live stores (plus their common base). IEMS Legacy Bridge plugin: units in `delivery_suburb`, units of measure, shipping export prefixes. | Do not work here unless Jeremiah names the branch. A merge here goes live (below). |
| `v157*`, `v158*`, `v300-iems-dev`, `production` | Old lines. Frozen. | Never. |

Auto-deploy (live on production since 2026-11-25; not on dev): a server script (`~/_deploy/deploy.sh`, outside the web root) polls GitHub every 5 minutes. For each store folder on a `v222-*` store branch it fast-forwards to the new commit only when all three Actions runs (Zen Cart Unit Tests, Store Feature Tests, Admin Feature Tests) succeeded on that commit. It syntax-checks changed PHP, never touches `configure.php`, maps `admin/` to the server's renamed admin folder, removes `zc_install`, and puts the old code back by itself if the store page fails to load. **A green merge to a store branch is a production deploy.**

**Rules for code changes** (full list in `DECISIONS.md`)
- One branch and one PR into `v222-iems-dev` per piece of work; CI must be green before Jeremiah merges. Never push to `v222-iems-dev` or any store branch directly. Never merge.
- The admin folder is always `admin/` in the repo (servers rename it). Never commit a renamed admin folder.
- No Zen Cart core edits. Custom code goes only in `zc_plugins/IemsCountyAgency/` (as a new version directory) and `includes/templates/iems/`.
- Leave `includes/functions/extra_functions/iems.php` alone.
- This repository is public: never commit passwords, test logins, database credentials, server addresses, server user names or alert keys.

**What CI does and does not prove** (review of 2026-12-01). The three Actions workflows build the stock Zen Cart demo database; they never install the `IemsCountyAgency` plugin, the `iems` template, or the IEMS shipping/payment modules. Green CI on those three proves core Zen Cart still works, not IEMS. The separate harness workflow covers the plugin's PHP logic only (fake database, no browser). IEMS behavior is covered by:
- the plugin's deterministic harnesses, `zc_plugins/IemsCountyAgency/v1.9.6/tests/*.php` (7 scripts, fake database; run each with `php <file>`, each prints "passed"). The `IEMS Plugin Harness Tests` workflow (`.github/workflows/iems_plugin_harness_suite.yml`) runs the newest version's harnesses on PHP 8.2-8.5 for every push and pull request. **Run them on LF files:** on Windows with `core.autocrlf=true` the checkout is CRLF and `agency_management_harness.php` and `unit_management_harness.php` fail on multi-line source matches. Run them in WSL or Linux from a clone stored on the Linux filesystem, or set `core.autocrlf=false` before cloning;
- the Playwright suites in `not_for_release/playwright/` (customer and admin, run on Jeremiah's local copy; see their README). Not in CI.
See `TODO.md` "Test gaps" for what neither covers.

**What runs on `v222-iems-dev` today.** `IemsCountyAgency` v1.9.6: county and agency dropdowns, each with a blank first option, on create account (the option text is the stock `PULL_DOWN_DEFAULT`, "Please Choose Your Country"; see `TODO.md`), account-edit lock, IEMS Agencies and IEMS Units admin pages, required Ordering Unit per order (or agency fallback), shipping `iemspickup` (Pickup at IEMS Logistics) and `iemsdelivery` (Indianapolis EMS / Eskenazi, Marion County Agency, Out-of-County Agency Delivery), payment `iemsinvoice` (Invoice Billing to Agency) and `iemsunit` (Indianapolis EMS Unit), and the unit shown on the admin Orders list. Other plugins on this branch: Edit Orders, POSM, DbIo, One-Page Checkout, Priority Handling, Postcode Auto Fill, PayPalRestful, DisplayLogs, ScanAdditionalImages, SystemInspection, and the ZCA Bootstrap 3.8.0 template (the `iems` template is a standalone copy).

**Not on `v222-iems-dev`.** The live store branches carry IEMS Legacy Bridge work that this branch does not have: Shipping Export with Inflow defaults, Edit Orders unit dropdown and "add any product", removal of the automatic Edit Orders status comment, and the checkout gate through `checkout_shipping_address` (issues #66, #67). Bringing any of it here is a decision for Jeremiah (`TODO.md`).

---------------------


Zen Cart&reg; v2.2.2
---------------------

Compatibility
-------------
Zen Cart v2.2.2 is designed for:
 * PHP 8.2 to PHP 8.5
 * MySQL 5.7.8+ or MariaDB 10.2.7+
 * Apache 2.4
 
Refer to [compatibility requirements](https://docs.zen-cart.com/user/first_steps/server_requirements/) for additional details.


Installation
------------

Installation is simple:

1. [Download Zen Cart](https://github.com/zencart/zencart/releases)
2. Ensure you check that the md5/sha1 hash of the Zip matches those publicly posted.
  * The sha1 values for verifying the zip files hosted at Github are displayed on the [Zen Cart&reg; website](https://www.zen-cart.com/) along with [instructions on how to verify the file using the hash values](https://docs.zen-cart.com/user/installing/validate_sha/).
3. Unzip the downloaded zip file 
4. Everything inside the folder you unzipped needs to be uploaded to your webserver … for example, into your `public_html` or `www` or `html` folder (the folder will already exist on your webserver)
5. In your browser, enter the address to your site, such as: `www.example.com` (or if you uploaded it into another subdirectory such as `foldername` use `www.example.com/foldername`)
6. Rename the `/includes/dist-configure.php` and `/admin/includes/dist-configure.php` files to "`configure.php`" and make the files writable (so the install process can write your configuration information into them after you answer a few questions in the following steps).
7. Also make the `/cache` and `/logs` folders writable. (You will be prompted about making other folders writable during installation)
8. Follow the instructions that appear in your browser for installation. 

If some of the terms used in these brief instructions are things you don't understand, there is a much more detailed set of instructions in the [/docs/Implementation-Guide](https://www.zen-cart.com/docs/) PDF.

Upgrading
---------
Recommended reading related to upgrading: https://docs.zen-cart.com/user/upgrading/


Guidance for Secure Installations
---------------------------------
__The [Implementation Guide](https://www.zen-cart.com/docs/implementation-guide-v200.pdf) document is provided to give detailed instructions on how to install and secure your site in accordance with PCI Compliance requirements.__ Whether your site "needs" PCI Compliance or not is up to you to decide, but you should still follow the documented principles to maximize your site's resilience against troublesome access attempted by any undesired/unauthorized visitors.


Documentation
-------------
Use your browser to open the [/docs/index.html](https://www.zen-cart.com/docs/index.html) page for links to release documentation and the [Implementation Guide](https://www.zen-cart.com/docs/).  A storeowner documentation repository also exists at [docs.zen-cart.com/user/](https://docs.zen-cart.com/user/). 

Developer Documentation
-----------------------
Developers wishing to contribute to the Zen Cart&reg; core code may fork the [zencart/zencart](https://github.com/zencart/zencart) repository on github and issue Pull Requests from their own feature branches.  Please see [CONTRIBUTING](../CONTRIBUTING.md). 

Visit [docs.zen-cart.com/dev/](https://docs.zen-cart.com/dev/) for guidance on issues relevant to developers. This documentation site is very new, but content will be added over time.  

Developers wishing to contribute documentation should fork [zencart/documentation](https://github.com/zencart/documentation) and contribute PRs.  Please see [CONTRIBUTING to documentation](https://github.com/zencart/documentation/blob/master/CONTRIBUTING.md).



Source
------

The Zen Cart source code is available at: https://github.com/zencart/zencart

Support
-------
For free community-driven support with Zen Cart, visit our support site: https://www.zen-cart.com/forum.php


Donations/Sponsorship
---------------------
Sponsorship through GitHub is a simple and convenient way to say "thank you" to Zen Cart's maintainers and contributors, and to help fund its ongoing development.

Just click the "Sponsor" button [on the Zen Cart page on GitHub](https://github.com/zencart/zencart). 

If your company uses Zen Cart, note that sponsorship and donations to the project are a valid regular business expense.

You may also donate via our website at https://www.zen-cart.com/donate


Security
--------
We take security very seriously.

If you have discovered a critical security bug in Zen Cart, please email security [at] zen-cart [.] com with the details of the problem and how to trigger it.  Issues will be responded to in a timely manner.

Subscribe to [Critical News Updates And Release Announcements](https://www.zen-cart.com/subscription.php?do=addsubscription&f=2)

&nbsp;  

<p>This project is supported by:</p>
<p>
  <a href="https://www.digitalocean.com/">
    <img src="https://opensource.nyc3.cdn.digitaloceanspaces.com/attribution/assets/SVG/DO_Logo_horizontal_blue.svg" width="201px">
  </a>
</p>

&nbsp;  

*&copy;Copyright 2003-2026, Zen Cart&reg;. All rights reserved.*

