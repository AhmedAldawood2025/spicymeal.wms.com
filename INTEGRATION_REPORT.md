# SpicyMeal WMS — Integration Report

Prepared 18 Nov 2026 by reading the repository only. Nothing was changed apart from adding this file.

---

## 1. Purpose

A warehouse management system for SpicyMeal restaurants. It runs the daily supply chain between one central warehouse, one factory and 17 branches:

- **Branches** order goods every day from the warehouse or the factory, then confirm what actually arrived.
- **Warehouse and factory managers** accept or reject orders, assign drivers, print picking sheets, receive supplier deliveries, count stock and (factory) record production of chicken cuts from raw chicken.
- **Drivers** see their pickups and stops on their phone and mark them loaded and delivered.
- **Accountants** set item costs, check supplier invoices, build payment requests, see valued reports and close months.
- **The CFO** approves, returns and pays payment requests.
- **Maintenance supervisor and technicians** handle repair requests, repeating maintenance, licences and documents, vehicles and equipment, and contractor bills.

Stock is never typed in; it is calculated from an append-only log of movements. The screens are available in English and Arabic, chosen per user.

## 2. Tech stack

| Part | Technology | Version |
|---|---|---|
| Language | JavaScript (server and browser) | — |
| Runtime | Node.js | requires ≥ 22.13 (`package.json` engines); tested here on 22.23.4 |
| Web server | Node built-in `node:http` (no framework) | built into Node |
| Database driver | Node built-in `node:sqlite` (marked experimental by Node) | built into Node |
| Password hashing | Node built-in `crypto` (scrypt) | built into Node |
| Front end | Plain HTML, CSS and JavaScript, no framework, no build step | — |
| Excel export | Own code in `public/xlsx.js` (no library) | — |
| Tests | Node built-in test runner (`node --test`) | built into Node |
| npm packages | **None.** `package.json` has no dependencies | — |

## 3. Structure

```
spicymeal.wms.com/                 repository root
├── .gitignore                     ignores SQLite temporary files (*.db-shm, *.db-wal)
├── .gitattributes                 keeps Windows line endings for .bat files
└── spicymeal-wms/                 the application
    ├── src/                       server: HTTP routes, business rules, database schema, seed data
    ├── public/                    browser app: pages, styles, Arabic translations, logo and icons
    ├── data/                      the SQLite database file (wms.db)
    ├── scripts/                   demo-data loader and user admin command
    ├── test/                      automated tests
    ├── docs/                      design document (DESIGN.md)
    ├── package.json               app name, Node version, npm scripts
    ├── README.md                  how to run, logins, layout
    └── Start SpicyMeal (Windows).bat   double-click launcher for Windows
```

Main source files: `src/server.js` (routes and permissions), `src/services.js` (orders, stock, drivers), `src/finance.js` (accounts and CFO), `src/maintenance.js`, `src/db.js` (schema, upgrades, seed), `src/seed-data.js` (items, branches, drivers), `src/crypto.js`; `public/app.js`, `public/finance.js`, `public/maintenance.js`, `public/i18n.js` (Arabic), `public/xlsx.js`, `public/styles.css`, `public/index.html`.

## 4. How to run it

There is nothing to install apart from Node.js 22.13 or newer.

```bash
cd spicymeal-wms
npm start                 # starts on http://localhost:3000
```

Other commands (from `package.json`):

```bash
npm test                  # automated tests (use an in-memory database)
npm run demo              # loads demo data — refuses if the database already has stock movements
npm run add-user -- --name "Ali" --email ali --role WAREHOUSE_MANAGER --password "...."
```

On Windows you can instead double-click `spicymeal-wms/Start SpicyMeal (Windows).bat`. It was not tested on a real Windows PC.

## 5. Database

- **Type:** SQLite, one file.
- **Where:** `spicymeal-wms/data/wms.db`, on the computer running the system. Since Dec 2026 it is **no longer in Git** (the whole `data/` folder is ignored); older commits still contain the September demo copy. It is not hosted on any database server. The path can be changed with the `DB_FILE` variable.
- **Backups:** automatic, one complete copy per day in `data/backups/` (or `BACKUP_DIR`), newest 30 kept.
- **Schema version:** `PRAGMA user_version = 5`. Older databases are upgraded automatically on start.
- **Current contents:** demo/test data (orders dated 7–17 Sep 2026). Whether any of it is real business data: not sure.
- **Money** is stored as whole halalas (columns ending `_h`; 1 SAR = 100).
- **Append-only:** `inventory_transactions` and `audit_log` have triggers that block updates and deletes.

