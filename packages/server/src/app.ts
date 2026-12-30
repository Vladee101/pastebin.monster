import Fastify from 'fastify';
import { registerPasteRoutes } from './routes/pastes';
import { initialize } from './db/client';
import { sweep } from './lib/cleanup';

export const app = Fastify();
app.addHook('onRequest', async (_, reply) => {
  reply.header('Cache-Control', 'private, no-store');
  await initialize();
});
app.get('/health', async () => ({ status: 'ok' }));
app.get('/api/cleanup', async (request, reply) => {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.authorization !== 'Bearer ' + secret) {
    return reply.code(401).send();
  }
  await sweep();
  return { ok: true };
});
registerPasteRoutes(app);
