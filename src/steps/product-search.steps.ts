import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { SearchResultsPage } from '../pages/storefront/SearchResultsPage';
import { ProductDetailPage } from '../pages/storefront/ProductDetailPage';
import { CartPage } from '../pages/storefront/CartPage';
import { Logger } from '../support/logger';
import { scenarioContext } from '../support/world';

const searchResultsPage = new SearchResultsPage();
const productDetailPage = new ProductDetailPage();
const cartPage = new CartPage();

Given('I am on the storefront homepage', function () {
  Logger.info('Clearing cart and navigating to storefront homepage');
  cartPage.clearCart();
  cy.visit('/', { failOnStatusCode: false });
  cy.waitForCloudflare();
});

When('I search for {string}', function (term: string) {
  Logger.info(`Searching for: "${term}"`);
  searchResultsPage.searchFor(term);
});

Then('I should see search results matching {string}', function (term: string) {
  searchResultsPage.getResultCount().should('be.greaterThan', 0);
});

Given('I have search results for {string}', function (term: string) {
  cy.visit('/', { failOnStatusCode: false });
  cy.waitForCloudflare();
  searchResultsPage.searchFor(term);
});

When('I click on the product {string}', function (productName: string) {
  Logger.info(`Clicking on product: "${productName}"`);
  searchResultsPage.clickProduct(productName);
});

Then('I should be on the product detail page for {string}', function (expectedName: string) {
  productDetailPage.getProductName().should('contain', expectedName);
});

Given('I am on the product detail page for {string}', function (productName: string) {
  cy.visit('/', { failOnStatusCode: false });
  cy.waitForCloudflare();
  searchResultsPage.searchFor(productName);
  searchResultsPage.clickProduct(productName);
});

When('I add the product to the cart', function () {
  productDetailPage.getProductName().then((name) => {
    scenarioContext.addedProductName = name.trim();
    Logger.info(`Adding product to cart: "${scenarioContext.addedProductName}"`);
  });
  productDetailPage.addToCart();
});

Then('I should see a success message confirming the product was added to the cart', function () {
  productDetailPage.getSuccessMessage().should('not.be.empty');
});
