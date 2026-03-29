import { BasePage } from '../BasePage';
import { ConfigManager } from '../../support/config-manager';

/**
 * Page Object for the Magento 2 Luma storefront login page.
 */
export class LoginPage extends BasePage {
  private readonly emailInput = '#email';
  private readonly passwordInput = '#pass';
  private readonly submitButton = '#send2';
  private readonly errorMessage = '.message-error div';

  navigateToLogin(): void {
    const baseUrl = ConfigManager.getInstance().get('baseUrl');
    this.visit(`${baseUrl}/customer/account/login/`);
  }

  login(email: string, password: string): void {
    cy.get(this.emailInput).should('be.visible').clear().type(email);
    cy.get(this.passwordInput).clear().type(password);
    cy.get(this.submitButton).click();
    this.waitForCloudflare();
  }

  getErrorMessage(): Cypress.Chainable<string> {
    return cy.get(this.errorMessage)
      .should('be.visible')
      .invoke('text');
  }
}
