/**
 * BasePage.ts
 * -----------
 * Parent class for every page object.
 * Holds what is shared across all logged-in pages: the Playwright `page`,
 * the page title, and the header cart icon / badge.
 *
 * Rule followed in all page objects: they hold LOCATORS and ACTIONS only.
 * They never assert - assertions live in the tests, so a reader sees
 * exactly what each test checks.
 */
import { Locator, Page } from '@playwright/test';

export class BasePage {
  readonly page: Page;
  readonly pageTitle: Locator;
  readonly cartLink: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    // getByTestId() matches data-test="..." (configured in playwright.config.ts)
    this.pageTitle = page.getByTestId('title');
    this.cartLink = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  /** Click the cart icon in the header. */
  async openCart(): Promise<void> {
    await this.cartLink.click();
  }
}
