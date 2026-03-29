import { BasePage } from '../BasePage';

/**
 * Page Object for the Magento 2 admin Orders grid page.
 */
export class OrdersGridPage extends BasePage {
  isGridLoaded(): void {
    cy.title().should('contain', 'Orders');
    cy.get('.admin__data-grid-wrap, table thead', { timeout: 30000 })
      .first()
      .should('be.visible');
  }

  getColumnHeaders(): Cypress.Chainable<string[]> {
    cy.get('.admin__data-grid-wrap table thead th:visible', { timeout: 30000 })
      .first()
      .should('be.visible');

    return cy.get('.admin__data-grid-wrap table thead th')
      .then(($headers) => {
        return Cypress._.map($headers, (el) => el.textContent?.trim() ?? '')
          .filter((text) => text.length > 0);
      });
  }

  getRowCount(): Cypress.Chainable<number> {
    cy.get('table thead', { timeout: 30000 }).should('be.visible');
    return cy.get('table tbody tr').its('length');
  }
}
