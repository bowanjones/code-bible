// The "ask" Edge Function (supabase/functions/ask/handler.mjs): the rules that keep the AI
// feature signed-in-only, rate-limited, size-limited, and safe. Everything outside the handler
// is injected, so no network or Anthropic account is needed.
const test = require('node:test');
const assert = require('node:assert/strict');

const load = () => import('../../supabase/functions/ask/handler.mjs');
const KEY = 'sk-ant-FAKE-KEY-not-real';          // deliberately too short to look like a real key to the secret scanner
const ORIGIN = 'https://bowanjones.github.io';

function request({ method = 'POST', token = 'good-token', origin = ORIGIN, body = { question: 'What does this mean?', reference: 'Genesis 1:3', passage: '3 And God said, Let there be light.', version: 'KJV' }, raw } = {}) {
  const headers = { 'content-type': 'application/json' };
  if (token) headers.authorization = `Bearer ${token}`;
  if (origin) headers.origin = origin;
  return new Request('https://example.supabase.co/functions/v1/ask', { method, headers, body: method === 'GET' || method === 'OPTIONS' ? undefined : (raw !== undefined ? raw : JSON.stringify(body)) });
}

// A full set of working dependencies, with everything recorded so tests can look at it.
function deps(over = {}) {
  const calls = { anthropic: [], bump: [], logs: [] };
  const d = {
    env: { ANTHROPIC_API_KEY: KEY, ALLOWED_ORIGINS: `${ORIGIN},http://localhost:8000`, ...(over.env || {}) },
    getUser: async token => (token === 'good-token' ? { id: 'user-1' } : null),
    bumpUsage: async (token, limit) => { calls.bump.push({ token, limit }); return over.used ?? 1; },
    fetch: async (url, init) => {
      calls.anthropic.push({ url, init, body: JSON.parse(init.body) });
      if (over.fetch) return over.fetch(url, init);
      return new Response(JSON.stringify({ content: [{ type: 'text', text: 'It means God spoke light into being.' }] }), { status: 200 });
    },
    log: m => calls.logs.push(m),
    ...(over.deps || {})
  };
  return { d, calls };
}
const run = async (req, over) => { const { handle } = await load(); const x = deps(over); const res = await handle(req, x.d); return { res, body: res.status === 204 ? null : await res.json(), ...x }; };

test('browsers only get permission from your own website addresses', async () => {
  const { corsHeaders } = await load();
  assert.equal(corsHeaders(ORIGIN, `${ORIGIN},http://localhost:8000`)['Access-Control-Allow-Origin'], ORIGIN);
  assert.equal(corsHeaders('http://localhost:8000', `${ORIGIN},http://localhost:8000`)['Access-Control-Allow-Origin'], 'http://localhost:8000');
  assert.equal(corsHeaders(ORIGIN + '/', ORIGIN + '/')['Access-Control-Allow-Origin'], ORIGIN + '/', 'a trailing slash does not matter');
  assert.equal(corsHeaders('https://evil.example', ORIGIN)['Access-Control-Allow-Origin'], undefined);
  assert.equal(corsHeaders(ORIGIN, '')['Access-Control-Allow-Origin'], undefined, 'no list means no browser access');
  assert.equal(corsHeaders(undefined, ORIGIN)['Access-Control-Allow-Origin'], undefined);
  assert.match(corsHeaders(ORIGIN, ORIGIN)['Access-Control-Allow-Headers'], /authorization.*apikey.*content-type/);
});

test('the browser\u2019s preflight check is answered, and only for allowed websites', async () => {
  const ok = await run(request({ method: 'OPTIONS' }));
  assert.equal(ok.res.status, 204);
  assert.equal(ok.res.headers.get('access-control-allow-origin'), ORIGIN);
  const no = await run(request({ method: 'OPTIONS', origin: 'https://evil.example' }));
  assert.equal(no.res.status, 204);
  assert.equal(no.res.headers.get('access-control-allow-origin'), null);
  assert.equal(ok.calls.anthropic.length, 0);
});

