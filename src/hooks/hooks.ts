import { Before, After } from '@badeball/cypress-cucumber-preprocessor';
import { resetScenarioContext } from '../support/world';
import { Logger } from '../support/logger';

Before(() => {
  Logger.info('Scenario started');
  resetScenarioContext();
});

After(() => {
  Logger.info('Scenario finished — cleaning up sessions');

  // Logout from storefront
  cy.visit('/customer/account/logout/', { failOnStatusCode: false, timeout: 10000 })
    .then(() => {}, () => {});

  // Logout from admin
  const adminUrl = Cypress.env('adminUrl');
  if (adminUrl) {
    cy.visit(`${adminUrl}/auth/logout/`, { failOnStatusCode: false, timeout: 10000 })
      .then(() => {}, () => {});
  }
});
