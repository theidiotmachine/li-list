import { JWTPayload, jwtVerify, SignJWT } from "jose";

function keyFor(secret: string | undefined): Uint8Array {
  // Fail closed: never sign or accept tokens with a guessable default secret.
  if (!secret) throw new Error("JWT_SECRET is not configured");
  return new TextEncoder().encode(secret);
}

export async function createJWT(secret: string | undefined, payload: JWTPayload): Promise<string> {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(keyFor(secret));
}

export async function verifyJWT(secret: string | undefined, token: string | undefined): Promise<JWTPayload | undefined> {
  if (token === undefined) return undefined;
  try {
    const { payload } = await jwtVerify(token, keyFor(secret));
    return payload;
  } catch (_error) {
    return undefined;
  }
}
