import { Hono } from "hono";
import { deleteCookie, setCookie } from "hono/cookie";
import type { AppEnv } from "./env.ts";
import { createJWT } from "../server/jwt.ts";
import {
  delArmyKV,
  getArmyNamesKV,
  getFailedLoginHistoryState,
  loadArmyKV,
  registerFailedLoginHistoryState,
  registerSuccessLoginHistoryState,
  saveArmyKV,
  userExists,
  verifyUser,
  writeNewUser,
} from "../server/kv.ts";
import type { KVStoredArmy } from "../server/KVStoredArmy.ts";

export const api = new Hono<AppEnv>();

// ---- login / signup / logout (HTML form posts that redirect) ----

async function loginFailure(redirect: string, error: string) {
  //wait for a bit to prevent brute force attacks
  await new Promise((resolve) => setTimeout(resolve, 1000));
  return new Response(null, {
    status: 303,
    headers: { location: "/login?redirect=" + redirect + "&failed=" + error },
  });
}

api.post("/api/login", async (c) => {
  const form = await c.req.formData();
  const redirect = (form.get("redirect") as string | null) ?? "/";
  const username = form.get("username");
  if (username == null || typeof username != "string") {
    return await loginFailure(redirect, "nousername");
  }

  const kv = c.env.KV;
  const flhs = await getFailedLoginHistoryState(kv, username);
  if (flhs.name == "locked" && Date.now() < flhs.until) {
    return await loginFailure(redirect, "locked");
  }

  const password = form.get("password");
  if (password == null || typeof password != "string") {
    return await loginFailure(redirect, "nopassword");
  }

  if (await verifyUser(kv, username, password)) {
    await registerSuccessLoginHistoryState(kv, username);
    const uuid = crypto.randomUUID(); //I'm not sure if JWTs have randomness, so put this in
    const jwt = await createJWT(c.env.JWT_SECRET, { username, uuid });
    setCookie(c, "auth", jwt, { maxAge: 3600, sameSite: "Lax", secure: true, httpOnly: true, path: "/" });
    return c.redirect(redirect, 303);
  }
  return await loginFailure(redirect, await registerFailedLoginHistoryState(kv, username));
});

api.post("/api/signup", async (c) => {
  const form = await c.req.formData();
  const redirect = (form.get("redirect") as string | null) ?? "/";
  const failure = (error: string) => c.redirect("/signup?redirect=" + redirect + "&failed=" + error, 303);

  const username = form.get("username");
  if (username == null || typeof username != "string") return failure("nousername");
  if (await userExists(c.env.KV, username)) return failure("conflict");

  const password = form.get("password");
  if (password == null || typeof password != "string") return failure("nopassword");

  if (!(await writeNewUser(c.env.KV, username, password))) return failure("failure");
  return c.redirect("/login?redirect=" + redirect, 303);
});

api.get("/logout", (c) => {
  deleteCookie(c, "auth", { path: "/", secure: true });
  return c.redirect(c.req.query("redirect") ?? "/", 303);
});

// ---- data API (the auth middleware has already rejected anonymous callers where needed) ----

api.get("/api/data/armies-for-user", async (c) => {
  const username = c.get("username");
  if (!username) return new Response("Not signed in", { status: 401 });
  return c.json(await getArmyNamesKV(c.env.KV, username));
});

api.get("/api/data/armies/:aid", async (c) => {
  const army = await loadArmyKV(c.env.KV, c.req.param("aid"));
  if (army === undefined) return new Response("No army", { status: 400 });
  return c.json(army);
});

api.put("/api/data/armies/:aid", async (c) => {
  const storedArmy: KVStoredArmy | null = await c.req.json();
  if (storedArmy === null) return new Response("No army", { status: 400 });
  storedArmy.username = c.get("username");
  if (await saveArmyKV(c.env.KV, storedArmy, c.get("username"))) return new Response("OK", { status: 200 });
  return new Response("Couldn't write", { status: 500 });
});

api.delete("/api/data/armies/:aid", async (c) => {
  await delArmyKV(c.env.KV, c.req.param("aid"), c.get("username"));
  return new Response("OK", { status: 200 });
});
