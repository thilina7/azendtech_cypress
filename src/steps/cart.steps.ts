import { Given, When, Then } from '@badeball/cypress-cucumber-preprocessor';
import { SearchResultsPage } from '../pages/storefront/SearchResultsPage';
import { ProductDetailPage } from '../pages/storefront/ProductDetailPage';
import { CartPage } from '../pages/storefront/CartPage';
import { Logger } from '../support/logger';
import { scenarioContext } from '../support/world';

const searchResultsPage = new SearchResultsPage();
const productDetailPage = new ProductDetailPage();
const cartPage = new CartPage();

Given('I have added {string} to the cart', function (productName: string) {
  Logger.info(`Adding "${productName}" to cart via search`);
  cy.visit('/', { failOnStatusCode: false });
  cy.waitForCloudflare();
  searchResultsPage.searchFor(productName);
  searchResultsPage.clickProduct(productName);
  productDetailPage.addToCart();
  scenarioContext.addedProductName = productName;
});

When('I navigate to the shopping cart', function () {
  Logger.info('Navigating to shopping cart');
  cartPage.navigateToCart();
});

Then('I should see {string} in the cart', function (expectedProduct: string) {
  cartPage.getCartItemNames().should('satisfy', (names: string[]) =>
    names.some((name) => name.includes(expectedProduct)),
  );
});

Then('the quantity should be {int}', function (expectedQty: number) {
  const productName = scenarioContext.addedProductName!;
  cartPage.getItemQuantity(productName).should('eq', expectedQty);
});

Given('I have a product in the cart', function () {
  cy.fixture('products.json').then((productData) => {
    cy.visit('/', { failOnStatusCode: false });
    cy.waitForCloudflare();
    searchResultsPage.searchFor(productData.searchTerm);
    searchResultsPage.clickProduct(productData.productName);
    productDetailPage.addToCart();
    scenarioContext.addedProductName = productData.productName;
    cartPage.navigateToCart();
  });
});

When('I update the quantity to {int}', function (qty: number) {
  Logger.info(`Updating quantity to ${qty} for: ${scenarioContext.addedProductName}`);
  cartPage.updateItemQuantity(scenarioContext.addedProductName!, qty);
});

When('I submit the cart update', function () {
  cartPage.submitCartUpdate();
});

Then('the quantity should be updated to {int}', function (expectedQty: number) {
  cartPage.getItemQuantity(scenarioContext.addedProductName!).should('eq', expectedQty);
});

When('I remove the product from the cart', function () {
  Logger.info(`Removing product from cart: ${scenarioContext.addedProductName}`);
  cartPage.removeItem(scenarioContext.addedProductName!);
});

Then('the cart should be empty', function () {
  cartPage.getCartItemNames().then((names) => {
    const productName = scenarioContext.addedProductName!;
    const found = names.some((name: string) => name.includes(productName));
    expect(found).to.be.false;
  });
});

Then('I should see an empty cart message', function () {
  cartPage.getCartItemNames().then((names) => {
    expect(names.length).to.eq(0);
  });
});
