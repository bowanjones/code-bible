// The "bible" Edge Function (supabase/functions/bible/handler.mjs). The publishers are faked, with replies
// shaped like the examples in their own documentation, so no keys or network are needed.
const test = require('node:test');
const assert = require('node:assert/strict');
const { loadApp } = require('./helpers/load');

const load = () => import('../../supabase/functions/bible/handler.mjs');
const ORIGIN = 'https://bowanjones.github.io';
const KEYS = { ESV_API_KEY: 'esv-secret', API_BIBLE_KEY: 'abs-secret', YOUVERSION_APP_KEY: 'yv-secret', ALLOWED_ORIGINS: ORIGIN };
const reply = (body, headers) => new Response(JSON.stringify(body), { status: 200, headers });

async function run(query, { env = KEYS, origin = ORIGIN, respond, method = 'GET', ip = String(Math.random()) } = {}) {
  const { handle } = await load();
  const calls = [], logs = [];
  const res = await handle(new Request(`https://x.supabase.co/functions/v1/bible?${query}`, { method, headers: Object.assign({ 'x-forwarded-for': ip }, origin ? { origin } : {}) }),
    { env, log: m => logs.push(m), fetch: async (url, init) => { calls.push({ url: String(url), headers: init.headers }); return respond(String(url)); } });
  return { res, body: res.status === 204 ? null : await res.json(), calls, logs };
}

test('its list of books matches the app', async () => {
  const h = await load(), { BOOKS } = loadApp(['js/data.js'], ['BOOKS']);
  assert.deepEqual(h.NAMES, Array.from(BOOKS, b => b[0]));
  assert.deepEqual(h.CHAPTERS, Array.from(BOOKS, b => b[1]));
  assert.equal(h.USFM.length, 66);
});

test('only versions with a key are offered, and BIBLE_VERSIONS narrows them', async () => {
  assert.deepEqual((await run('list=1')).body.versions, ['ESV', 'NLT', 'NIV', 'NASB', 'AMP']);
  assert.deepEqual((await run('list=1', { env: { ALLOWED_ORIGINS: ORIGIN, ESV_API_KEY: 'k' } })).body.versions, ['ESV']);
  assert.deepEqual((await run('list=1', { env: { ...KEYS, BIBLE_VERSIONS: 'esv, niv' } })).body.versions, ['ESV', 'NIV']);
  assert.equal((await run('v=NIV&b=43&c=3', { env: { ALLOWED_ORIGINS: ORIGIN, ESV_API_KEY: 'k' } })).res.status, 404);
});

test('ESV: one chapter, numbered verses, never stored', async () => {
  const respond = () => reply({ passages: ['  [1] Now there was a man\n\n    named Nicodemus.  [2] This man came to Jesus.\n\n'] });
  const { res, body, calls } = await run('v=ESV&b=43&c=3', { respond });
  assert.equal(res.status, 200);
  assert.deepEqual(body.verses, [{ verse: 1, text: 'Now there was a man named Nicodemus.' }, { verse: 2, text: 'This man came to Jesus.' }]);
  assert.equal(res.headers.get('cache-control'), 'no-store');
  assert.equal(new URL(calls[0].url).searchParams.get('q'), 'John 3');
  assert.equal(calls[0].headers.Authorization, 'Token esv-secret');
  assert.ok(!JSON.stringify(body).includes('secret'));
  const jude = await run('v=ESV&b=65&c=1', { respond });
  assert.equal(new URL(jude.calls[0].url).searchParams.get('q'), 'Jude', '"Jude 1" would mean verse 1');
});

