import { BasePage } from '../BasePage';

/**
 * Page Object for the Magento 2 Luma storefront search results page.
 */
export class SearchResultsPage extends BasePage {
  private readonly searchInput = '#search';
  private readonly resultsList = '.search.results ol.products li.product-item';
  private readonly productLink = 'a.product-item-link';
  private readonly noResultsMessage = '.message.notice div';

  searchFor(term: string): void {
    cy.get(this.searchInput).first().clear().type(`${term}{enter}`);
    this.waitForPageReady();
    this.waitForCloudflare();
  }

  getResultCount(): Cypress.Chainable<number> {
    return cy.get(this.resultsList).its('length');
  }

  clickProduct(productName: string): void {
    cy.contains(this.productLink, productName).first().click();
    this.waitForPageReady();
    this.waitForCloudflare();
  }

  isNoResultsDisplayed(): Cypress.Chainable<boolean> {
    return cy.get('body').then(($body) => {
      return $body.find(this.noResultsMessage).length > 0;
    });
  }
}
