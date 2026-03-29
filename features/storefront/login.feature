@login
Feature: User Login and Logout

  As a registered user
  I want to login and logout of the storefront
  So that I can access my account securely

  @login.1
  Scenario: Register, validate, logout, login again, validate dashboard
    Given I register a new account
    Then I should see a registration success message
    When I logout from my account
    And I login with the registered credentials
    Then I should be redirected to the account dashboard
    And I should see a welcome message on the dashboard

  @login.2
  Scenario: Login with invalid credentials
    Given I am on the login page
    When I login with invalid credentials
    Then I should see an authentication error message
