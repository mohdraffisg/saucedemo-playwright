/**
 * CheckoutPage.ts
 * ---------------
 * Page object for the checkout flow. SauceDemo checkout has three short
 * screens, so they are grouped in one file with one class each:
 *   1. CheckoutInfoPage     - "Your Information" form   (/checkout-step-one.html)
 *   2. CheckoutOverviewPage - items, item total, tax    (/checkout-step-two.html)
 *   3. CheckoutCompletePage - order confirmation        (/checkout-complete.html)
 */
import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

/** Step 1: customer details form. */
export class CheckoutInfoPage extends BasePage {
  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly postalCodeInput: Locator;
  readonly continueButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.firstNameInput = page.getByTestId('firstName');
    this.lastNameInput = page.getByTestId('lastName');
    this.postalCodeInput = page.getByTestId('postalCode');
    this.continueButton = page.getByTestId('continue');
    this.errorMessage = page.getByTestId('error');
  }

  /** Fill first name, last name and postal code, then click Continue. */
  async fillDetailsAndContinue(firstName: string, lastName: string, postalCode: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
    await this.lastNameInput.fill(lastName);
    await this.postalCodeInput.fill(postalCode);
    await this.continueButton.click();
  }
}

/** Step 2: order overview with item total, tax and total. */
export class CheckoutOverviewPage extends BasePage {
  readonly itemNames: Locator;
  readonly itemPrices: Locator;
  readonly itemTotalLabel: Locator; // e.g. "Item total: $45.98"
  readonly taxLabel: Locator;       // e.g. "Tax: $3.68"
  readonly totalLabel: Locator;     // e.g. "Total: $49.66"
  readonly finishButton: Locator;

  constructor(page: Page) {
    super(page);
    this.itemNames = page.getByTestId('inventory-item-name');
    this.itemPrices = page.getByTestId('inventory-item-price');
    this.itemTotalLabel = page.getByTestId('subtotal-label');
    this.taxLabel = page.getByTestId('tax-label');
    this.totalLabel = page.getByTestId('total-label');
    this.finishButton = page.getByTestId('finish');
  }

  /** Click Finish to place the order. */
  async finish(): Promise<void> {
    await this.finishButton.click();
  }
}

/** Step 3: order confirmation. */
export class CheckoutCompletePage extends BasePage {
  readonly completeHeader: Locator;

  constructor(page: Page) {
    super(page);
    this.completeHeader = page.getByTestId('complete-header');
  }
}
