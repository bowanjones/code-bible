// The daily Supabase keep-alive (.github/workflows/supabase-keepalive.yml). This test RUNS the real
// script from the workflow against a local fake server, because a script that looks right can still
// fail every day: the original ended its loop with `[ "$i" -lt 3 ] && sleep 30`, whose false result on
// the last pass made GitHub mark every run as failed, and email the owner daily.
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { spawn, spawnSync } = require('node:child_process');
const { ROOT } = require('./helpers/load');

const hasBash = spawnSync('bash', ['-c', 'true']).status === 0;
const yaml = fs.readFileSync(path.join(ROOT, '.github', 'workflows', 'supabase-keepalive.yml'), 'utf8').replace(/\r\n/g, '\n');

// The step's `run: |` block, de-indented.
function runScript() {
  const lines = yaml.split('\n');
  const start = lines.findIndex(l => /^\s+run:\s*\|\s*$/.test(l));
  assert.ok(start >= 0, 'no "run: |" block found in the keep-alive workflow');
  const indent = lines[start].match(/^\s*/)[0].length;
  const body = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i].trim() !== '' && lines[i].match(/^\s*/)[0].length <= indent) break;
    body.push(lines[i].slice(indent + 2));
  }
  return body.join('\n').replace(/sleep 30/g, 'sleep 0')            // the real pauses would make the test slow
    .replace(/--retry \d+ --retry-delay \d+/g, '--retry 0');           // curl's retry waits add ~30s; the checks don't depend on them
}

function fakeSupabase(status) {
  const seen = [];
  const server = http.createServer((req, res) => { seen.push({ url: req.url, apikey: req.headers.apikey }); res.writeHead(status); res.end('{"message":"fake body"}'); });
  return new Promise(resolve => server.listen(0, '127.0.0.1', () => resolve({ server, seen, url: `http://127.0.0.1:${server.address().port}` })));
}

// GitHub runs `run:` blocks with `bash -e`.
function runIt(url) {
  return new Promise(resolve => {
    const child = spawn('bash', ['-e', '-c', runScript()], { env: { ...process.env, SUPABASE_URL: url, SUPABASE_KEY: 'test-key' } });
    let out = '';
    child.stdout.on('data', d => (out += d)); child.stderr.on('data', d => (out += d));
    child.on('close', code => resolve({ code, out }));
  });
}

test('keep-alive: a healthy Supabase passes (it must not fail a good run)', { skip: !hasBash && 'bash is not installed here' }, async () => {
  const s = await fakeSupabase(200);
  const r = await runIt(s.url);
  s.server.close();
  assert.equal(r.code, 0, `a successful run must exit 0, but exited ${r.code}:\n${r.out}`);
  assert.equal(s.seen.length, 3, 'three pings');
  assert.ok(s.seen.every(x => x.url === '/rest/v1/keepalive?select=id,note&limit=1' && x.apikey === 'test-key'));
});

test('keep-alive: each kind of failure fails the run with a plain-English reason', { skip: !hasBash && 'bash is not installed here' }, async () => {
  const cases = [
    [404, /keepalive table is missing[\s\S]*schema\.sql/],
    [401, /refused the key/],
    [403, /refused the key/],
    [500, /Unexpected answer from Supabase \(HTTP 500\)[\s\S]*paused/],
    [503, /Unexpected answer from Supabase \(HTTP 503\)/]
  ];
  for (const [status, message] of cases) {
    const s = await fakeSupabase(status);
    const r = await runIt(s.url);
    s.server.close();
    assert.notEqual(r.code, 0, `HTTP ${status} must fail the run`);
    assert.match(r.out, message, `HTTP ${status}`);
    assert.match(r.out, /::error title=/, 'shown as a GitHub error annotation');
  }
});

test('keep-alive: an unreachable Supabase fails the run and mentions a paused project', { skip: !hasBash && 'bash is not installed here' }, async () => {
  const s = await fakeSupabase(200);
  const url = s.url;
  await new Promise(r => s.server.close(r));                          // nothing is listening any more
  const r = await runIt(url);
  assert.notEqual(r.code, 0);
  assert.match(r.out, /Could not reach Supabase[\s\S]*paused/);
});

test('keep-alive: the schedule is daily, runs only from main, and needs no secrets', () => {
  assert.match(yaml, /cron:\s*'\d+ \d+ \* \* \*'/);
  assert.match(yaml, /workflow_dispatch/);
  assert.match(yaml, /^permissions:\s*\{\}\s*$/m);
  assert.ok(!/secrets\./.test(yaml));
});