| Table | Rows now | Columns |
|---|---:|---|
| app_meta | 10 | key, value |
| audit_log | 244 | id, at, user_id, action, entity, entity_id, summary, details |
| branches | 17 | id, branch_code, branch_name, default_driver_id, default_sequence, active |
| driver_assignments | 73 | id, order_id, driver_id, sequence, assigned_by, assigned_at |
| driver_tasks | 5 | id, driver_id, title, details, due_date, status, created_by, created_at, done_at, done_note, cancelled_at |
| drivers | 3 | id, name, phone, active |
| inventory_transactions | 682 | id, item_id, transaction_type, quantity, direction, reference_type, reference_id, warehouse_id, branch_id, note, created_by, created_at |
| item_costs | 121 | id, item_id, unit_cost_h, effective_from, note, created_by, created_at |
| items | 121 | id, item_code, item_name, item_name_ar, category, unit, sort_order, active, warehouse_id, orderable, reorder_level |
| maint_assets | 6 | id, name, kind, tag, location_type, branch_id, driver_id, notes, active |
| maint_documents | 5 | id, doc_type, title, reference_no, location_type, branch_id, asset_id, issued_on, expires_on, remind_days, notes, active, updated_by, updated_at |
| maint_job_notes | 5 | id, job_id, user_id, at, note |
| maint_jobs | 12 | id, number, kind, category, priority, title, description, location_type, branch_id, asset_id, schedule_id, document_id, status, requested_by, requested_at, due_date, tech_id, contractor_id, assigned_at, started_at, done_at, done_by, work_note, closed_at, closed_by, reject_reason, cost_h, invoice_no, matched_at, matched_by |
| maint_schedules | 5 | id, title, category, location_type, branch_id, asset_id, every_n, every_unit, next_due, lead_days, priority, tech_id, contractor_id, details, active, created_by, created_at |
| order_items | 623 | id, order_id, item_id, requested_quantity, accepted_quantity |
| orders | 81 | id, branch_id, warehouse_id, order_date, status, created_by, created_at, submitted_at, accepted_by, accepted_at, dispatched_at, reject_reason, dispatched_by, delivered_at, delivered_by |
| payment_request_jobs | 1 | id, request_id, job_id, amount_h |
| payment_request_receipts | 2 | id, request_id, receipt_id, amount_h |
| payment_requests | 3 | id, number, supplier_id, status, add_vat, vat_rate_bp, subtotal_h, vat_h, total_h, due_date, notes, created_by, created_at, approved_by, approved_at, rejected_by, rejected_at, reject_reason, paid_by, paid_at, paid_date, payment_ref, cancelled_at, paid_from |
| periods | 1 | month, locked, locked_by, locked_at, unlocked_by, unlocked_at, unlock_reason |
| production_batches | 1 | id, warehouse_id, production_date, notes, created_by, created_at |
| production_lines | 8 | id, batch_id, item_id, direction, quantity |
| receiving_items | 528 | id, receiving_id, item_id, accepted_quantity, received_quantity |
| receivings | 71 | id, order_id, branch_id, received_by, received_at, notes |
| sessions | 1 | token, user_id, expires_at |
| stock_counts | 121 | id, count_date, item_id, system_quantity, physical_quantity, variance, reason, created_by, status, created_at |
| supplier_receipt_items | 11 | id, receipt_id, item_id, quantity, unit_cost_h |
| supplier_receipts | 5 | id, supplier_id, received_date, received_by, created_at, notes, warehouse_id, invoice_no, matched_at, matched_by, match_note |
| suppliers | 5 | id, supplier_name, active, vat_number, cr_number, contact_name, phone, email, address, bank_name, iban, payment_terms_days |
| users | 27 | id, name, email, password_hash, role, branch_id, active, warehouse_id, driver_id |
| warehouses | 2 | id, name, active, code |

`app_meta` also stores company details (`company.*`), the item-list version and each user's screen language (`lang.user.<id>`).

## 6. Login and users

