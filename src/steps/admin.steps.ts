import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { AdminLoginPage } from '../pages/admin/AdminLoginPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { OrdersGridPage } from '../pages/admin/OrdersGridPage';
import { Logger } from '../support/logger';

const adminLoginPage = new AdminLoginPage();
const adminDashboardPage = new AdminDashboardPage();
const ordersGridPage = new OrdersGridPage();

Given('I am on the admin login page', function () {
  Logger.info('Navigating to admin login page');
  adminLoginPage.navigateToAdminLogin();
});

When('I login with valid admin credentials', function () {
  Logger.info('Logging in with valid admin credentials');
  cy.fixture('admin-credentials.json').then((credentials) => {
    adminLoginPage.login(credentials.username, credentials.password);
  });
});

Then('I should be on the admin dashboard', function () {
  adminDashboardPage.isOnDashboard();
});

Given('I am logged in to the admin panel', function () {
  adminLoginPage.navigateToAdminLogin();
  cy.fixture('admin-credentials.json').then((credentials) => {
    adminLoginPage.login(credentials.username, credentials.password);
  });
  adminDashboardPage.isOnDashboard();
});

When('I navigate to the Orders section', function () {
  Logger.info('Navigating to Orders section');
  adminDashboardPage.navigateToOrders();
});

Then('I should see the orders grid', function () {
  ordersGridPage.isGridLoaded();
});

Then('the orders grid should display the expected columns', function () {
  const expectedColumns = ['ID', 'Purchase Date', 'Bill-to Name', 'Grand Total', 'Status'];

  ordersGridPage.getColumnHeaders().then((headers) => {
    Logger.info(`Orders grid columns: [${headers.join(', ')}]`);
    for (const column of expectedColumns) {
      const found = headers.some(
        (header: string) => header.toLowerCase().includes(column.toLowerCase()),
      );
      expect(found, `Expected column "${column}" in orders grid`).to.be.true;
    }
  });
});

When('I login with invalid admin credentials', function () {
  Logger.info('Attempting admin login with invalid credentials');
  adminLoginPage.login('invalid_admin', 'wrong_password');
});

Then('I should see an admin authentication error message', function () {
  adminLoginPage.getErrorMessage().should('not.be.empty');
});
