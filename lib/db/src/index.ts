import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import * as schema from "./schema";

const { Pool } = pg;

if (!process.env.DATABASE_URL) {
  throw new Error(
    "DATABASE_URL must be set. Did you forget to provision a database?",
  );
}

// Hosted Postgres providers (Render, Neon, Supabase, RDS, etc.) require TLS on
// external connections. Without this, the server accepts the TCP handshake
// and then resets the connection as soon as a real query is sent, which
// surfaces here as ECONNRESET. Local/loopback Postgres (plain `pnpm dev`
// against a local DB, or Docker on localhost) typically doesn't speak TLS at
// all, so we only require it for non-local hosts. This can be overridden
// explicitly with DB_SSL=true|false if a given environment needs it.
function resolveSsl(): boolean | { rejectUnauthorized: boolean } {
  if (process.env.DB_SSL === "false") return false;
  if (process.env.DB_SSL === "true") return { rejectUnauthorized: false };

  const url = new URL(process.env.DATABASE_URL!);
  const isLocal =
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "::1";

  // rejectUnauthorized: false because most managed Postgres providers
  // (including Render) terminate TLS with certs not chained to a CA bundle
  // available in the runtime container; this still encrypts the connection.
  return isLocal ? false : { rejectUnauthorized: false };
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: resolveSsl(),
  max: 10,
  idleTimeoutMillis: 30_000,
  connectionTimeoutMillis: 10_000,
});

// Idle clients in the pool can be dropped by the server (e.g. Render's
// connection reaper). Without this handler, that error is unhandled and
// crashes the whole process instead of just failing the next query.
pool.on("error", (err) => {
  console.error("Unexpected error on idle Postgres client", err);
});

export const db = drizzle(pool, { schema });

export * from "./schema";
