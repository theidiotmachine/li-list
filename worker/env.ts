export type Env = {
  KV: KVNamespace;
  ASSETS: Fetcher;
  /** Secret used to sign auth cookies. Set with `wrangler secret put JWT_SECRET` (or in .dev.vars locally). */
  JWT_SECRET: string;
};

export type Variables = {
  /** Username from a valid auth cookie, or "" when not signed in. */
  username: string;
};

export type AppEnv = { Bindings: Env; Variables: Variables };
