/// <reference types="cypress" />

declare namespace Cypress {
  interface Chainable {
    storefrontLogin(email: string, password: string): Chainable<void>;
    adminLogin(username: string, password: string): Chainable<void>;
    waitForCloudflare(): Chainable<void>;
    clearCart(): Chainable<void>;
  }
}

Cypress.Commands.add('waitForCloudflare', () => {
  cy.title({ timeout: 10000 }).then((title) => {
    if (title.includes('Just a moment')) {
      cy.title({ timeout: 120000 }).should('not.contain', 'Just a moment');
    }
  });
});

Cypress.Commands.add('storefrontLogin', (email: string, password: string) => {
  cy.visit('/customer/account/login/', { failOnStatusCode: false });
  cy.waitForCloudflare();
  cy.get('#email').should('be.visible').clear().type(email);
  cy.get('#pass').clear().type(password);
  cy.get('#send2').click();
  cy.waitForCloudflare();
});

Cypress.Commands.add('adminLogin', (username: string, password: string) => {
  const adminUrl = Cypress.env('adminUrl');
  cy.visit(adminUrl, { failOnStatusCode: false });
  cy.waitForCloudflare();
  cy.get('body').then(($body) => {
    if ($body.find('#username').length > 0) {
      cy.get('#username').clear().type(username);
      cy.get('#login').clear().type(password);
      cy.get('.action-login').click();
      cy.waitForCloudflare();
    }
  });
});

Cypress.Commands.add('clearCart', () => {
  cy.visit('/checkout/cart/', { failOnStatusCode: false });
  cy.waitForCloudflare();
  cy.get('body').then(($body) => {
    const removeButtons = $body.find('a.action.action-delete');
    if (removeButtons.length > 0) {
      cy.get('a.action.action-delete').each(($btn) => {
        cy.wrap($btn).click();
        cy.waitForCloudflare();
      });
    }
  });
});
