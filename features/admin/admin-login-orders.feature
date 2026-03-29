@admin
Feature: Admin Panel Login and Orders Grid

  As an admin user
  I want to login to the admin panel and view orders
  So that I can manage the store operations

  @admin.1
  Scenario: Login to admin, navigate to Orders, validate orders grid
    Given I am on the admin login page
    When I login with valid admin credentials
    Then I should be on the admin dashboard
    When I navigate to the Orders section
    Then I should see the orders grid
    And the orders grid should display the expected columns

  @admin.2
  Scenario: Admin login with invalid credentials
    Given I am on the admin login page
    When I login with invalid admin credentials
    Then I should see an admin authentication error message
