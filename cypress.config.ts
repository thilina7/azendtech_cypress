import { defineConfig } from 'cypress';
import createBundler from '@bahmutov/cypress-esbuild-preprocessor';
import { addCucumberPreprocessorPlugin } from '@badeball/cypress-cucumber-preprocessor';
import { createEsbuildPlugin } from '@badeball/cypress-cucumber-preprocessor/esbuild';
import * as path from 'path';
import * as fs from 'fs';

const COOKIES_FILE = path.resolve(process.cwd(), 'test-data', 'cf-cookies.json');

/**
 * Read Cloudflare cookies from the file exported by the setup script.
 * No browser is launched here — just reads the JSON file.
 */
function getCachedCookies(): any[] {
  if (fs.existsSync(COOKIES_FILE)) {
    return JSON.parse(fs.readFileSync(COOKIES_FILE, 'utf-8'));
  }
  return [];
}

export default defineConfig({
  e2e: {
    baseUrl: 'https://magento2-demo.magebit.com',
    specPattern: 'features/**/*.feature',
    supportFile: 'src/support/e2e.ts',
    fixturesFolder: 'test-data',
    defaultCommandTimeout: 30000,
    pageLoadTimeout: 120000,
    viewportWidth: 1920,
    viewportHeight: 1080,
    chromeWebSecurity: false,
    experimentalMemoryManagement: true,
    video: true,
    screenshotOnRunFailure: true,
    retries: {
      runMode: 1,
      openMode: 0,
    },
    env: {
      adminUrl: 'https://magento2-demo.magebit.com/admin',
      adminUsername: 'magebit',
      adminPassword: 'Demo123',
    },
    async setupNodeEvents(on, config) {
      await addCucumberPreprocessorPlugin(on, config);
      on(
        'file:preprocessor',
        createBundler({ plugins: [createEsbuildPlugin(config)] }),
      );

      // Task just reads the cookie file — no browser launch
      on('task', {
        getCloudfareCookies() {
          return getCachedCookies();
        },
      });

      on('before:browser:launch', (browser, launchOptions) => {
        if (browser.family === 'chromium') {
          launchOptions.args.push('--disable-blink-features=AutomationControlled');
          launchOptions.args.push('--disable-features=IsolateOrigins,site-per-process');
          launchOptions.args.push('--disable-site-isolation-trials');
          launchOptions.args.push('--disable-notifications');
          launchOptions.args.push('--no-default-browser-check');
          const idx = launchOptions.args.indexOf('--enable-automation');
          if (idx !== -1) launchOptions.args.splice(idx, 1);
        }
        return launchOptions;
      });

      return config;
    },
  },
});
