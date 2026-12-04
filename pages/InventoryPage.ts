/**
 * InventoryPage.ts
 * ----------------
 * Page object for the "Products" page shown after login (/inventory.html).
 * Lets a test find a product card by its visible name and add it to the cart.
 */
import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class InventoryPage extends BasePage {
  readonly inventoryItems: Locator;

  constructor(page: Page) {
    super(page);
    this.inventoryItems = page.getByTestId('inventory-item');
  }

  /**
   * Return the product card whose name matches exactly.
   * We filter by visible product name rather than by an id like
   * "add-to-cart-sauce-labs-backpack", so the test data stays human-readable.
   */
  productCard(productName: string): Locator {
    return this.inventoryItems.filter({
      has: this.page.getByText(productName, { exact: true }),
    });
  }

  /** Click "Add to cart" inside the matching product card. */
  async addToCart(productName: string): Promise<void> {
    await this.productCard(productName).getByRole('button', { name: 'Add to cart' }).click();
  }

  /** Add several products, one after another. */
  async addProductsToCart(productNames: string[]): Promise<void> {
    for (const name of productNames) {
      await this.addToCart(name);
    }
  }
}
