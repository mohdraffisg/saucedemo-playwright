# SauceDemo – Playwright + TypeScript E2E Automation

End-to-end tests for <https://www.saucedemo.com> using **Playwright + TypeScript**, the **Page Object Model**, **custom fixtures** and **JSON test data**.

The test approach and the full list of test scenarios (95 scenarios, positive and negative, with priorities and expected results) are in
[`docs/Test_Scenarios.docx`](docs/Test_Scenarios.docx) (Word document — download to view).

---
## 1. What is automated

| # | Scenario | Spec file | Tags |
|---|---|---|---|
| 1 | Login with **all SauceDemo users**, plus **negative cases** (locked-out user, wrong password, unknown user, empty username, empty password) | `tests/login.spec.ts` | `@Smoke` `@Login` |
| 2 | **E2E purchase**: login → add 3 products → verify cart → remove 1 → checkout → verify 2 products, item total, 8% tax and total → finish → success message | `tests/e2e-checkout.spec.ts` | `@Smoke` `@E2E` |

### Why these scenarios were automated
Scenarios were chosen by **risk** (business impact × likelihood), using the P1/P2 model in the scenario document.

- **Login** is the gate to the whole application. If it fails, no user can do anything; if a locked-out user gets in, access control has failed. One data-driven test covers all six demo users and the main negative cases cheaply.
- **The purchase journey** is the revenue path. It covers the highest-risk P1 areas in one realistic flow: adding and removing items, cart contents, checkout, and **money accuracy** (item total, 8% tax, total), where a defect directly affects customers.
- Other scenarios (sorting, menu, footer, checkout validation, special-user defects) are lower risk or better suited to manual/exploratory testing, and are documented but not automated (see Next steps).

**Traceability to the scenario document:**

| Automated test | Scenario IDs covered |
|---|---|
| L-01, L-03 to L-06 (valid users) | AUTH-001, AUTH-008, AUTH-009, AUTH-010, AUTH-011 |
| L-02 (locked-out user) | AUTH-007 |
| L-07, L-08 (wrong password, unknown user) | AUTH-003, AUTH-002 |
| L-09, L-10 (empty username, empty password) | AUTH-005, AUTH-006 |
| E2E-01 (purchase journey) | E2E-003, ATC-002, ATC-003, CART-001, CART-003, CART-005, CHK-002, ORD-001 to ORD-004, ORD-006, ORD-007, ORD-009, ORD-011 |

## 2. Prerequisites
- **Node.js 18+** (20 LTS recommended)
- **Google Chrome** (the default browser for the tests)
- Internet access to `https://www.saucedemo.com`

## 3. Setup
```bash
npm install
npx playwright install chrome            # only if Google Chrome is not installed
npx playwright install firefox webkit    # optional: only for cross-browser runs
```

## 4. How to run

All commands below run on **Google Chrome** by default.

| Command | What it runs |
|---|---|
| `npm run test:smoke` | **@Smoke**: both scenarios |
| `npm run test:login` | **@Login**: login tests only |
| `npm run test:e2e` | **@E2E**: E2E checkout only |
| `npm run test:headed` | all tests, with a visible browser |
| `npm run report` | reopen the last HTML report |

**Other browsers**

| Command | What it runs |
|---|---|
| `npm run test:firefox` | all tests on Firefox |
| `npm run test:webkit` | all tests on WebKit (Safari engine) |
| `npm run test:all-browsers` | all tests on Chrome, Firefox and WebKit |

**Useful combinations** (`--` passes the extra options to Playwright):

| Command | What it runs |
|---|---|
| `npm run test:login -- --headed` | login tests with a visible browser |
| `npx playwright test --grep "L-07" --project=chrome` | one test only (by its ID) |
| `npm run test:all-browsers -- --grep @Login` | login tests on all three browsers |

**Parallel run:** spec files run in parallel (up to 4 workers); tests inside one file run one after another (`fullyParallel: false`).

