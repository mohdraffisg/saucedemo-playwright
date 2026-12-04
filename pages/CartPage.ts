/**
 * CartPage.ts
 * -----------
 * Page object for the "Your Cart" page (/cart.html).
 * Lists the items in the cart, removes an item, and starts checkout.
 */
import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly cartItems: Locator;
  readonly itemNames: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    super(page);
    this.cartItems = page.getByTestId('inventory-item');
    this.itemNames = page.getByTestId('inventory-item-name');
    this.checkoutButton = page.getByTestId('checkout');
  }

  /** Click "Remove" on the cart row with this product name. */
  async removeItem(productName: string): Promise<void> {
    await this.cartItems
      .filter({ has: this.page.getByText(productName, { exact: true }) })
      .getByRole('button', { name: 'Remove' })
      .click();
  }

  /** Click the "Checkout" button. */
  async checkout(): Promise<void> {
    await this.checkoutButton.click();
  }
}
