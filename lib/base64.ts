/**
 * Base64 + gzip helpers built on web standards only (atob/btoa, Compression Streams),
 * so the same code runs in the browser and in the Worker.
 */

export function encodeBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function decodeBase64(s: string): Uint8Array<ArrayBuffer> {
  const binary = atob(s);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

async function pipeBytes(
  input: Uint8Array<ArrayBuffer>,
  transform: CompressionStream | DecompressionStream,
): Promise<Uint8Array> {
  const stream = new Blob([input]).stream().pipeThrough(transform);
  return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** JSON -> gzip -> base64 -> URI-encoded. */
export async function encodeArmyJsonGzipBase64<T>(army: T): Promise<string> {
  const bytes = new TextEncoder().encode(JSON.stringify(army));
  const compressed = await pipeBytes(bytes, new CompressionStream("gzip"));
  return encodeURIComponent(encodeBase64(compressed));
}

/** Inverse of encodeArmyJsonGzipBase64, returning the JSON text. */
export async function decodeBase64Gzip(encoded: string): Promise<string> {
  const zipped = decodeBase64(decodeURIComponent(encoded));
  const bytes = await pipeBytes(zipped, new DecompressionStream("gzip"));
  return new TextDecoder().decode(bytes);
}

export async function decodeBase64GzipJson<T>(encoded: string): Promise<T> {
  return JSON.parse(await decodeBase64Gzip(encoded)) as T;
}
