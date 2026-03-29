import { BasePage } from '../BasePage';
import { ConfigManager } from '../../support/config-manager';
import { RegistrationData } from '../../types/index';

/**
 * Page Object for the Magento 2 Luma storefront registration page.
 * Encapsulates all selectors and interactions for customer account creation.
 */
export class RegistrationPage extends BasePage {
  private readonly firstNameInput = '#firstname';
  private readonly lastNameInput = '#lastname';
  private readonly emailInput = '#email_address';
  private readonly passwordInput = '#password';
  private readonly confirmPasswordInput = '#password-confirmation';
  private readonly submitButton = 'button[title="Create an Account"]';
  private readonly successMessage = '.message-success';
  private readonly errorMessage = '.message-error';

  private lastEmail: string = '';

  navigateToRegistration(): void {
    const baseUrl = ConfigManager.getInstance().get('baseUrl');
    this.visit(`${baseUrl}/customer/account/create/`);
  }

  fillRegistrationForm(data: RegistrationData): void {
    this.lastEmail = data.email;
    cy.get(this.firstNameInput).clear().type(data.firstName);
    cy.get(this.lastNameInput).clear().type(data.lastName);
    cy.get(this.emailInput).clear().type(data.email);
    cy.get(this.passwordInput).clear().type(data.password);
    cy.get(this.confirmPasswordInput).clear().type(data.confirmPassword);
  }

  submitRegistration(): void {
    cy.get(this.submitButton).click();
    this.waitForCloudflare();

    // Check for "Invalid Form Key" error and retry if needed
    cy.get('body').then(($body) => {
      if ($body.text().includes('Invalid Form Key')) {
        const baseUrl = ConfigManager.getInstance().get('baseUrl');
        const retryEmail = `retry_${Date.now()}@test.com`;
        this.lastEmail = retryEmail;

        this.visit(`${baseUrl}/customer/account/create/`);
        cy.get(this.firstNameInput).clear().type('Test');
        cy.get(this.lastNameInput).clear().type('User');
        cy.get(this.emailInput).clear().type(retryEmail);
        cy.get(this.passwordInput).clear().type('TestPass123!');
        cy.get(this.confirmPasswordInput).clear().type('TestPass123!');
        cy.get(this.submitButton).click();
        this.waitForCloudflare();
      }
    });
  }

  getLastRegisteredEmail(): string {
    return this.lastEmail;
  }

  getSuccessMessage(): Cypress.Chainable<string> {
    return cy.get(this.successMessage, { timeout: 60000 })
      .first()
      .should('be.visible')
      .invoke('text')
      .then((text) => text.trim());
  }

  getErrorMessage(): Cypress.Chainable<string> {
    return cy.get(this.errorMessage)
      .first()
      .should('be.visible')
      .invoke('text')
      .then((text) => text.trim());
  }
}