- **Sign-in:** username and password on the app's own login page. The `users.email` column holds the username, which is now a plain name such as `cfo` or `jish`. Passwords are hashed with scrypt.
- **Sessions:** a random token is stored in the `sessions` table and sent as an `HttpOnly; SameSite=Strict` cookie (`wms_session`), valid 12 hours. `Secure` is added when `COOKIE_SECURE=1`.
- **Accounts:** 27. Each gets its own random temporary password (written to `data/new-passwords.txt`, never to Git) and must choose a password of at least 8 characters at first sign-in. `npm run reset-password` issues new temporary passwords. There is no single sign-on. Since v6 an administrator account (`admin`, role ADMIN) manages users, branches, items and the order cut-off from the app. 10 wrong passwords lock that username for 15 minutes from that address.
- **Permissions:** every API route lists the roles allowed. Branch users are limited to their own branch on the server; managers to their own source (warehouse or factory).

| Role (in database) | Users now | Can do |
|---|---:|---|
| BRANCH | 17 (one per branch) | Own orders (draft, submit, edit until accepted), confirm receiving, report maintenance problems |
| WAREHOUSE_MANAGER | 2 (`warehouse`, `factory`; `warehouse_id` picks the source) | Accept/reject orders, drivers and picking, dispatch, supplier receiving, inventory, stock counts, reorder levels; factory: production. Warehouse manager only: driver tracking and tasks |
| DRIVER | 3 | Own route: load, deliver; own tasks; report vehicle problems |
| ACCOUNTANT | 1 | Costs, valued reports, supplier invoices, payment requests, month-end lock, change log, company and supplier details, maintenance bills |
| CFO | 1 | Read all of accounts; approve, return and mark payment requests as paid |
| MAINT_SUPERVISOR | 1 | All maintenance: jobs, schedules, documents, assets, technicians, costs |
| TECHNICIAN | 2 | Own maintenance jobs only: start, add notes, finish |

## 7. Pages and API routes

### Screens (browser, single-page app with `#/` addresses)

| Role | Screens |
|---|---|
| Everyone | Sign in, Password (`#/account`), Arabic/English switch |
| Branch | Home, Daily Order (list, new, edit), Receiving (list, confirm), My Orders (list, detail), Maintenance (list, new, detail) |
| Warehouse / Factory Manager | Home, Daily Orders (+ order review), Drivers & Picking, Drivers (warehouse only; tracking + driver profile), Supplier Receiving / Purchases, Production (factory only), Inventory (+ item ledger), Stock Count, Accepted Report, Maintenance |
| Driver | Today (route), My Tasks, Maintenance |
| Accountant | Home, Supplier Invoices (+ detail), Payment Requests (list, new, detail), All Branches (+ Branch Statement), Accepted Quantities, Item Costs, Stock Value, Factory Yield, Month-End, Maintenance Bills, Change Log, Company & Suppliers |
| CFO | Home, Payment Requests, All Branches, Accepted Quantities, Supplier Invoices, Stock Value, Item Costs, Factory Yield, Month-End, Maintenance Costs, Change Log, Company & Suppliers |
| Maintenance Supervisor | Home, Jobs (+ new, detail), Schedules, Licenses & Documents, Vehicles & Equipment, Technicians, Costs |
| Technician | My Jobs (+ job detail) |

### API endpoints (all JSON under `/api`)

Role codes: BR = Branch, MGR = Warehouse/Factory Manager, DRV = Driver, ACC = Accountant, CFO, SUP = Maintenance Supervisor, TEC = Technician. "Signed in" = any role.

**Account**
- POST /api/login (public) · POST /api/logout · GET /api/me · PUT /api/me/lang · POST /api/me/password (signed in)

**Shared**
- GET /api/sources, GET /api/items, GET /api/orders, GET /api/orders/:id (BR, MGR, ACC, CFO)
- GET /api/branches (MGR, ACC, CFO)

**Branch (BR)**
- GET /api/branch/home · GET /api/branch/order · PUT /api/branch/order · GET /api/branch/new-order · POST /api/branch/orders/:id/receive

