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
      syntax TEXT NOT NULL DEFAULT 'auto',
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS entries_expiry ON entries(expires_at);
  `).then(async () => {
    // Existing databases predate syntax selection. Concurrent cold starts may race.
    const hasSyntax = async () => (await db.execute('PRAGMA table_info(entries)'))
      .rows.some(column => column.name === 'syntax');
    if (await hasSyntax()) return;
    try {
      await db.execute("ALTER TABLE entries ADD COLUMN syntax TEXT NOT NULL DEFAULT 'auto'");
    } catch (error) {
      if (!await hasSyntax()) throw error;
    }
  }).catch(error => {
    ready = undefined;
    throw error;
  });
}
