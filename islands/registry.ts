import type { ComponentType } from "preact";
import App from "./App.tsx";
import LoadIsland from "./LoadIsland.tsx";
import { HammerScenarioIsland } from "./HammerScenarioIsland.tsx";

// deno-lint-ignore no-explicit-any
export const islands: Record<string, ComponentType<any>> = {
  App,
  LoadIsland,
  HammerScenarioIsland,
};
