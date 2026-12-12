#!/usr/bin/env node
// Usage: node tools/extract/run.mjs --model <id> --out <dir> <image...>
// Writes <dir>/<model>/<image-name>.json for each page, with timing and the model's transcription.
import { mkdir, writeFile } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { parseArgs } from "node:util";
import { extractJson, prepareImage } from "./lemonade.mjs";
import { PAGE_SCHEMA, PROMPT, unprefix } from "./schema.mjs";

const { values, positionals } = parseArgs({
  options: { model: { type: "string" }, out: { type: "string" }, "max-edge": { type: "string", default: "1800" } },
  allowPositionals: true,
});
if (!values.model || !values.out || positionals.length == 0) {
  console.error("Usage: run.mjs --model <id> --out <dir> [--max-edge 1800] <image...>");
  process.exit(2);
}
const outDir = join(values.out, values.model);
await mkdir(outDir, { recursive: true });

for (const image of positionals) {
  const name = basename(image, extname(image));
  process.stderr.write(`${values.model}  ${name} ... `);
  const imageUrl = await prepareImage(image, Number(values["max-edge"]));
  const result = await extractJson({ model: values.model, prompt: PROMPT, imageUrl, schema: PAGE_SCHEMA });
  if (result.json) result.json = unprefix(result.json);
  await writeFile(join(outDir, name + ".json"), JSON.stringify({ model: values.model, image: name, ...result }, null, 1));
  process.stderr.write(`${result.seconds.toFixed(0)}s, ${result.usage?.completion_tokens ?? "?"} tokens${result.json ? "" : "  (INVALID JSON)"}\n`);
}
