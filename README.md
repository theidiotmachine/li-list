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

## Extracting stats from photographs

`tools/extract` reads photographs of the printed books with a local vision model served by
[Lemonade](https://lemonade-server.ai) (OpenAI-compatible, default `http://127.0.0.1:13305/v1`).
The model only transcribes table cells verbatim; `parse.mjs` turns them into numbers and traits.
Keep the photos outside the repo. Name each one `<book>-p<page>`, e.g. `rbv1-p52.HEIC`, so a result
file (named after its photo) says where in the book it came from. Books so far: `rbv1` is the Rule Book v1,
`liber` is the Liber Strategia (a v1.5 rulebook).

```sh
node tools/extract/run.mjs --model Qwen4-35B-A3B-GGUF --out /tmp/results page1.HEIC page2.HEIC
npm run extract:score -- /tmp/results            # check a reading against the data already in the repo
node tools/extract/compare.mjs /tmp/results ModelA ModelB   # where two models disagree
npm run extract:emit -- /tmp/results ModelA ModelB          # new weapons as TypeScript, agreed vs REVIEW
```

Run two models and only trust what they agree on. Dedicated OCR models (GLM-OCR, PaddleOCR-VL) run
under llama.cpp and read single tables well, but GLM-OCR stops after the first table on a page.
