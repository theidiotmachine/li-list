import { JSX } from "preact";
import { IS_BROWSER } from "../lib/runtime.ts";

export function Button(props: JSX.HTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      disabled={!IS_BROWSER || Boolean((props as { disabled?: boolean }).disabled)}
      //class="px-2 py-1 border-gray-500 border-2 rounded bg-white hover:bg-gray-200 transition-colors"
      class=" border-gray-500 border-2"
    />
  );
}
