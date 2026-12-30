import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import type { FastifyInstance } from 'fastify';
import { get } from '@vercel/blob';
import { generateClientTokenFromReadWriteToken } from '@vercel/blob/client';
import { db } from '../db/client';
import { generateSlug } from '../lib/sluggen';
import { isSyntax } from '../lib/syntax';
import { imagePath, sweep } from '../lib/cleanup';

const TTL = 300000;
const MAX = 5 * 1024 * 1024;
const PNG = Buffer.from('89504e470d0a1a0a', 'hex');
type Route = { Params: { slug: string } };

export function registerPasteRoutes(app: FastifyInstance) {
  app.post('/api/uploads', async () => {
    const id = randomUUID();
    const pathname = imagePath(id);
    const now = Date.now();
    const token = await generateClientTokenFromReadWriteToken({
      pathname, allowedContentTypes: ['image/png'], maximumSizeInBytes: MAX,
      validUntil: now + 120000, addRandomSuffix: false, allowOverwrite: false,
    });
    // A null slug reserves the object until the server validates its bytes.
    await db.execute({
      sql: "INSERT INTO entries(id,kind,created_at,expires_at) VALUES (?,'image',?,?)",
      args: [id, now, now + TTL],
    });
    return { id, pathname, token };
  });

  app.post<{ Body: { content?: string; upload?: string; language?: string; syntax?: string } }>('/api/pastes', async (request, reply) => {
    const { content, upload, syntax = 'auto' } = request.body ?? {};
    if (!isSyntax(syntax)) return reply.code(400).send({ error: 'invalid syntax' });
    if (typeof upload === 'string') {
      const pending = await db.execute({
        sql: "SELECT id FROM entries WHERE id=? AND slug IS NULL AND kind='image' AND expires_at>?",
        args: [upload, Date.now()],
      });
      if (!pending.rows.length) return reply.code(404).send();
      const blob = await get(imagePath(upload), { access: 'private', useCache: false });
      if (!blob || blob.statusCode !== 200) return reply.code(404).send();
      const bytes = Buffer.from(await new Response(blob.stream).arrayBuffer());
      if (bytes.length > MAX || !bytes.subarray(0, 8).equals(PNG)) {
        return reply.code(400).send({ error: 'invalid PNG' });
      }
    } else if (typeof content !== 'string' || !content.length || content.length > 50000) {
      return reply.code(400).send({ error: 'invalid content' });
    }
    await sweep().catch(() => app.log.warn('Cleanup failed'));
    for (let attempt = 0; attempt < 5; attempt++) {
      const slug = generateSlug(request.body.language === 'ru' ? 'ru' : 'en');
      const now = Date.now();
      const result = await db.execute(typeof upload === 'string' ? {
        sql: 'UPDATE OR IGNORE entries SET slug=?,created_at=?,expires_at=? WHERE id=? AND slug IS NULL AND expires_at>?',
        args: [slug, now, now + TTL, upload, now],
      } : {
        sql: "INSERT OR IGNORE INTO entries(id,slug,content,kind,syntax,created_at,expires_at) VALUES (?,?,?,'text',?,?,?)",
        args: [randomUUID(), slug, content!, syntax, now, now + TTL],
      });
      if (result.rowsAffected) return reply.code(201).send({ slug });
    }
    return reply.code(409).send();
  });

  app.get<Route>('/raw/:slug', async (request, reply) => {
    reply.type('text/plain; charset=utf-8')
      .header('X-Content-Type-Options', 'nosniff')
      .header('Content-Security-Policy', "default-src 'none'; sandbox");
    const { rows } = await db.execute({
      sql: "SELECT content FROM entries WHERE slug=? AND kind='text' AND expires_at>?",
      args: [request.params.slug, Date.now()],
    });
    if (!rows.length) return reply.code(404).send('Not found');
    return reply.send(rows[0].content);
  });

  app.get<Route>('/api/pastes/:slug', async (request, reply) => {
    const now = Date.now();
    const { rows } = await db.execute({
      sql: `UPDATE entries SET expires_at=MAX(expires_at,?) WHERE slug=? AND expires_at>?
            RETURNING slug,content,kind,syntax,created_at,expires_at`,
      args: [now + TTL, request.params.slug, now],
    });
    return rows[0] ?? reply.code(404).send({ error: 'not found' });
  });

  app.get<Route>('/api/pastes/:slug/image', async (request, reply) => {
    const h = request.headers;
    if (h['x-paste-client'] !== '1' || (h['sec-fetch-site'] ?? 'same-origin') !== 'same-origin'
        || (h['sec-fetch-dest'] ?? 'empty') !== 'empty') return reply.code(403).send();
    const { rows } = await db.execute({
      sql: "SELECT id FROM entries WHERE slug=? AND kind='image' AND expires_at>?",
      args: [request.params.slug, Date.now()],
    });
    if (!rows.length) return reply.code(404).send();
    const blob = await get(imagePath(String(rows[0].id)), { access: 'private', useCache: false });
    if (!blob || blob.statusCode !== 200) return reply.code(404).send();
    return reply.type('image/png').header('X-Content-Type-Options', 'nosniff')
      .send(Readable.from(blob.stream));
  });

  app.delete<Route>('/api/pastes/:slug', async (request, reply) => {
    const result = await db.execute({
      sql: 'UPDATE entries SET expires_at=0, slug=NULL WHERE slug=?',
      args: [request.params.slug],
    });
    if (!result.rowsAffected) return reply.code(404).send();
    await sweep();
    return reply.code(204).send();
  });
}