test('only POST is accepted', async () => {
  const { res } = await run(request({ method: 'GET' }));
  assert.equal(res.status, 405);
});

test('the kill switch turns it off before anything else happens', async () => {
  const r = await run(request(), { env: { ASK_DISABLED: '1' } });
  assert.equal(r.res.status, 503);
  assert.match(r.body.error, /switched off/);
  assert.equal(r.calls.anthropic.length, 0);
  assert.equal(r.calls.bump.length, 0);
});

test('readers must be signed in', async () => {
  for (const token of [null, '', 'forged-token']) {
    const r = await run(request({ token }));
    assert.equal(r.res.status, 401, `token: ${token}`);
    assert.equal(r.calls.anthropic.length, 0);
    assert.equal(r.calls.bump.length, 0, 'no quota is used by someone who is not signed in');
  }
  const throwing = await run(request(), { deps: { getUser: async () => { throw new Error('auth service down'); } } });
  assert.equal(throwing.res.status, 401);
  assert.equal(throwing.calls.anthropic.length, 0);
});

test('bad requests are refused before they cost anything', async () => {
  const cases = [
    [{ raw: 'not json' }, 400],
    [{ raw: '[]' }, 400],
    [{ raw: 'null' }, 400],
    [{ body: {} }, 400],
    [{ body: { question: '  ' } }, 400],
    [{ body: { question: 'hi' } }, 400],
    [{ body: { question: 123 } }, 400],
    [{ body: { question: 'q'.repeat(501) } }, 400],
    [{ raw: JSON.stringify({ question: 'fine question', passage: 'x'.repeat(9000) }) }, 413]
  ];
  for (const [req, status] of cases) {
    const r = await run(request(req));
    assert.equal(r.res.status, status, JSON.stringify(req).slice(0, 80));
    assert.equal(r.calls.anthropic.length, 0);
    assert.equal(r.calls.bump.length, 0, 'a refused request does not use up the reader\u2019s daily questions');
  }
});

test('oversized and messy fields are trimmed and cleaned, not trusted', async () => {
  const r = await run(request({ body: {
    question: 'What\u0000 is\u0007 this?', reference: 'R'.repeat(300), passage: 'P'.repeat(5000), version: 'V'.repeat(99)
  } }));
  assert.equal(r.res.status, 200);
  const sent = r.calls.anthropic[0].body.messages[0].content;
  assert.ok(!/[\u0000\u0007]/.test(sent), 'control characters are removed');
  assert.ok(sent.includes('Question: What is this?'));
  assert.ok(sent.length < 2600, `the message to the AI stays small (${sent.length} characters)`);
});

test('without an API key it says it is not set up, and does not use the reader\u2019s quota', async () => {
  const r = await run(request(), { env: { ANTHROPIC_API_KEY: '' } });
  assert.equal(r.res.status, 503);
  assert.match(r.body.error, /isn.t set up/);
  assert.equal(r.calls.bump.length, 0);
});

test('each reader has a daily limit, and going over stops the request before it reaches the AI', async () => {
  const over = await run(request(), { used: -1 });
  assert.equal(over.res.status, 429);
  assert.match(over.body.error, /used today.s 15 questions/);
  assert.equal(over.calls.anthropic.length, 0);

  assert.equal((await run(request(), { env: { ASK_DAILY_LIMIT: '5' } })).calls.bump[0].limit, 5);
  assert.equal((await run(request(), { env: { ASK_DAILY_LIMIT: 'abc' } })).calls.bump[0].limit, 15);
  assert.equal((await run(request(), { env: { ASK_DAILY_LIMIT: '0' } })).calls.bump[0].limit, 15);
  assert.equal((await run(request(), { env: { ASK_DAILY_LIMIT: '99999' } })).calls.bump[0].limit, 500, 'a typo cannot remove the limit');
});

