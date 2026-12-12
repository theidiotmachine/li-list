# Legions Imperialis List Builder

A list builder for Legions Imperialis. Runs on Cloudflare Workers: a [Hono](https://hono.dev) app that
server-renders Preact pages, hydrates the interactive "islands" in the browser, and stores accounts and
shared armies in Workers KV.

## Layout

- `worker/` – the Worker: router (`index.tsx`), API (`api.ts`), HTML layout
- `routes/` – page components (and the PDF export handlers), wired up in `worker/index.tsx`
- `islands/` – components hydrated in the browser (registered in `islands/registry.ts`)
- `client/` – browser entry point and Tailwind input
- `server/` – KV storage and JWT helpers
- `game/`, `components/`, `state/`, `storage/` – the app itself
- `public/` – static assets (`public/build/` is generated)

## Develop

```
npm install
echo "JWT_SECRET=some-long-random-string" > .dev.vars
npm run dev
```

This builds the client bundle and CSS, watches them, and runs `wrangler dev` (with a local KV).
Type check with `npm run check`.

## Deploy

One-off setup:

```
npx wrangler login
npx wrangler secret put JWT_SECRET   # a long random string; needed before logins work
```

Then `npm run deploy` (builds, then `wrangler deploy`). On first deploy wrangler provisions the `KV` namespace
declared in `wrangler.jsonc`.

Alternatively connect the GitHub repo in the Cloudflare dashboard (Workers & Pages → Create → Import a
repository) with build command `npm run build` and deploy command `npx wrangler deploy`, and every push to
`main` deploys.
