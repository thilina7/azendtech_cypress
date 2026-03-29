import { BasePage } from '../BasePage';

/**
 * Page Object for the Magento 2 Luma storefront customer account dashboard.
 */
export class DashboardPage extends BasePage {
  private readonly welcomeText = '.greet.welcome';
  private readonly pageTitle = '.page-title span';
  private readonly contactInfo = '.box-information .box-content p';
  private readonly customerMenuToggle = 'button.action.switch';
  private readonly signOutLink = 'a[href*="customer/account/logout"]';
  private readonly dashboardUrlSegment = '/customer/account';

  getWelcomeMessage(): Cypress.Chainable<string> {
    // Try header welcome text first, fall back to page title
    return cy.get('body').then(($body) => {
      if ($body.find(this.welcomeText).length > 0 && $body.find(this.welcomeText).is(':visible')) {
        return cy.get(this.welcomeText).invoke('text').then((t) => t.trim());
      }
      if ($body.find(this.contactInfo).length > 0 && $body.find(this.contactInfo).is(':visible')) {
        return cy.get(this.contactInfo).invoke('text').then((t) => t.trim());
      }
      return cy.get(this.pageTitle).should('be.visible').invoke('text').then((t) => t.trim());
    });
  }

  isOnDashboard(): void {
    this.waitForPageReady();
    cy.url().should('include', this.dashboardUrlSegment);
  }

  logout(): void {
    cy.get(this.customerMenuToggle).first().should('be.visible').click();
    cy.get(this.signOutLink).first().should('be.visible').click();
    this.waitForCloudflare();
  }
}
