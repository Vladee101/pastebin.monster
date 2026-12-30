import { del } from '@vercel/blob';
import { db } from '../db/client';

export const imagePath = (id: string) => 'pastes/' + id + '.png';

// Keep the expired row until Blob confirms deletion, so failures can be retried.
export async function sweep() {
  const now = Date.now();
  await db.execute({
    sql: "DELETE FROM entries WHERE kind='text' AND expires_at <= ?",
    args: [now],
  });
  const { rows } = await db.execute({
    sql: "SELECT id FROM entries WHERE kind='image' AND expires_at <= ? LIMIT 500",
    args: [now],
  });
  if (!rows.length) return;
  await del(rows.map(row => imagePath(String(row.id))));
  await db.batch(rows.map(row => ({
    sql: 'DELETE FROM entries WHERE id=? AND expires_at <= ?',
    args: [row.id, now],
  })), 'write');
}
