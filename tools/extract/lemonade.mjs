// Minimal client for Lemonade's OpenAI-compatible API, plus page-image preparation.
import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, basename, extname } from "node:path";
import { promisify } from "node:util";
import { Agent } from "undici";

const run = promisify(execFile);
// Loading a model and reading a page image can take many minutes before the first response byte, so
// the default 5 minute headers timeout of Node's fetch is far too short.
const dispatcher = new Agent({ headersTimeout: 0, bodyTimeout: 0, connectTimeout: 30_000 });
export const BASE_URL = process.env.LEMONADE_URL ?? "http://127.0.0.1:13305/v1";

/**
 * Converts any image ImageMagick can read (including HEIC from a phone) into a JPEG
 * with its longest edge at most maxEdge pixels, and returns it as a data URL.
 */
export async function prepareImage(path, maxEdge = 1800) {
  const dir = await mkdtemp(join(tmpdir(), "li-extract-"));
  const out = join(dir, basename(path, extname(path)) + ".jpg");
  try {
    await run("magick", [path, "-auto-orient", "-resize", `${maxEdge}x${maxEdge}>`, "-quality", "90", out]);
    return "data:image/jpeg;base64," + (await readFile(out)).toString("base64");
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}

export async function listModels() {
  const res = await fetch(`${BASE_URL}/models`);
  return (await res.json()).data;
}

/** One chat completion with an image, constrained to a JSON schema. Returns parsed JSON plus timing. */
export async function extractJson({ model, prompt, imageUrl, schema, maxTokens = 8000 }) {
  const started = Date.now();
  const res = await fetch(`${BASE_URL}/chat/completions`, {
    dispatcher,
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      model,
      temperature: 0,
      max_tokens: maxTokens,
      response_format: { type: "json_schema", json_schema: { name: "page", strict: true, schema } },
      // Transcription needs no reasoning. Models which think by default can burn the whole token budget on
      // it and return nothing, so switch it off (ignored by models without a thinking mode).
      chat_template_kwargs: { enable_thinking: false },
      messages: [{ role: "user", content: [
        { type: "text", text: prompt },
        { type: "image_url", image_url: { url: imageUrl } },
      ] }],
    }),
  });
  const body = await res.json();
  const seconds = (Date.now() - started) / 1000;
  if (!res.ok) throw new Error(`Lemonade ${res.status}: ${JSON.stringify(body).slice(0, 500)}`);
  const choice = body.choices?.[0];
  const text = choice?.message?.content ?? "";
  const reasoningChars = (choice?.message?.reasoning_content ?? choice?.message?.reasoning ?? "").length;
  let json;
  try { json = JSON.parse(text); } catch { json = undefined; }
  return { json, text, seconds, usage: body.usage, finishReason: choice?.finish_reason, reasoningChars };
}
