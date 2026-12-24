import { drizzle } from "drizzle-orm/d1";
import { eq } from "drizzle-orm";
import { meta } from "./schema.js";

// La base se crea sola en el primer uso: no hay pasos manuales de migración.
const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS images (id TEXT PRIMARY KEY, title TEXT NOT NULL, tag TEXT NOT NULL, published INTEGER NOT NULL DEFAULT 1, created INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS scores (id TEXT PRIMARY KEY, img TEXT NOT NULL, n INTEGER NOT NULL, spin INTEGER NOT NULL, name TEXT NOT NULL, ms INTEGER NOT NULL, created INTEGER NOT NULL)",
  "CREATE INDEX IF NOT EXISTS scores_board ON scores (img, n, spin, ms)",
  "CREATE TABLE IF NOT EXISTS daily (id TEXT PRIMARY KEY, day TEXT NOT NULL, pid TEXT NOT NULL, name TEXT NOT NULL, ms INTEGER NOT NULL, created INTEGER NOT NULL)",
  "CREATE UNIQUE INDEX IF NOT EXISTS daily_player ON daily (day, pid)",
  "CREATE INDEX IF NOT EXISTS daily_board ON daily (day, ms)",
  "CREATE TABLE IF NOT EXISTS meta (k TEXT PRIMARY KEY, v TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS attempts (ip TEXT NOT NULL, at INTEGER NOT NULL)",
];

let ready = null;
let secret = null;

export async function database(env) {
  ready ||= env.DB.batch(SCHEMA.map((sql) => env.DB.prepare(sql))).catch((error) => {
    ready = null;
    throw error;
  });
  await ready;
  return drizzle(env.DB);
}

async function serverSecret(env) {
  if (secret) return secret;
  const db = await database(env);
  const random = crypto.randomUUID() + crypto.randomUUID();
  await db.insert(meta).values({ k: "secret", v: random }).onConflictDoNothing();
  const row = await db.select().from(meta).where(eq(meta.k, "secret")).get();
  return (secret = row.v);
}

export async function sign(env, message) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", enc.encode(await serverSecret(env)), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const mac = await crypto.subtle.sign("HMAC", key, enc.encode(message));
  return [...new Uint8Array(mac)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function sameText(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}