test('NLT: found by name once, with the usage token passed on', async () => {
  const respond = url => url.includes('/chapters/')
    ? reply({ data: { content: 'Heading\n     [1] In the beginning  \n [2] The earth', copyright: 'Holy Bible, New Living Translation' }, meta: { fumsToken: 'tok' } })
    : reply({ data: [{ id: 'other', abbreviation: 'NLTX' }, { id: 'nlt-id', abbreviation: 'engNLT', abbreviationLocal: 'NLT' }] });
  const a = await run('v=NLT&b=1&c=1', { respond });
  assert.deepEqual(a.body.verses.map(v => v.text), ['In the beginning', 'The earth']);
  assert.equal(a.body.fums, 'tok');
  assert.match(a.calls[1].url, /bibles\/nlt-id\/chapters\/GEN\.1\?/);
  assert.equal((await run('v=NLT&b=1&c=2', { respond })).calls.length, 1, 'the id is remembered');
});

test('NIV: YouVersion’s markup becomes verses, and their cache rule is kept', async () => {
  const content = '<div><div class="d">A Psalm</div><div class="q1"><span class="yv-v" v="1"></span><span class="yv-vlbl">1</span>The <span class="nd">Lord</span> is my shepherd,</div><div class="q2">I lack&nbsp;nothing. <span v="2" class="yv-v"></span><span class="yv-vlbl">2</span>He&#8217;s <b>good</b></div></div>';
  const respond = url => url.includes('/passages/') ? reply({ content }, { 'cache-control': 'public, max-age=600' }) : reply({ abbreviation: 'NIV11', copyright: 'NIV <b>©</b> Biblica' });
  const { res, body } = await run('v=NIV&b=19&c=23', { respond });
  assert.deepEqual(body.verses, [{ verse: 1, text: 'The Lord is my shepherd, I lack nothing.' }, { verse: 2, text: 'He’s good' }]);
  assert.equal(body.copyright, 'NIV © Biblica');
  assert.equal(res.headers.get('cache-control'), 'public, max-age=600');
  const wrong = await run('v=NIV&b=19&c=23', { respond: url => url.includes('/passages/') ? reply({ content }) : reply({ abbreviation: 'XYZ', copyright: 'x' }) });
  assert.equal(wrong.res.status, 502, 'never shows one version under another one’s name');
});

test('refuses other sites, bad chapters and floods; never leaks a key', async () => {
  const respond = () => reply({ passages: ['[1] x'] });
  assert.equal((await run('v=ESV&b=43&c=3', { respond, origin: 'https://evil.example' })).res.status, 403);
  assert.equal((await run('v=ESV&b=43&c=3', { respond, origin: null })).res.status, 403);
  for (const q of ['b=43&c=22', 'b=0&c=1', 'b=67&c=1', 'b=1.5&c=1', 'b=43&c=x', 'b=43']) assert.equal((await run(`v=ESV&${q}`, { respond })).res.status, 400, q);
  let last;
  for (let i = 0; i < 41; i++) last = await run('v=ESV&b=43&c=3', { respond, ip: 'same' });
  assert.equal(last.res.status, 429);
  const limit = await run('v=ESV&b=43&c=3', { respond: () => new Response('slow down', { status: 429 }) });
  assert.deepEqual([limit.res.status, limit.body.error], [429, 'busy']);
  const down = await run('v=ESV&b=43&c=3', { respond: () => { throw new Error('boom'); } });
  assert.equal(down.res.status, 502);
  assert.ok(![...limit.logs, ...down.logs].join().includes('secret'));
  assert.equal((await run('v=ESV&b=43&c=3', { respond: () => reply({ passages: [] }) })).res.status, 502, 'an empty reply is an error, not a blank page');
});

test('database: feedback can be sent by anyone, read by nobody, and has daily caps', () => {
  const sql = require('fs').readFileSync(require('path').join(__dirname, '..', '..', 'supabase', 'schema.sql'), 'utf8');
  assert.match(sql, /revoke all on public\.feedback from anon, authenticated/);
  assert.ok(!/grant (select|insert|update|delete)[^;]*on public\.feedback/.test(sql));
  const fn = sql.slice(sql.indexOf('function public.feedback_send'));
  assert.match(fn, />= 300/); assert.match(fn, />= 20/);
  assert.match(fn, /grant execute on function public\.feedback_send\(text, text, text, text\) to anon, authenticated/);
});
