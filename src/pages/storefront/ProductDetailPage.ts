import { BasePage } from '../BasePage';

/**
 * Page Object for the Magento 2 Luma storefront product detail page.
 */
export class ProductDetailPage extends BasePage {
  private readonly productNameSelector = '.page-title span';
  private readonly productPriceSelector = '.product-info-main .price';
  private readonly addToCartButton = '#product-addtocart-button';
  private readonly successMessageSelector = '.message-success div';

  getProductName(): Cypress.Chainable<string> {
    return cy.get(this.productNameSelector).invoke('text');
  }

  getProductPrice(): Cypress.Chainable<string> {
    return cy.get(this.productPriceSelector).first().invoke('text');
  }

  addToCart(): void {
    cy.get(this.addToCartButton).click();
    cy.get(this.successMessageSelector, { timeout: 30000 }).should('be.visible');
  }

  getSuccessMessage(): Cypress.Chainable<string> {
    return cy.get(this.successMessageSelector).invoke('text');
  }
}