**Warehouse / Factory Manager (MGR)**
- GET /api/manager/home
- POST /api/orders/:id/accept · POST /api/orders/:id/reject · POST /api/orders/:id/assign · POST /api/dispatch
- GET /api/picking · POST /api/picking/apply-defaults
- GET /api/drivers (MGR, SUP) · POST /api/drivers · GET /api/drivers/:id/tasks · PUT /api/branches/:id/route
- GET /api/drivers/stats · GET /api/drivers/:id/profile · PUT /api/drivers/:id · POST /api/tasks · POST /api/tasks/:id/cancel
- GET /api/suppliers · GET /api/supplier-receipts · POST /api/supplier-receipts
- GET /api/inventory · GET /api/inventory/:id · PUT /api/items/:id/reorder · GET /api/reorder-count · PUT /api/items/:id/unit
- GET /api/stock-counts · POST /api/stock-counts · GET /api/production · POST /api/production

**Driver (DRV)**
- GET /api/driver/route · POST /api/driver/pickup · POST /api/driver/orders/:id/delivered · GET /api/driver/tasks · POST /api/driver/tasks/:id/done

**Reports**
- GET /api/reports/accepted (ACC, MGR, CFO)

**Accounts and CFO** (reads: ACC + CFO; writes: ACC unless noted)
- GET /api/finance/home
- GET /api/finance/company (also MGR) · PUT /api/finance/company
- GET /api/finance/suppliers · POST /api/finance/suppliers · PUT /api/finance/suppliers/:id
- GET /api/finance/costs · POST /api/finance/costs · GET /api/finance/costs/:id
- GET /api/finance/summary · GET /api/finance/statement · GET /api/finance/stock-value · GET /api/finance/yield
- GET /api/finance/invoices · GET /api/finance/invoices/:id · PUT /api/finance/invoices/:id · POST /api/finance/invoices/:id/check
- GET /api/finance/periods · POST /api/finance/periods/lock · POST /api/finance/periods/unlock
- GET /api/finance/audit
- GET /api/finance/payable · GET /api/finance/payable-jobs (ACC)
- GET /api/finance/requests · POST /api/finance/requests · GET /api/finance/requests/:id · POST /api/finance/requests/:id/cancel
- POST /api/finance/requests/:id/approve · POST /api/finance/requests/:id/reject · POST /api/finance/requests/:id/paid (CFO)

**Maintenance**
- GET /api/maint/meta, GET /api/maint/jobs, GET /api/maint/jobs/:id (all roles)
- GET /api/maint/home (SUP, ACC, CFO)
- POST /api/maint/jobs, POST /api/maint/jobs/:id/cancel (BR, MGR, DRV, SUP)
- PUT /api/maint/jobs/:id · POST …/close · POST …/send-back · POST …/reject (SUP)
- POST /api/maint/jobs/:id/note (BR, MGR, DRV, SUP, TEC)
- POST /api/maint/jobs/:id/start · POST /api/maint/jobs/:id/done (SUP, TEC)
- PUT /api/maint/jobs/:id/cost (SUP, ACC) · POST /api/maint/jobs/:id/check (ACC)
- GET/POST /api/maint/schedules · PUT /api/maint/schedules/:id
- GET/POST /api/maint/documents · PUT /api/maint/documents/:id · POST …/renew · POST …/job
- GET/POST /api/maint/assets · PUT /api/maint/assets/:id
- GET/POST /api/maint/technicians · PUT /api/maint/technicians/:id
- GET /api/maint/costs · GET /api/maint/bills (SUP, ACC, CFO)
- (Reads: SUP, ACC, CFO. Writes: SUP.)

Everything else (`/`, `/app.js`, images…) is served from `public/`.

## 8. External services

**None found.** The server makes no outgoing network calls: no POS, payment, email, SMS, file storage or third-party API. It does not use the LazyWait POS.

The only outside resources are in the browser: none. Fonts and scripts are local, so the app works offline on a local network. Excel files are built in the browser and printing uses the browser's print dialog.

## 9. Environment variables

All optional:

- `PORT`: web port, default 3000
- `DB_FILE`: database path, default `spicymeal-wms/data/wms.db`
- `COOKIE_SECURE`: set to `1` behind HTTPS so the login cookie is marked Secure
- `BACKUP_DIR`: where daily backups go, default `spicymeal-wms/data/backups`
- `HOST`: address to listen on (`127.0.0.1` behind the HTTPS front door)
- `TRUST_PROXY`: set to `1` behind a reverse proxy so sign-in limits see each visitor's address

There are no secret keys or API tokens.

## 10. Shared data

