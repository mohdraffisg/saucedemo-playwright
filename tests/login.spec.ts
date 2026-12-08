/**
 * login.spec.ts
 * -------------
 * SCENARIO 1 - Login for every SauceDemo user, plus negative cases.
 * Tags: @Smoke @Login
 *
 * Data-driven: rows come from test-data/users.json. The for-loops below
 * create ONE separate test per row, so the HTML report shows each user /
 * negative case on its own line, and one failure never hides the others.
 *
 * Each test carries its own tags (no test.describe), so
 * `--grep @Login` and `--grep @Smoke` still pick up every test.
 *
 * To add a new case: add a row to users.json. No code change needed.
 */
import { test, expect } from '../fixtures/test-fixtures';
import usersData from '../test-data/users.json';

const { validUsers, invalidUsers, errorBackgroundColor } = usersData;

// Tags shared by every login test, defined once and reused below.
const LOGIN_TAGS = ['@Smoke', '@Login'];

// ---------- Positive: each valid user reaches the Products page ----------
for (const user of validUsers) {
  test(`Login ${user.id} - ${user.description}`, { tag: LOGIN_TAGS }, async ({ page, loginPage, inventoryPage }) => {
    await loginPage.login(user.username, user.password);

    // Wait for the Products page. A slow user (performance_glitch_user) has
    // timeoutMs in users.json; other users have none, so the 5 s default applies.
    await expect(page).toHaveURL(/\/inventory\.html$/, { timeout: user.timeoutMs });
    await expect(inventoryPage.pageTitle).toHaveText('Products');
    await expect(loginPage.errorMessage).toBeHidden();
  });
}

// ---------- Negative: invalid input shows the right error, no login ----------
for (const user of invalidUsers) {
  test(`Login ${user.id} - ${user.description}`, { tag: LOGIN_TAGS }, async ({ page, loginPage }) => {
    await loginPage.login(user.username, user.password);

    await expect(loginPage.errorMessage).toBeVisible();
    await expect(loginPage.errorMessage).toHaveText(user.errorMessage);
    // The user must still be on the login page - not let in.
    await expect(page).not.toHaveURL(/inventory\.html/);
    await expect(loginPage.loginButton).toBeVisible();
  });
}