test('the usage counter uses the reader\u2019s own login, and if it fails nothing is spent', async () => {
  const r = await run(request());
  assert.equal(r.calls.bump[0].token, 'good-token');
  for (const broken of [async () => { throw new Error('db down'); }, async () => NaN]) {
    const f = await run(request(), { deps: { bumpUsage: broken } });
    assert.equal(f.res.status, 503);
    assert.equal(f.calls.anthropic.length, 0);
  }
});

test('a good question goes to Claude with the key kept server-side and cost limits applied', async () => {
  const r = await run(request());
  assert.equal(r.res.status, 200);
  assert.deepEqual(r.body, { answer: 'It means God spoke light into being.', remaining: 14 });
  const call = r.calls.anthropic[0];
  assert.equal(call.url, 'https://api.anthropic.com/v1/messages');
  assert.equal(call.init.method, 'POST');
  assert.equal(call.init.headers['x-api-key'], KEY);
  assert.equal(call.init.headers['anthropic-version'], '2023-06-01');
  assert.equal(call.body.model, 'claude-haiku-5-5');
  assert.equal(call.body.max_tokens, 700);
  assert.equal(call.body.messages.length, 1);
  assert.equal(call.body.messages[0].role, 'user');
  assert.match(call.body.messages[0].content, /studying Genesis 1:3 \(KJV\)/);
  assert.match(call.body.messages[0].content, /3 And God said, Let there be light\./);
  assert.match(call.body.messages[0].content, /Question: What does this mean\?/);
  assert.ok(call.body.system.length > 200 && call.body.system.length < 1600);
  assert.ok(!JSON.stringify(r.body).includes(KEY) && ![...r.res.headers.values()].join(' ').includes(KEY), 'the key is never sent back');
});

test('the model can be changed with a setting, and a question without a passage still works', async () => {
  const r = await run(request({ body: { question: 'Who was Melchizedek?' } }), { env: { ASK_MODEL: 'claude-sonnet-5-5' } });
  assert.equal(r.res.status, 200);
  assert.equal(r.calls.anthropic[0].body.model, 'claude-sonnet-5-5');
  assert.equal(r.calls.anthropic[0].body.messages[0].content, 'Question: Who was Melchizedek?');
});

test('the answer is cleaned up: text blocks joined, length capped, empty answers refused', async () => {
  const many = await run(request(), { fetch: async () => new Response(JSON.stringify({ content: [{ type: 'text', text: 'One.' }, { type: 'tool_use', id: 'x' }, { type: 'text', text: 'Two.' }] }), { status: 200 }) });
  assert.equal(many.body.answer, 'One.\nTwo.');
  const huge = await run(request(), { fetch: async () => new Response(JSON.stringify({ content: [{ type: 'text', text: 'a'.repeat(20000) }] }), { status: 200 }) });
  assert.equal(huge.body.answer.length, 6000);
  for (const content of [[], null, [{ type: 'text', text: '   ' }]]) {
    const r = await run(request(), { fetch: async () => new Response(JSON.stringify({ content }), { status: 200 }) });
    assert.equal(r.res.status, 502);
  }
});

test('when the AI service fails the reader gets a calm message with no details', async () => {
  for (const status of [400, 401, 429, 500, 529]) {
    const r = await run(request(), { fetch: async () => new Response(JSON.stringify({ error: { message: `secret upstream detail ${KEY}` } }), { status }) });
    assert.equal(r.res.status, 502, `upstream ${status}`);
    assert.match(r.body.error, /unavailable right now/);
    assert.ok(!JSON.stringify(r.body).includes('secret upstream detail'));
  }
  const down = await run(request(), { fetch: async () => { throw new TypeError('fetch failed'); } });
  assert.equal(down.res.status, 502);
});

