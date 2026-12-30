import { createClient } from '@libsql/client';

const { TURSO_DATABASE_URL, TURSO_AUTH_TOKEN, VERCEL } = process.env;
if (VERCEL && (!TURSO_DATABASE_URL || !TURSO_AUTH_TOKEN)) {
  throw new Error('Missing Turso credentials');
}
export const db = createClient({
  url: TURSO_DATABASE_URL || 'file:local.db',
  authToken: TURSO_AUTH_TOKEN,
});

let ready: Promise<void> | undefined;
export function initialize() {
  return ready ??= db.executeMultiple(`
    CREATE TABLE IF NOT EXISTS entries (
      id TEXT PRIMARY KEY,
      slug TEXT UNIQUE,
      content TEXT NOT NULL DEFAULT '',
      kind TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS entries_expiry ON entries(expires_at);
  `).catch(error => {
    ready = undefined;
    throw error;
  });
}
