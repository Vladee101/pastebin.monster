import { app } from './app';
import { sweep } from './lib/cleanup';
import { initialize } from './db/client';

async function start() {
  await initialize();
  await app.listen({ port: Number(process.env.PORT) || 3002, host: '0.0.0.0' });
  setInterval(() => sweep().catch(console.error), 60000).unref();
}
start().catch(error => {
  console.error(error);
  process.exit(1);
});
