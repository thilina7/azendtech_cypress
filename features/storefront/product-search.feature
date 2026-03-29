@product-search
Feature: Product Search and Cart Management

  As a storefront user
  I want to search for products, add them to cart, and manage the cart
  So that I can shop effectively

  @search.1
  Scenario: Search product, add to cart, validate cart, update quantity, remove item
    Given I am on the storefront homepage
    When I search for "backpack"
    Then I should see search results matching "backpack"
    When I click on the product "Fusion Backpack"
    Then I should be on the product detail page for "Fusion Backpack"
    When I add the product to the cart
    Then I should see a success message confirming the product was added to the cart
    When I navigate to the shopping cart
    Then I should see "Fusion Backpack" in the cart
    And the quantity should be 1
    When I update the quantity to 2
    And I submit the cart update
    Then the quantity should be updated to 2
    When I remove the product from the cart
    Then the cart should be empty
    And I should see an empty cart message