test('a slow AI service times out instead of hanging', async () => {
  const slow = (url, init) => new Promise((_, reject) => init.signal.addEventListener('abort', () => reject(Object.assign(new Error('aborted'), { name: 'AbortError' }))));
  const r = await run(request(), { fetch: slow, deps: { timeoutMs: 30 } });
  assert.equal(r.res.status, 504);
  assert.match(r.body.error, /taking too long/);
});

test('logs never contain the API key, the question, the passage or the answer', async () => {
  const outputs = [];
  const scenarios = [
    run(request({ body: { question: 'PRIVATE-QUESTION about my marriage', passage: 'PRIVATE-PASSAGE' } })),
    run(request({ body: { question: 'PRIVATE-QUESTION again' } }), { fetch: async () => new Response('{}', { status: 500 }) }),
    run(request({ body: { question: 'PRIVATE-QUESTION three' } }), { used: -1 }),
    run(request({ body: { question: 'PRIVATE-QUESTION four' } }), { fetch: async () => { throw new Error(`boom ${KEY}`); } })
  ];
  for (const s of await Promise.all(scenarios)) outputs.push(...s.calls.logs);
  const text = outputs.join('\n');
  assert.ok(!text.includes(KEY) && !text.includes('PRIVATE') && !text.includes('marriage') && !text.includes('spoke light'), text);
});

test('the study helper\u2019s instructions keep it honest and even-handed', async () => {
  const { SYSTEM_PROMPT } = await load();
  for (const must of [/never invent/i, /different views/i, /do not push one denomination/i, /reference/i, /not a counselor/i]) assert.match(SYSTEM_PROMPT, must);
});

// ---- the two calls it makes to Supabase ----
test('checking who is asking uses the reader\u2019s own token and the publishable key', async () => {
  const { supabaseDeps } = await load();
  const seen = [];
  const f = async (url, init) => { seen.push({ url, init }); return new Response(JSON.stringify({ id: 'user-9', email: 'a@b.c' }), { status: 200 }); };
  const d = supabaseDeps(f, 'https://abc.supabase.co/', 'sb_publishable_xyz');
  assert.deepEqual(await d.getUser('tok'), { id: 'user-9' });
  assert.equal(seen[0].url, 'https://abc.supabase.co/auth/v1/user');
  assert.equal(seen[0].init.headers.apikey, 'sb_publishable_xyz');
  assert.equal(seen[0].init.headers.Authorization, 'Bearer tok');
  const bad = supabaseDeps(async () => new Response('{}', { status: 401 }), 'https://abc.supabase.co', 'k');
  assert.equal(await bad.getUser('tok'), null);
  const noId = supabaseDeps(async () => new Response('{}', { status: 200 }), 'https://abc.supabase.co', 'k');
  assert.equal(await noId.getUser('tok'), null);
});

test('counting a question calls the database function as the reader', async () => {
  const { supabaseDeps } = await load();
  const seen = [];
  const f = async (url, init) => { seen.push({ url, init }); return new Response('3', { status: 200 }); };
  const d = supabaseDeps(f, 'https://abc.supabase.co', 'sb_publishable_xyz');
  assert.equal(await d.bumpUsage('tok', 15), 3);
  assert.equal(seen[0].url, 'https://abc.supabase.co/rest/v1/rpc/bump_ai_usage');
  assert.equal(seen[0].init.method, 'POST');
  assert.equal(seen[0].init.headers.Authorization, 'Bearer tok');
  assert.deepEqual(JSON.parse(seen[0].init.body), { p_limit: 15 });
  const over = supabaseDeps(async () => new Response('-1', { status: 200 }), 'https://abc.supabase.co', 'k');
  assert.equal(await over.bumpUsage('t', 5), -1);
  const broken = supabaseDeps(async () => new Response('{"message":"nope"}', { status: 404 }), 'https://abc.supabase.co', 'k');
  await assert.rejects(() => broken.bumpUsage('t', 5), /usage check failed/);
});
