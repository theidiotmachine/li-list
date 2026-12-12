import { h, hydrate } from "preact";
import { islands } from "../islands/registry.ts";

for (const el of document.querySelectorAll<HTMLElement>("[data-island]")) {
  const Component = islands[el.dataset.island ?? ""];
  if (!Component) continue;
  const props = JSON.parse(el.dataset.props ?? "{}");
  hydrate(h(Component, props), el);
}
