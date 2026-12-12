import { type Context, Hono } from "hono";
import { getCookie } from "hono/cookie";
import { renderToStringAsync } from "preact-render-to-string";
import type { ComponentChildren } from "preact";
import type { AppEnv } from "./env.ts";
import { Layout } from "./layout.tsx";
import { api } from "./api.ts";
import { verifyJWT } from "../server/jwt.ts";
import type { PageProps } from "../lib/pageProps.ts";

import Home from "../routes/index.tsx";
import About from "../routes/about.tsx";
import Hammer from "../routes/hammer.tsx";
import Hello from "../routes/hello.tsx";
import Load from "../routes/load.tsx";
import Login, { getData as loginData } from "../routes/login.tsx";
import Signup, { getData as signupData } from "../routes/signup.tsx";
import QR from "../routes/qr.tsx";
import Unit from "../routes/unit/[unitid].tsx";
import Error404 from "../routes/_404.tsx";
import * as exportPdf from "../routes/export.tsx";
import * as cheatsheet from "../routes/cheatsheet.tsx";

const app = new Hono<AppEnv>();

// Sets `username` from a valid auth cookie ("" otherwise), and forbids anonymous access
// to the data API (except reading armies, which is public by uuid).
app.use("*", async (c, next) => {
  const path = c.req.path;
  const isData = path.startsWith("/api/data");
  const notSignedIn = () => new Response("Not signed in", { status: 401 });

  c.set("username", "");
  const payload = await verifyJWT(c.env.JWT_SECRET, getCookie(c, "auth"));
  const username = payload?.username;
  if (typeof username == "string") {
    c.set("username", username);
  } else if (isData && !(c.req.method == "GET" && path.startsWith("/api/data/armies"))) {
    return notSignedIn();
  } else if (isData && c.req.header("cookie")?.includes("auth=")) {
    // a cookie was presented but it isn't valid
    return notSignedIn();
  }
  await next();
});

app.route("/", api);

async function page(c: Context<AppEnv>, body: ComponentChildren, status: 200 | 404 = 200) {
  const html = await renderToStringAsync(<Layout>{body}</Layout>);
  return c.html("<!DOCTYPE html>" + html, status);
}

function props<T>(c: Context<AppEnv>, data: T): PageProps<T> {
  return { url: new URL(c.req.url), params: c.req.param(), data };
}

const userData = (username: string) => ({ isLoggedIn: username != "", username });

app.get("/", (c) => page(c, <Home {...props(c, userData(c.get("username")))} />));
app.get("/load", (c) => page(c, <Load {...props(c, userData(c.get("username")))} />));
app.get("/about", (c) => page(c, <About />));
app.get("/hammer", (c) => page(c, <Hammer {...props(c, undefined)} />));
app.get("/unit/:unitid", (c) => page(c, <Unit {...props(c, undefined)} />));
app.get("/qr", (c) => page(c, <QR {...props(c, undefined)} />));
app.get("/hello", (c) => {
  const username = c.get("username");
  return page(c, <Hello {...props(c, { isAllowed: username != "", username })} />);
});
app.get("/login", (c) => page(c, <Login {...props(c, loginData(new URL(c.req.url)))} />));
app.get("/signup", (c) => page(c, <Signup {...props(c, signupData(new URL(c.req.url)))} />));

app.get("/export", (c) => exportPdf.handle(c.req.raw, c.env));
app.get("/cheatsheet", (c) => cheatsheet.handle(c.req.raw, c.env));

app.notFound((c) => page(c, <Error404 />, 404));

export default app;
