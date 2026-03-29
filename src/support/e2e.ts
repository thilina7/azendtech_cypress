// Cypress support entry point
// Import custom commands
import './commands';

// Import cypress-real-events for native click simulation (Cloudflare bypass)
import 'cypress-real-events';

// Ignore uncaught exceptions from Magento's KnockoutJS (block-loader, etc.)
Cypress.on('uncaught:exception', (err) => {
  // Magento's KnockoutJS throws these errors during page transitions — safe to ignore
  if (err.message.includes('Cannot read properties of undefined') && err.stack?.includes('block-loader')) {
    return false;
  }
  if (err.message.includes('blockLoader')) {
    return false;
  }
  // Let other errors fail the test
  return true;
});

// Hooks are auto-loaded by cypress-cucumber-preprocessor via step definition paths