| Data | Stored? | Where it comes from |
|---|---|---|
| Branches | Yes: `branches` (17) | Seeded from `src/seed-data.js` on first start. No admin screen; changes need code or SQL. Codes B01–B17 are this system's own, not linked to any POS ID |
| Employees | Partly: `users` (logins only: name, username, role) and `drivers` (name, phone) | Seeded on first start; more added with `npm run add-user`, Add driver or Add technician screens. No HR data (no employee numbers, contracts, salaries) |
| Customers | No | — |
| Menu items | No. `items` holds 121 **warehouse/factory stock items** (W0001–W0088, F0001–F0036, FR001) with English and Arabic names, not sellable menu items | Seeded from the official item list in `src/seed-data.js`; re-synced by code whenever that list changes |
| Orders / sales | **Internal supply orders only** (`orders`, `order_items`: branch → warehouse/factory). **No customer sales** | Entered by branches in this app |
| Stock | Yes: warehouse and factory stock, calculated from `inventory_transactions`. Since v8 branches also record stock counts, waste and transfers, which give usage between counts (not a live branch balance) | Supplier receipts, accepted orders, stock counts and production, all entered in this app |
| Suppliers | Yes: `suppliers` (5), with VAT, CR, bank, IBAN and payment terms; also holds maintenance contractors | Created when goods are first received; details completed by accounts |

Item costs (`item_costs`) and supplier invoice prices are also kept here, entered by accounts.

## 11. Deployment

**Not live yet.** Since Dec 2026 the repository has a go-live kit (`spicymeal-wms/deploy/`): a setup script for an Ubuntu server (Node.js, HTTPS via Caddy, background service, firewall), an update script and a step-by-step guide. Planned address: `https://wms.spicymeal.com.sa`. The GitHub repository is private. When started it serves `http://localhost:3000` on the machine running it. Whether a copy is hosted somewhere outside this repository: not sure.

Separately, two demonstration pages were made as Claude artifacts. They are not the system and use their own sample data:
- an interactive demo
- a CFO pitch deck

## 12. Git

- **Repository:** yes.
- **Remote:** `https://github.com/AhmedAldawood2025/spicymeal.wms.com`
- **Branches on GitHub:**
  - `main`: only the original upload, `f6be6fa`
  - `development`: all later work, latest commit `03bd876 Add a double-click Windows launcher`
- **History:** 5 commits; the first is a single upload of all files.
- **Uncommitted changes:** none. The SQLite temporary files (`wms.db-shm`, `wms.db-wal`) exist locally but are ignored. Note: the WAL file can hold recent database changes that are not yet in the committed `wms.db`.

## 13. Status

**Works:**
- All modules described in section 1 are built: branch ordering, review and acceptance, drivers, receiving, inventory ledger, stock counts, reorder alerts, factory production and yield, accounts, CFO approvals, month-end lock, change log, maintenance, and the Arabic/English interface.
- The server starts and the login works (checked 17 Nov 2026).

**Fixed after this report (Dec 2026 audit):**
- The failing drivers test was a real time-zone bug: between midnight and 3 a.m. Riyadh time, delivered stops vanished from the driver's route. Fixed; all 18 tests now pass at any time of day.
- A malformed web address could crash the server; now answered with an error.
- Password guessing is limited (see section 6), and a browser security policy blocks injected scripts.
- The language switch no longer reloads endlessly in browsers that block site storage.

**Unfinished or not built:**
- No decimal (kg) quantities or expected cutting yields for the factory
- No built-in HTTPS (needs a reverse proxy)
- Maintenance extras listed in `docs/DESIGN.md` §17 (photos, AC/refrigeration category, spare parts, alerts) are not built
- Driver default routes are placeholders
- Factory item English names are marked "to review"

**Security (fixed Dec 2026):** shared passwords replaced by personal ones; the database is no longer committed to GitHub; daily backups added. Remaining: older Git commits still contain the September demo database.



## 14. Size

- **Files:** 28 tracked in Git (excluding `.git`): 17 code files, 5 images, 1 database, 5 documentation and config files.
- **Code:** about **6,900 lines** of JavaScript, CSS and HTML: server 3,357, browser 3,304 (including 496 lines of Arabic translations), scripts 269.
- **Tests:** about 920 lines (20 tests).
- **Documentation:** about 490 lines.
- **Total:** about 8,300 lines.
- **Database:** about 0.5 MB.
