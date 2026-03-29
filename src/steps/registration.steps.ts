import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { RegistrationPage } from '../pages/storefront/RegistrationPage';
import { TestDataProvider } from '../support/test-data-provider';
import { RegistrationData } from '../types/index';
import { Logger } from '../support/logger';
import { scenarioContext } from '../support/world';

const registrationPage = new RegistrationPage();

Given('I am on the registration page', function () {
  Logger.info('Navigating to registration page');
  registrationPage.navigateToRegistration();
});

When('I register with a new dynamic email', function () {
  cy.fixture('users.json').then((userData) => {
    const dynamicEmail = TestDataProvider.generateDynamicEmail(userData.validUser.emailPrefix);
    Logger.info(`Registering new user with email: ${dynamicEmail}`);

    const registrationData: RegistrationData = {
      firstName: userData.validUser.firstName,
      lastName: userData.validUser.lastName,
      email: dynamicEmail,
      password: userData.validUser.password,
      confirmPassword: userData.validUser.password,
    };

    registrationPage.fillRegistrationForm(registrationData);
    registrationPage.submitRegistration();

    scenarioContext.registeredEmail = registrationPage.getLastRegisteredEmail() || dynamicEmail;
    Logger.info(`Registration submitted for: ${scenarioContext.registeredEmail}`);
  });
});

Then('I should see a registration success message', function () {
  registrationPage.getSuccessMessage().should('contain', 'Thank you for registering');
});

When('I register with an already used email', function () {
  Logger.info('Attempting registration with already used email: roni_cost@example.com');
  cy.fixture('users.json').then((userData) => {
    const registrationData: RegistrationData = {
      firstName: userData.validUser.firstName,
      lastName: userData.validUser.lastName,
      email: 'roni_cost@example.com',
      password: userData.validUser.password,
      confirmPassword: userData.validUser.password,
    };

    registrationPage.fillRegistrationForm(registrationData);
    registrationPage.submitRegistration();
  });
});

Then('I should see a duplicate email error message', function () {
  registrationPage.getErrorMessage()
    .should('contain', 'There is already an account with this email address');
});
