// Run after pnpm build:web to exercise the actual lazy-loaded worker bundle.
const test = require('node:test');
const assert = require('node:assert/strict');
const { readdirSync } = require('node:fs');
const { join } = require('node:path');

test('highlighting treats input as text and recognizes common formats', t => {
  let result;
  global.self = { postMessage: message => { result = message; } };
  t.after(() => { delete global.self; });
  const assets = join(__dirname, 'dist', 'assets');
  require(join(assets, readdirSync(assets).find(name => name.startsWith('highlight.worker-'))));
  for (const [language, content] of [
    ['javascript', 'const message = "Hello, world!";\nconsole.log(message);'],
    ['typescript', 'const name: string = "sample";'],
    ['python', 'def hello(name):\n    print(name)'],
    ['sql', 'SELECT * FROM users WHERE id = 1;'],
    ['json', '{"foo":true,"answer":42}'],
    ['plain', 'Hello, this is a simple test.'],
    ['plain', 'Обычный текст без кода'],
  ]) {
    global.self.onmessage({ data: { content, syntax: 'auto' } });
    assert.equal(result.language, language);
    if (language === 'plain') assert.equal(result.html, null);
    else assert.match(result.html, /hljs-/);
  }
  global.self.onmessage({ data: { content: '<script>alert(1)</script>', syntax: 'xml' } });
  assert.doesNotMatch(result.html, /<script>/);
  assert.match(result.html, /&lt;/);
});
