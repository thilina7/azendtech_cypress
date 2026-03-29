import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { LoginPage } from '../pages/storefront/LoginPage';
import { DashboardPage } from '../pages/storefront/DashboardPage';
import { RegistrationPage } from '../pages/storefront/RegistrationPage';
import { TestDataProvider } from '../support/test-data-provider';
import { RegistrationData } from '../types/index';
import { Logger } from '../support/logger';
import { scenarioContext } from '../support/world';

const loginPage = new LoginPage();
const dashboardPage = new DashboardPage();
const registrationPage = new RegistrationPage();

Given('I register a new account', function () {
  Logger.info('Registering a new account for login test');
  cy.fixture('users.json').then((userData) => {
    const dynamicEmail = TestDataProvider.generateDynamicEmail(userData.validUser.emailPrefix);
    const password = userData.validUser.password;

    const registrationData: RegistrationData = {
      firstName: userData.validUser.firstName,
      lastName: userData.validUser.lastName,
      email: dynamicEmail,
      password: password,
      confirmPassword: password,
    };

    registrationPage.navigateToRegistration();
    registrationPage.fillRegistrationForm(registrationData);
    registrationPage.submitRegistration();

    scenarioContext.registeredEmail = registrationPage.getLastRegisteredEmail() || dynamicEmail;
    scenarioContext.loginEmail = scenarioContext.registeredEmail;
    scenarioContext.loginPassword = password;
  });
});

When('I logout from my account', function () {
  Logger.info('Logging out from account');
  dashboardPage.logout();
});

When('I login with the registered credentials', function () {
  Logger.info(`Logging in with registered email: ${scenarioContext.loginEmail}`);
  loginPage.navigateToLogin();
  loginPage.login(scenarioContext.loginEmail!, scenarioContext.loginPassword!);
});

Given('I am on the login page', function () {
  Logger.info('Navigating to login page');
  loginPage.navigateToLogin();
});

When('I login with invalid credentials', function () {
  Logger.info('Attempting login with invalid credentials');
  cy.fixture('users.json').then((userData) => {
    loginPage.login(userData.invalidUser.email, userData.invalidUser.password);
  });
});

Then('I should be redirected to the account dashboard', function () {
  dashboardPage.isOnDashboard();
});

Then('I should see a welcome message on the dashboard', function () {
  dashboardPage.getWelcomeMessage().should('not.be.empty');
});

Then('I should see an authentication error message', function () {
  loginPage.getErrorMessage().should('not.be.empty');
});
