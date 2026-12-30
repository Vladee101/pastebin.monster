const assert = require('node:assert/strict');
const test = require('node:test');
process.env.TURSO_DATABASE_URL = ':memory:';
delete process.env.TURSO_AUTH_TOKEN;
const { app } = require('./dist/app');
const { db } = require('./dist/db/client');
const { sweep } = require('./dist/lib/cleanup');

test('text paste lifecycle and access checks', async t => {
  t.after(async () => { await app.close(); db.close(); });
  const create = async () => {
    const response = await app.inject({ method: 'POST', url: '/api/pastes', payload: { content: 'hello' } });
    assert.equal(response.statusCode, 201, response.body);
    return '/api/pastes/' + response.json().slug;
  };
  const url = await create();
  assert.match(url, /^\/api\/pastes\/[a-z]+-[a-z]+-\d{3}$/);
  const ru = await app.inject({
    method: 'POST', url: '/api/pastes', payload: { content: 'Привет', language: 'ru' },
  });
  assert.equal(ru.statusCode, 201);
  const { slug } = ru.json();
  assert.match(slug, /^[а-яё]+-[а-яё]+-\d{3}$/);
  const ruUrl = '/api/pastes/' + encodeURIComponent(slug);
  assert.equal((await app.inject(ruUrl)).json().content, 'Привет');
  assert.equal((await app.inject({ method: 'DELETE', url: ruUrl })).statusCode, 204);
  assert.equal((await app.inject(ruUrl)).statusCode, 404);
  await db.execute('UPDATE entries SET expires_at=' + (Date.now() + 5000));
  const meta = (await app.inject(url)).json();
  assert.equal(meta.content, 'hello');
  assert.ok(meta.expires_at > Date.now() + 290000);
  assert.equal((await app.inject(url + '/image')).statusCode, 403);
  assert.equal((await app.inject({ method: 'DELETE', url })).statusCode, 204);
  assert.equal((await app.inject(url)).statusCode, 404);
  const expired = await create();
  await db.execute('UPDATE entries SET expires_at=1');
  assert.equal((await app.inject(expired)).statusCode, 404);
  assert.equal((await app.inject('/api/cleanup')).statusCode, 401);
  await sweep();
  assert.equal((await db.execute('SELECT * FROM entries')).rows.length, 0);
});