### Adding new tests
- **New login case:** add a row to `test-data/users.json`. Nothing else to change.
- **New test with an existing tag** (e.g. `@Smoke`): no change needed; `npm run test:smoke` picks it up.
- **New test with a new tag:** add a script for it in `package.json` under `"scripts"`, so it can be run on its own. Example for a new `@Checkout` tag:

  ```json
  "test:checkout": "playwright test --grep @Checkout --project=chrome"
  ```

  Then run it with `npm run test:checkout`, and add the new command to the table above.

## 5. Test report
- A report from the latest local run is saved in [`docs/test-report/`](docs/test-report/).
  To view it: clone the repo and run `npx playwright show-report docs/test-report`
  (or open `docs/test-report/index.html` in a browser).
- Summary of that run:

  ![Test report summary](docs/test-report-summary.png)

- After any local run, the HTML report **opens automatically**. Press `Ctrl+C` in the terminal to close it.
- On CI the report is uploaded as a build artifact called `playwright-report` (GitHub → Actions → the run → Artifacts).
- For failed tests, the report includes a **screenshot, video and trace**.

## 6. Project structure
```
saucedemo-playwright/
├── .github/workflows/playwright.yml  # CI pipeline
├── docs/
│   └── SauceDemo_Industry_Standard_Test_Scenarios_v1.2.docx  # test approach + scenarios
├── fixtures/test-fixtures.ts         # custom fixtures (page objects for tests)
├── pages/                            # Page Object Model
│   ├── BasePage.ts
│   ├── LoginPage.ts
│   ├── InventoryPage.ts
│   ├── CartPage.ts
│   └── CheckoutPage.ts
├── test-data/                        # JSON test data
│   ├── users.json
│   └── checkout.json
├── tests/
│   ├── login.spec.ts                 # Scenario 1
│   └── e2e-checkout.spec.ts          # Scenario 2
├── utils/price.ts                    # price / tax helpers
├── playwright.config.ts              # Playwright settings
└── package.json                      # npm scripts
```

## 7. Assumptions
- Users and the password `secret_sauce` are the public demo accounts shown on the SauceDemo login page.
- Tax is **8%** of the item total, rounded to 2 decimal places.
- Error messages, product prices and the success message are stored in `test-data/*.json`. If the site changes, update the JSON only.

## 8. Limitations
- Only two scenarios are automated (by design, within the 6-hour time box); the rest are documented in the scenario document.
- Login with **both** fields empty (AUTH-004) is documented but not automated.
- Login tests check that `problem_user`, `error_user` and `visual_user` reach the Products page; their known seeded defects (wrong images, failing actions, layout issues) are **not** asserted.
- No visual-regression or accessibility testing.
- Tests depend on a public third-party website: outages or changes to its text, prices or element IDs will fail the tests.
- Test data in JSON is not schema-validated, so a typo in a JSON value is only noticed when a test fails.

## 9. Trade-offs
| Decision | Benefit | Cost |
|---|---|---|
| 2 well-built scenarios instead of many tests | Clean, maintainable framework; easy to extend | Lower automated coverage |
| One E2E test with `test.step` | Realistic journey, no test dependencies, report shows the failing step | A failure early in the flow stops the later checks |
| Log in through the UI in every test | Simple, and login is part of the scenario | Slower than reusing a saved session (`storageState`) |
| Expected prices and tax calculated from JSON | Checks the app's maths independently | JSON must be updated if catalogue prices change |
| Exact error-message matching | Wording changes are noticed | Breaks if the wording changes; `toContainText` would be looser |
| Longer timeout only for `performance_glitch_user` | Other tests still fail fast (5 s default) | Timeout value kept in test data |
| `fullyParallel: false` with 4 workers | Predictable order within a file | Tests in one file run one after another |
| `retries: 1` | Fewer false failures from network blips | Can hide flakiness; the report marks retried passes as "flaky" |
| Chrome by default, other browsers on demand | Fast local runs | Firefox/WebKit only when run explicitly (and on CI) |

## 10. Next steps
1. Direct URL access without login (AUTH-017) and logout checks (MENU-006, MENU-007).
2. Checkout form validation as one data-driven test (CHK-003 to CHK-006).
3. Sorting tests for all four sort options (INV-004 to INV-008).
4. Reset App State (MENU-008, MENU-009).
5. Reuse login with `storageState` as the suite grows.