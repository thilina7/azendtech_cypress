import { Logger } from '../support/logger';

/**
 * Base class for all Page Objects.
 * Injects Cloudflare cookies from the cached file before visiting pages.
 */
export class BasePage {
  visit(path: string): void {
    Logger.info(`Navigating to: ${path}`);

    // Inject cached Cloudflare cookies before visiting
    cy.task('getCloudfareCookies').then((cookies: any) => {
      (cookies as any[]).forEach((cookie) => {
        if (cookie.name && cookie.value && cookie.domain) {
          cy.setCookie(cookie.name, cookie.value, {
            domain: cookie.domain,
            path: cookie.path || '/',
            secure: cookie.secure || false,
            httpOnly: cookie.httpOnly || false,
            sameSite: cookie.sameSite || 'no_restriction',
            ...(cookie.expiry ? { expiry: cookie.expiry } : {}),
          });
        }
      });
    });

    cy.visit(path, { failOnStatusCode: false });
    this.waitForCloudflare();
  }

  waitForCloudflare(): void {
    cy.title({ timeout: 10000 }).then((title) => {
      if (title.includes('Just a moment')) {
        cy.title({ timeout: 120000 }).should('not.contain', 'Just a moment');
      }
    });
  }

  waitForPageReady(): void {
    cy.document().its('readyState').should('eq', 'complete');
  }

  getTitle(): Cypress.Chainable<string> {
    return cy.title();
  }

  getUrl(): Cypress.Chainable<string> {
    return cy.url();
  }
}
