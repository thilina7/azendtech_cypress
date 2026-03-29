/**
 * ConfigManager — wraps Cypress.config() and Cypress.env() for backward compatibility
 * with existing page objects that call ConfigManager.getInstance().get('baseUrl'), etc.
 */
export class ConfigManager {
  private static instance: ConfigManager;

  private constructor() {}

  static getInstance(): ConfigManager {
    if (!ConfigManager.instance) {
      ConfigManager.instance = new ConfigManager();
    }
    return ConfigManager.instance;
  }

  get(key: string): string {
    switch (key) {
      case 'baseUrl':
        return Cypress.config('baseUrl') as string;
      case 'adminUrl':
        return Cypress.env('adminUrl') as string;
      case 'adminUsername':
        return Cypress.env('adminUsername') as string;
      case 'adminPassword':
        return Cypress.env('adminPassword') as string;
      case 'timeout':
        return String(Cypress.config('defaultCommandTimeout'));
      case 'screenshotDir':
        return 'cypress/screenshots';
      case 'reportDir':
        return 'cypress/videos';
      default:
        return Cypress.env(key) ?? '';
    }
  }

  getAll(): Record<string, string> {
    return {
      baseUrl: this.get('baseUrl'),
      adminUrl: this.get('adminUrl'),
      adminUsername: this.get('adminUsername'),
      adminPassword: this.get('adminPassword'),
    };
  }
}
