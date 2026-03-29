@registration
Feature: User Registration

  As a new user
  I want to register an account on the storefront
  So that I can access my account and make purchases

  @REG.1
  Scenario: Successful registration with dynamic email
    Given I am on the registration page
    When I register with a new dynamic email
    Then I should see a registration success message

  @REG.2
  Scenario: Registration with already-used email shows error
    Given I am on the registration page
    When I register with an already used email
    Then I should see a duplicate email error message
