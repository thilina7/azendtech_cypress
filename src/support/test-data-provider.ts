import { UserTestData, ProductTestData, AdminCredentials } from '../types/index';

export class TestDataProvider {
  static generateDynamicEmail(prefix: string = 'testuser'): string {
    return `${prefix}_${Date.now()}@test.com`;
  }

  static getUserData(): Cypress.Chainable<UserTestData> {
    return cy.fixture('users.json') as Cypress.Chainable<UserTestData>;
  }

  static getProductData(): Cypress.Chainable<ProductTestData> {
    return cy.fixture('products.json') as Cypress.Chainable<ProductTestData>;
  }

  static getAdminCredentials(): Cypress.Chainable<AdminCredentials> {
    return cy.fixture('admin-credentials.json') as Cypress.Chainable<AdminCredentials>;
  }
}
