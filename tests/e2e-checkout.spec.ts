/**
 * e2e-checkout.spec.ts
 * --------------------
 * SCENARIO 2 - Full purchase journey for standard_user.
 * Tags: @Smoke @E2E
 *
 * Flow: login -> add 3 products -> open cart -> verify 3 items ->
 *       remove 1 -> verify it is gone -> checkout -> enter details ->
 *       verify 2 items, item total, 8% tax and total -> finish ->
 *       verify success message.
 *
 * Expected money values are CALCULATED here from the prices in
 * checkout.json, not copied from the screen, so the test really checks
 * the app's maths instead of comparing the app with itself.
 *
 * test.step() groups the actions so the HTML report reads like the
 * manual test case, and a failure shows exactly which step broke.
 */
import { test, expect } from '../fixtures/test-fixtures';
import data from '../test-data/checkout.json';
import { sumPrices, roundToCents, formatPrice } from '../utils/price';

test.describe('E2E checkout', { tag: ['@Smoke', '@E2E'] }, () => {
  test('E2E-01 - standard user buys 2 products and sees correct totals', async ({
    page,
    loginPage,
    inventoryPage,
    cartPage,
    checkoutInfoPage,
    checkoutOverviewPage,
    checkoutCompletePage,
  }) => {
    // Names of all 3 products, and the 2 left after removing one.
    const addedNames: string[] = data.productsToAdd.map((p) => p.name);
    const remainingProducts: string[] = data.productsToAdd.filter((p) => p.name !== data.productToRemove);
    const remainingNames = remainingProducts.map((p) => p.name);

    // Expected money values, calculated independently of the app.
    const expectedItemTotal = sumPrices(remainingProducts.map((p) => p.price));
    const expectedTax = roundToCents(expectedItemTotal * data.taxRate);
    const expectedTotal = roundToCents(expectedItemTotal + expectedTax);

    await test.step('Login as standard_user', async () => {
      await loginPage.login(data.user.username, data.user.password);
      await expect(page).toHaveURL(/\/inventory\.html$/);
    });

    await test.step('Add 3 products to the cart', async () => {
      await inventoryPage.addProductsToCart(addedNames);
      await expect(inventoryPage.cartBadge).toHaveText(String(addedNames.length));
    });

    await test.step('Open cart and verify the 3 products are listed', async () => {
      await inventoryPage.openCart();
      await expect(page).toHaveURL(/\/cart\.html$/);
      await expect(cartPage.itemNames).toHaveText(addedNames);
    });

    await test.step(`Remove "${data.productToRemove}" and verify it is gone`, async () => {
      await cartPage.removeItem(data.productToRemove);
      await expect(cartPage.itemNames).toHaveText(remainingNames);
      await expect(cartPage.cartBadge).toHaveText(String(remainingNames.length));
    });

    await test.step('Checkout and enter customer details', async () => {
      await cartPage.checkout();
      const c = data.customer;
      await checkoutInfoPage.fillDetailsAndContinue(c.firstName, c.lastName, c.postalCode);
      await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    });

    await test.step('Verify the 2 products, their prices, 8% tax and total', async () => {
      await expect(checkoutOverviewPage.itemNames).toHaveText(remainingNames);
      await expect(checkoutOverviewPage.itemPrices).toHaveText(
        remainingProducts.map((p) => formatPrice(p.price)),
      );
      await expect(checkoutOverviewPage.itemTotalLabel).toHaveText(
        `Item total: ${formatPrice(expectedItemTotal)}`,
      );
      await expect(checkoutOverviewPage.taxLabel).toHaveText(`Tax: ${formatPrice(expectedTax)}`);
      await expect(checkoutOverviewPage.totalLabel).toHaveText(`Total: ${formatPrice(expectedTotal)}`);
    });

    await test.step('Finish order and verify success message', async () => {
      await checkoutOverviewPage.finish();
      await expect(page).toHaveURL(/\/checkout-complete\.html$/);
      await expect(checkoutCompletePage.completeHeader).toHaveText(data.successHeader);
      // Cart should be emptied after a successful order.
      await expect(checkoutCompletePage.cartBadge).toBeHidden();
    });
  });
});
