import type { ComponentType, VNode } from "preact";
import { renderToString } from "preact-render-to-string";

/**
 * Wraps a component so that it is server-rendered inside a marker element carrying its
 * props as JSON. The client bundle (client/main.tsx) finds these markers and hydrates them.
 * This replaces Fresh's island mechanism.
 */
export function island<P extends object>(name: string, Component: ComponentType<P>) {
  return function Island(props: P): VNode {
    const html = renderToString(<Component {...props} />);
    return (
      <div
        data-island={name}
        data-props={JSON.stringify(props)}
        // display: contents so the wrapper doesn't affect layout
        style="display:contents"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  };
}
