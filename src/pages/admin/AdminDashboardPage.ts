import { BasePage } from '../BasePage';

/**
 * Page Object for the Magento 2 admin dashboard page.
 */
export class AdminDashboardPage extends BasePage {
  isOnDashboard(): void {
    this.waitForPageReady();
    this.dismissAllPopups();
    cy.title().should('contain', 'Dashboard');
  }

  dismissAllPopups(): void {
    // Wait for Magento admin JS to render, then aggressively close all popups
    cy.wait(3000);

    // Try to close any visible modal popups using JavaScript
    cy.window().then((win) => {
      // Close modals via Magento's RequireJS modal widget
      const modals = win.document.querySelectorAll('.modal-popup._show .action-close');
      modals.forEach((btn: any) => btn.click());
    });

    // Wait briefly for modals to close
    cy.wait(1000);
  }

  navigateToOrders(): void {
    this.dismissAllPopups();

    // Use JavaScript to click the Sales > Orders menu directly
    // This avoids hover/visibility issues with Cypress
    cy.window().then((win) => {
      const ordersLink = win.document.querySelector('a[href*="sales/order/index"]') as HTMLAnchorElement;
      if (ordersLink) {
        ordersLink.click();
      } else {
        // Fallback: expand Sales menu first, then click Orders
        const salesMenu = win.document.querySelector('#menu-magento-sales-sales > a') as HTMLAnchorElement;
        if (salesMenu) salesMenu.click();
      }
    });

    // Wait for the orders page to load
    cy.url({ timeout: 60000 }).should('contain', 'sales/order');
    this.waitForCloudflare();
  }
}
