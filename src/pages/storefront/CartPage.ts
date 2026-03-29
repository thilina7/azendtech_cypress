import { BasePage } from '../BasePage';
import { ConfigManager } from '../../support/config-manager';

/**
 * Page Object for the Magento 2 Luma storefront shopping cart page.
 */
export class CartPage extends BasePage {
  private readonly cartTableSelector = '#shopping-cart-table';
  private readonly cartItemRowSelector = '.cart.item';
  private readonly productNameSelector = 'td.col.item .product-item-name a';
  private readonly quantityInputSelector = 'input.input-text.qty';
  private readonly updateCartButtonSelector = 'button.action.update';
  private readonly removeItemButtonSelector = 'a.action.action-delete';
  private readonly subtotalSelector = '.cart-summary .grand.totals .price';
  private readonly emptyCartMessageSelector = '.cart-empty p';

  navigateToCart(): void {
    const baseUrl = ConfigManager.getInstance().get('baseUrl');
    this.visit(`${baseUrl}/checkout/cart/`);
  }

  clearCart(): void {
    const baseUrl = ConfigManager.getInstance().get('baseUrl');
    this.visit(`${baseUrl}/checkout/cart/`);
    cy.get('body').then(($body) => {
      const removeButtons = $body.find(this.removeItemButtonSelector);
      if (removeButtons.length > 0) {
        cy.get(this.removeItemButtonSelector).each(($btn) => {
          cy.wrap($btn).click();
          this.waitForCloudflare();
        });
      }
    });
  }

  getCartItemNames(): Cypress.Chainable<string[]> {
    // Wait for Magento JS to render cart content (AJAX loaded)
    cy.get(`${this.cartTableSelector}, .cart-empty`, { timeout: 60000 }).should('be.visible');
    return cy.get('body').then(($body) => {
      if ($body.find(this.cartTableSelector).length > 0) {
        return cy.get(`${this.cartItemRowSelector} ${this.productNameSelector}`)
          .then(($els) => Cypress._.map($els, (el) => el.textContent?.trim() ?? ''));
      }
      return cy.wrap([] as string[]);
    });
  }

  getItemQuantity(productName: string): Cypress.Chainable<number> {
    return cy.contains(this.cartItemRowSelector, productName)
      .find(this.quantityInputSelector)
      .invoke('val')
      .then((val) => parseInt(val as string, 10));
  }

  updateItemQuantity(productName: string, qty: number): void {
    cy.contains(this.cartItemRowSelector, productName)
      .find(this.quantityInputSelector)
      .clear()
      .type(qty.toString());
  }

  submitCartUpdate(): void {
    cy.get(this.updateCartButtonSelector).click();
    this.waitForPageReady();
    this.waitForCloudflare();
  }

  removeItem(productName: string): void {
    cy.contains(this.cartItemRowSelector, productName)
      .find(this.removeItemButtonSelector)
      .then(($link) => {
        const dataPost = $link.attr('data-post');
        if (!dataPost) throw new Error('Remove link missing data-post attribute');
        const postData = JSON.parse(dataPost);

        cy.get('input[name="form_key"]').first().invoke('val').then((formKey) => {
          cy.request({
            method: 'POST',
            url: postData.action,
            form: true,
            body: { ...postData.data, form_key: formKey },
          });
        });
      });
    cy.reload();
    this.waitForCloudflare();
  }

  getSubtotal(): Cypress.Chainable<string> {
    return cy.get(this.subtotalSelector).first().invoke('text').then((t) => t.trim());
  }

  isCartEmpty(): void {
    cy.get('.cart-empty, #shopping-cart-table, .cart-container', { timeout: 30000 })
      .should('exist');
    cy.get('.cart-empty').should('be.visible');
  }

  getEmptyCartMessage(): Cypress.Chainable<string> {
    return cy.get(this.emptyCartMessageSelector, { timeout: 10000 })
      .first()
      .should('be.visible')
      .invoke('text')
      .then((t) => t.trim());
  }

  getCartItemRow(productName: string): Cypress.Chainable<JQuery<HTMLElement>> {
    return cy.contains(this.cartItemRowSelector, productName);
  }
}
