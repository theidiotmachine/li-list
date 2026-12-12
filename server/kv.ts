import { decodeBase64, encodeBase64 } from "../lib/base64.ts";
import { KVStoredArmy } from "./KVStoredArmy.ts";
import { SaveState } from "../storage/storageTypes.ts";

/*
 * Cloudflare Workers KV storage. Key layout:
 *   user:<username>                    -> StoredUser
 *   army:<uuid>                        -> KVStoredArmy (the owner is army.username)
 *   armyby:<username>:<uuid>           -> "" with metadata SaveState, for listing a user's armies
 *   loginstate:<username>              -> LoginHistoryState
 * Usernames are URI-encoded inside keys so that ':' can't be used to forge another key.
 */

// Workers' WebCrypto caps PBKDF2 at 100,000 iterations.
const PBKDF2_ITERATIONS = 100000;

type StoredUser = {
    hashedPassword: string; // base64
    salt: string; // base64
};

const u = encodeURIComponent;
const userKey = (username: string) => `user:${u(username)}`;
const armyKey = (uuid: string) => `army:${u(uuid)}`;
const armyByUserPrefix = (username: string) => `armyby:${u(username)}:`;
const loginStateKey = (username: string) => `loginstate:${u(username)}`;

async function hashPassword(password: string, salt: Uint8Array<ArrayBuffer>): Promise<Uint8Array> {
    const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits(
        { name: "PBKDF2", hash: "SHA-256", salt, iterations: PBKDF2_ITERATIONS }, key, 256);
    return new Uint8Array(bits);
}

function timingSafeEqual(a: Uint8Array, b: Uint8Array): boolean {
    if (a.length !== b.length) return false;
    let diff = 0;
    for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
    return diff === 0;
}

export async function writeNewUser(kv: KVNamespace, username: string, password: string): Promise<boolean> {
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hashedPassword = await hashPassword(password, salt);
    const user: StoredUser = { hashedPassword: encodeBase64(hashedPassword), salt: encodeBase64(salt) };
    await kv.put(userKey(username), JSON.stringify(user));
    return true;
}

export async function userExists(kv: KVNamespace, username: string): Promise<boolean> {
    return (await kv.get(userKey(username))) != null;
}

export async function verifyUser(kv: KVNamespace, username: string, password: string): Promise<boolean> {
    const user = await kv.get<StoredUser>(userKey(username), "json");
    if (user == null) {
        return false; // User does not exist
    }
    const hashedInputPassword = await hashPassword(password, decodeBase64(user.salt));
    return timingSafeEqual(hashedInputPassword, decodeBase64(user.hashedPassword));
}

export async function loadArmyKV(kv: KVNamespace, uuid: string): Promise<KVStoredArmy | undefined> {
    return (await kv.get<KVStoredArmy>(armyKey(uuid), "json")) ?? undefined;
}

export async function saveArmyKV(kv: KVNamespace, army: KVStoredArmy, username: string): Promise<boolean> {
    const existing = await loadArmyKV(kv, army.uuid);
    if (existing != undefined && existing.username != username)
        return false; // not owned

    const meta: SaveState = { uuid: army.uuid, name: army.name.slice(0, 200) };
    await kv.put(armyKey(army.uuid), JSON.stringify(army));
    await kv.put(armyByUserPrefix(army.username) + u(army.uuid), "", { metadata: meta });
    return true;
}

export async function delArmyKV(kv: KVNamespace, uuid: string, username: string) {
    const existing = await loadArmyKV(kv, uuid);
    if (existing == undefined || existing.username != username)
        return; // not found, or not the owner

    await kv.delete(armyKey(uuid));
    await kv.delete(armyByUserPrefix(username) + u(uuid));
}

export async function getArmyNamesKV(kv: KVNamespace, username: string): Promise<SaveState[]> {
    const out: SaveState[] = [];
    let cursor: string | undefined = undefined;
    do {
        const page: KVNamespaceListResult<SaveState> = await kv.list<SaveState>({ prefix: armyByUserPrefix(username), cursor });
        for (const key of page.keys) {
            if (key.metadata) out.push(key.metadata);
        }
        cursor = page.list_complete ? undefined : page.cursor;
    } while (cursor);
    return out;
}

export type LoginHistoryStateFine = {
    name: "fine"
}

export type LoginHistoryStateFailed = {
    name: "failed",
    num: number
}

export type LoginHistoryStateLocked = {
    name: "locked",
    until: number
}

export type LoginHistoryState = LoginHistoryStateFine | LoginHistoryStateFailed | LoginHistoryStateLocked;

const ONE_HOUR_MS = 1000 * 60 * 60;
const STATE_TTL_SECONDS = 60 * 60 * 24; // forget failed-login counters after a day

async function putLoginState(kv: KVNamespace, username: string, state: LoginHistoryState) {
    await kv.put(loginStateKey(username), JSON.stringify(state), { expirationTtl: STATE_TTL_SECONDS });
}

export async function getFailedLoginHistoryState(kv: KVNamespace, username: string): Promise<LoginHistoryState> {
    return (await kv.get<LoginHistoryState>(loginStateKey(username), "json")) ?? { name: "fine" };
}

export async function registerFailedLoginHistoryState(kv: KVNamespace, username: string): Promise<string> {
    const state = await getFailedLoginHistoryState(kv, username);
    if (state.name == "fine") {
        await putLoginState(kv, username, { name: "failed", num: 1 });
        return "failure";
    } else if (state.name == "failed") {
        if (state.num >= 5) {
            await putLoginState(kv, username, { name: "locked", until: Date.now() + ONE_HOUR_MS });
            return "failureandlocked";
        }
        await putLoginState(kv, username, { name: "failed", num: state.num + 1 });
        return "failure";
    } else {
        // a failed login while the account is locked extends the lock time
        await putLoginState(kv, username, { name: "locked", until: Date.now() + ONE_HOUR_MS });
        return "failureandlocked";
    }
}

export async function registerSuccessLoginHistoryState(kv: KVNamespace, username: string) {
    await kv.delete(loginStateKey(username));
}
