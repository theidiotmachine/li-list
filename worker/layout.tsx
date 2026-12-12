import type { ComponentChildren } from "preact";

export function Layout(props: { children: ComponentChildren }) {
  return (
    <html lang="en" class="dark:bg-black">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, height=device-height, initial-scale=1.0" />
        <title>Legions Imperialis List Builder</title>
        <link rel="stylesheet" href="/build/styles.css" />
        <link rel="icon" type="image/png" href="/favicon.png" />
        <link rel="apple-touch-icon" type="image/png" href="/favicon.png" />
      </head>
      <body>
        {props.children}
        <script type="module" src="/build/client.js"></script>
      </body>
    </html>
  );
}
