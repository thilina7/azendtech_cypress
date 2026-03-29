import { BasePage } from '../BasePage';
import { ConfigManager } from '../../support/config-manager';

/**
 * Page Object for the Magento 2 admin login page.
 */
export class AdminLoginPage extends BasePage {
  private readonly usernameInput = '#username';
  private readonly passwordInput = '#login';
  private readonly submitButton = '.action-login';
  private readonly errorMessage = '.message-error div';

  navigateToAdminLogin(): void {
    const adminUrl = ConfigManager.getInstance().get('adminUrl');
    this.visit(adminUrl);
  }

  login(username: string, password: string): void {
    // Check if already logged in (no login form visible)
    cy.get('body').then(($body) => {
      if ($body.find(this.usernameInput).length > 0) {
        cy.get(this.usernameInput).clear().type(username);
        cy.get(this.passwordInput).clear().type(password);
        cy.get(this.submitButton).click();
        this.waitForCloudflare();
      }
    });
  }

  getErrorMessage(): Cypress.Chainable<string> {
    return cy.get(this.errorMessage)
      .should('be.visible')
      .invoke('text');
  }
}
