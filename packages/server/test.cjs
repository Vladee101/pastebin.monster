const assert = require('node:assert/strict');
const test = require('node:test');
process.env.TURSO_DATABASE_URL = ':memory:';
delete process.env.TURSO_AUTH_TOKEN;
const { app } = require('./dist/app');
const { db } = require('./dist/db/client');
const { sweep } = require('./dist/lib/cleanup');

test('text paste lifecycle and access checks', async t => {
  t.after(async () => { await app.close(); db.close(); });
  // Simulate the previous production schema before the first request.
  await db.execute(`CREATE TABLE entries (
    id TEXT PRIMARY KEY, slug TEXT UNIQUE, content TEXT NOT NULL DEFAULT '',
    kind TEXT NOT NULL, created_at INTEGER NOT NULL, expires_at INTEGER NOT NULL
  )`);
  await db.execute("INSERT INTO entries VALUES ('old','old-cat-001','test','text',0,9999999999999)");
  assert.equal((await app.inject('/api/pastes/old-cat-001')).json().syntax, 'auto');
  await app.inject({ method: 'DELETE', url: '/api/pastes/old-cat-001' });
  const content = '  <script>alert(1)</script>\r\n\tПривет & <b>\n';
  const post = syntax => app.inject({
    method: 'POST', url: '/api/pastes', payload: { content, language: 'ru', syntax },
  });
  assert.equal((await post('__proto__')).statusCode, 400);
  for (const syntax of ['plain', 'javascript', 'auto']) {
    const response = await post(syntax);
    assert.equal(response.statusCode, 201);
    const code = encodeURIComponent(response.json().slug);
    const api = '/api/pastes/' + code;
    const raw = '/raw/' + code;
    assert.equal((await app.inject(api)).json().syntax, syntax);
    const expiry = Date.now() + 30000;
    await db.execute('UPDATE entries SET expires_at=' + expiry);
    const result = await app.inject(raw);
    assert.equal(result.statusCode, 200);
    assert.equal(result.body, content);
    assert.match(result.headers['content-type'], /^text\/plain; charset=utf-8$/);
    assert.match(result.headers['cache-control'], /no-store/);
    assert.equal(result.headers['x-content-type-options'], 'nosniff');
    assert.equal((await db.execute('SELECT expires_at FROM entries')).rows[0].expires_at, expiry);
    await app.inject({ method: 'DELETE', url: api });
    assert.equal((await app.inject(raw)).statusCode, 404);
  }
  await db.execute("INSERT INTO entries(id,slug,kind,created_at,expires_at) VALUES ('img','red-cat-002','image',0,9999999999999)");
  assert.equal((await app.inject('/raw/red-cat-002')).statusCode, 404);
  await db.execute("DELETE FROM entries WHERE id='img'");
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
  assert.equal((await app.inject(expired.replace('/api/pastes/', '/raw/'))).statusCode, 404);
  assert.equal((await app.inject(expired)).statusCode, 404);
  assert.equal((await app.inject('/api/cleanup')).statusCode, 401);
  await sweep();
  assert.equal((await db.execute('SELECT * FROM entries')).rows.length, 0);
});
