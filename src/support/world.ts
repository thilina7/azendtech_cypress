import { ScenarioContext } from '../types/index';

/**
 * Simple scenario context module — replaces Cucumber World.
 * Shared state between steps within a scenario.
 */
export const scenarioContext: ScenarioContext = {};

export function resetScenarioContext(): void {
  delete scenarioContext.registeredEmail;
  delete scenarioContext.addedProductName;
  delete scenarioContext.initialCartSubtotal;
  delete scenarioContext.loginEmail;
  delete scenarioContext.loginPassword;
}
