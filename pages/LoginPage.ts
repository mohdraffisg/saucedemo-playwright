/**
 * LoginPage.ts
 * ------------
 * Page object for the login screen (https://www.saucedemo.com/).
 * Exposes the username/password fields, login button and error banner,
 * plus a login() action used by both test files.
 */
import { Locator, Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly errorMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.usernameInput = page.getByTestId('username');
    this.passwordInput = page.getByTestId('password');
    this.loginButton = page.getByTestId('login-button');
    this.errorMessage = page.getByTestId('error');
  }

  /** Open the login page (baseURL comes from playwright.config.ts). */
  async open(): Promise<void> {
    await this.page.goto('/');
  }

  /**
   * Fill the credentials and submit.
   * fill('') is allowed on purpose, so negative tests can leave a field empty.
   */
  async login(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}
