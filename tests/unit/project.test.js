// Project wiring and guardrails. These catch the "quiet" mistakes: a file that
// was never loaded, an empty script, a stale cache list, a leaked secret, a
// database table left without row-level security, or an unpinned CI action.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const { ROOT, read, exists, walk, warn } = require('./helpers/load');

const html = read('index.html');
const swSource = read('sw.js');
const stripQuery = u => u.split('?')[0];
const localScripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]).filter(u => !/^https?:/.test(u));
const externalScripts = [...html.matchAll(/<script[^>]+src="([^"]+)"/g)].map(m => m[1]).filter(u => /^https?:/.test(u));
const swList = (swSource.match(/const CACHE_URLS = \[([\s\S]*?)\];/) || [])[1] || '';
const precache = [...swList.matchAll(/'([^']+)'/g)].map(m => m[1]).filter(u => u !== '.');

test('every script and stylesheet index.html loads exists and is not empty', () => {
  const stylesheets = [...html.matchAll(/<link[^>]+href="([^"]+\.css[^"]*)"/g)].map(m => m[1]).filter(u => !/^https?:/.test(u));
  [...localScripts, ...stylesheets].forEach(u => {
    const f = stripQuery(u);
    assert.ok(exists(f), `index.html loads ${f} but it does not exist`);
    assert.ok(fs.statSync(path.join(ROOT, f)).size > 0, `${f} is EMPTY (this is exactly how a blank app.js breaks the whole app)`);
  });
});

test('every file in js/ is loaded by index.html, or (Story arcs) listed in the catalog', () => {
  const loaded = new Set(localScripts.map(stripQuery));
  walk(path.join(ROOT, 'js')).map(f => path.relative(ROOT, f).split(path.sep).join('/'))
    .filter(f => f.endsWith('.js') && !path.basename(f).startsWith('_') && !f.startsWith('js/arcs/'))
    .forEach(f => assert.ok(loaded.has(f), `${f} exists but index.html never loads it`));
});

test('Story arc files load on demand: not in index.html, and listed in the up-to-date catalog', () => {
  const { arcFiles, buildCatalog, catalogSource } = require('../../scripts/lib/arcs');
  arcFiles(ROOT).forEach(f => assert.ok(!html.includes(f), `${f} should not be loaded by index.html (books load when they are opened)`));
  assert.equal(read('js/story-catalog.js'), catalogSource(buildCatalog(ROOT)),
    'js/story-catalog.js is out of date with js/arcs/. Run: npm run catalog');
});

test('source files carry no hand-kept ?v= version numbers (the site build adds them)', () => {
  localScripts.concat(precache).forEach(u => assert.ok(!/\?v=/.test(u), `${u}: remove the ?v=; scripts/build-site.js versions every file automatically`));
});

test('scripts load in a safe order', () => {
  const order = localScripts.map(stripQuery);
  const before = (a, b) => assert.ok(order.indexOf(a) !== -1 && order.indexOf(a) < order.indexOf(b), `${a} must load before ${b}`);
  before('js/data.js', 'js/storage.js');
  before('js/storage.js', 'js/story-data.js');
  before('js/storage.js', 'js/cloud.js');
  before('js/games/registry.js', 'js/games.js');
  before('js/games/registry.js', 'js/games/wordgames.js');
  before('js/games/arcade-engine.js', 'js/games/flappy.js');
  before('js/story-data.js', 'js/story.js');
  assert.equal(order[order.length - 1], 'js/app.js', 'app.js must load last');
});

test('service worker pre-caches exactly the files the page loads', () => {
  precache.forEach(u => assert.ok(exists(stripQuery(u)), `sw.js pre-caches ${u} but the file does not exist (this breaks installing the app offline)`));
  localScripts.forEach(u => assert.ok(precache.includes(u), `index.html loads ${u} but sw.js does not pre-cache that exact version`));
  const css = [...html.matchAll(/<link[^>]+href="(css\/[^"]+)"/g)].map(m => m[1]);
  css.forEach(u => assert.ok(precache.includes(u), `sw.js does not pre-cache ${u}`));
});

test('service worker never touches cross-origin or non-GET requests (sign-in & sync traffic)', () => {
  assert.match(swSource, /method !== 'GET'/);
  assert.match(swSource, /origin !== self\.location\.origin/);
});

test('app.js defines every function other files expect from it', () => {
  const app = read('js/app.js');
  ['showView', 'showTab', 'goToChapterTab', 'openStoryRead', 'openArcadeGame', 'splitChapterKey', 'leaveArcade', 'init'].forEach(fn => {
    assert.match(app, new RegExp(`function\\s+${fn}\\s*\\(`), `app.js is missing function ${fn}()`);
  });
  assert.match(app, /^let activeStoryBeat\b/m, 'activeStoryBeat must be a top-level binding (games read it)');
});

test('every element id the code looks up exists in index.html or is created by the code', () => {
  const jsFiles = walk(path.join(ROOT, 'js')).filter(f => f.endsWith('.js') && !path.basename(f).startsWith('_'));
  const allJs = jsFiles.map(f => fs.readFileSync(f, 'utf8')).join('\n');
  const ids = new Set([...read('js/app.js').matchAll(/\$\('([\w-]+)'\)/g)].map(m => m[1]));
  const inHtml = id => new RegExp(`id="${id}"`).test(html);
  const created = id => new RegExp(`id=\\\\?["']${id}\\\\?["']|\\.id\\s*=\\s*['"]${id}['"]|id:\\s*['"]${id}['"]`).test(allJs);
  ids.forEach(id => assert.ok(inHtml(id) || created(id), `app.js looks up #${id}, but nothing defines it`));
});

test('index.html has no duplicate ids', () => {
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
  const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(dupes, [], `duplicate ids: ${dupes.join(', ')}`);
});

test('manifest is valid and its icons exist', () => {
  const m = JSON.parse(read('manifest.json'));
  assert.ok(m.name && m.start_url && m.display);
  (m.icons || []).forEach(i => assert.ok(exists(i.src), `manifest icon ${i.src} is missing`));
});

test('the external sign-in library is pinned to an exact version', () => {
  const lib = externalScripts.find(u => u.includes('supabase-js'));
  assert.ok(lib, 'supabase-js script tag is missing');
  assert.match(lib, /supabase-js@\d+\.\d+\.\d+/, 'pin an exact version, never @2 or @latest');
});

// ------------------------------------------------------------------ security
const SKIP_DIRS = ['node_modules', '.git', '_site', 'versions', 'playwright-report', 'test-results'];
const textFiles = () => walk(ROOT, { skip: SKIP_DIRS }).filter(f => /\.(js|mjs|ts|json|html|css|md|yml|yaml|sql|ps1|py)$/.test(f) && !/package-lock\.json$/.test(f));

test('no secret keys, JWTs or database passwords are committed anywhere', () => {
  const self = path.join('tests', 'unit', 'project.test.js');
  textFiles().filter(f => !f.endsWith(self)).forEach(f => {
    const body = fs.readFileSync(f, 'utf8'), rel = path.relative(ROOT, f);
    assert.ok(!/sb_secret_[A-Za-z0-9_-]{10,}/.test(body), `${rel}: contains a Supabase SECRET key`);
    assert.ok(!/eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/.test(body), `${rel}: contains a JWT (anon/service_role keys look like this)`);
    assert.ok(!/postgres(ql)?:\/\/[^\s'"@]+:[^\s'"@]+@/.test(body), `${rel}: contains a database connection string with a password`);
    assert.ok(!/sk-ant-[A-Za-z0-9_-]{20,}/.test(body), `${rel}: contains an Anthropic API key`);
  });
});

test('the browser never talks to the AI service or holds its key; only the server function does', () => {
  const files = [...walk(path.join(ROOT, 'js')), path.join(ROOT, 'index.html'), path.join(ROOT, 'sw.js')];
  files.forEach(f => {
    const body = fs.readFileSync(f, 'utf8'), rel = path.relative(ROOT, f);
    assert.ok(!/api\.anthropic\.com|ANTHROPIC_API_KEY|x-api-key/i.test(body), `${rel}: browser code must never call the AI service or mention its key; go through the "ask" function`);
  });
  // ...and the server function reads its key from a secret, never from the code.
  const fn = read('supabase/functions/ask/index.ts');
  assert.match(fn, /Deno\.env\.get/);
  assert.ok(!/['"]sk-/.test(fn));
});

test('the AI question limit lives in the database and the browser cannot touch it directly', () => {
  const sql = read('supabase/schema.sql');
  assert.match(sql, /create table if not exists public\.ai_usage/);
  assert.match(sql, /alter table public\.ai_usage enable row level security/);
  assert.match(sql, /revoke all on public\.ai_usage from anon, authenticated/);
  assert.ok(!/grant[^;]*on public\.ai_usage/i.test(sql), 'nobody should be granted direct access to ai_usage');
  assert.match(sql, /revoke all on function public\.bump_ai_usage\(int\) from public, anon/);
  assert.match(sql, /grant execute on function public\.bump_ai_usage\(int\) to authenticated/);
  assert.match(sql, /if auth\.uid\(\) is null then/, 'the counter only works for a signed-in person');
});

// The text of one SQL function: from "create or replace function public.NAME(" to its closing "$$;".
function sqlFunction(sql, name) {
  const m = sql.match(new RegExp(`create or replace function public\\.${name}\\(([\\s\\S]*?)\\$\\$;`));
  assert.ok(m, `function ${name} is missing from schema.sql`);
  return m[0];
}

test('friends and shared notes: the browser has no direct access, and every function checks who is asking', () => {
  const sql = read('supabase/schema.sql');
  for (const table of ['friendships', 'shared_notes']) {
    assert.match(sql, new RegExp(`alter table public\\.${table} enable row level security`), `${table}: RLS must be on`);
    assert.match(sql, new RegExp(`revoke all on public\\.${table} from anon, authenticated`), `${table}: no direct access`);
    assert.ok(!new RegExp(`create policy[^;]*on public\\.${table}`, 'i').test(sql), `${table}: policies would open the table to the browser`);
    assert.ok(!new RegExp(`grant[^;]*on public\\.${table}`, 'i').test(sql), `${table}: nobody may be granted direct access`);
  }
  const functions = {
    friend_request: 'text', friend_respond: 'text, boolean', friend_remove: 'text', friends_list: '',
    share_note: 'text, text', unshare_note: 'text', my_shared_notes: '', friends_notes: 'text'
  };
  for (const [name, args] of Object.entries(functions)) {
    const fn = sqlFunction(sql, name);
    assert.match(fn, /security definer/, `${name}: must be security definer`);
    assert.match(fn, /set search_path = ''/, `${name}: must pin search_path`);
    assert.match(fn, /auth\.uid\(\)/, `${name}: must check who is calling`);
    assert.ok(!/\bp_user(_id)?\b|\bp_uid\b/.test(fn), `${name}: the caller must never be able to say who they are`);
    const sig = `public\\.${name}\\(${args}\\)`;
    assert.match(sql, new RegExp(`revoke all on function ${sig}\\s+from public, anon`), `${name}: not callable when signed out`);
    assert.match(sql, new RegExp(`grant execute on function ${sig}\\s+to authenticated`), `${name}: signed-in readers may call it`);
    const returned = (fn.match(/returns table \(([^)]*)\)/) || [])[1];
    if (returned) assert.ok(!/\b(user_id|user_a|user_b|email|id)\b/.test(returned), `${name}: must never return account ids or emails (returns: ${returned})`);
  }
  const notes = sqlFunction(sql, 'friends_notes');
  assert.match(notes, /f\.status = 'accepted'/, 'friends_notes: only ACCEPTED friends may read notes');
  assert.match(notes, /btrim\(s\.body\) <> ''/, 'friends_notes: empty notes are not shown');
  assert.match(sqlFunction(sql, 'share_note'), /from public\.profiles where user_id = v_me/, 'share_note: needs a username');
  assert.match(sqlFunction(sql, 'friend_request'), />= 50/, 'friend_request: there is a cap on waiting requests');
  assert.match(sql, /friendships_not_self check \(user_a <> user_b\)/);
  assert.match(sql, /friendships_status check \(status in \('pending', 'accepted'\)\)/);
  assert.match(sql, /shared_notes_key_format check/);
  assert.match(sql, /shared_notes_size check \(char_length\(body\) <= 20000\)/);
  assert.match(sql, /create unique index if not exists friendships_pair_key/, 'one friendship per pair of people');
});

test('sharing scripture and notes: no direct access, every function checks who is asking and that you are friends', () => {
  const sql = read('supabase/schema.sql');
  for (const table of ['scripture_shares', 'share_comments']) {
    assert.match(sql, new RegExp(`alter table public\\.${table} enable row level security`), `${table}: RLS must be on`);
    assert.match(sql, new RegExp(`revoke all on public\\.${table} from anon, authenticated`), `${table}: no direct access`);
    assert.ok(!new RegExp(`create policy[^;]*on public\\.${table}\\b`, 'i').test(sql), `${table}: policies would open the table to the browser`);
    assert.ok(!new RegExp(`grant[^;]*on public\\.${table}\\b`, 'i').test(sql), `${table}: nobody may be granted direct access`);
  }
  const functions = {
    share_send: 'text, text, text, integer, integer, text, text, text', shares_inbox: '', share_mark_seen: 'bigint',
    share_hide: 'bigint', share_comments_list: 'bigint', share_comment_add: 'bigint, text', share_comment_delete: 'bigint'
  };
  for (const [name, args] of Object.entries(functions)) {
    const fn = sqlFunction(sql, name);
    assert.match(fn, /security definer/, `${name}: must be security definer`);
    assert.match(fn, /set search_path = ''/, `${name}: must pin search_path`);
    assert.match(fn, /auth\.uid\(\)/, `${name}: must check who is calling`);
    assert.ok(!/\bp_user(_id)?\b|\bp_uid\b|p_sender|p_recipient/.test(fn), `${name}: the caller must never be able to say who they are`);
    const sig = `public\\.${name}\\(${args}\\)`;
    assert.match(sql, new RegExp(`revoke all on function ${sig}\\s+from public, anon`), `${name}: not callable when signed out`);
    assert.match(sql, new RegExp(`grant execute on function ${sig}\\s+to authenticated`), `${name}: signed-in readers may call it`);
    const returned = (fn.match(/returns table \(([^)]*)\)/) || [])[1];
    if (returned) assert.ok(!/\b(user_id|sender|recipient|email|id)\b/.test(returned), `${name}: must never return account ids or emails (returns: ${returned})`);
  }
  // Only accepted friends can send, read, or comment.
  ['share_send', 'shares_inbox', 'share_comments_list', 'share_comment_add'].forEach(name =>
    assert.match(sqlFunction(sql, name), /f\.status = 'accepted'/, `${name}: only ACCEPTED friends`));
  assert.match(sqlFunction(sql, 'share_send'), />= 200/, 'share_send: a daily cap');
  assert.match(sqlFunction(sql, 'share_comment_add'), />= 300/, 'share_comment_add: a daily cap');
  assert.match(sql, /scripture_shares_note check \(char_length\(note\) <= 1000\)/);
  assert.match(sql, /share_comments_body check \(char_length\(btrim\(body\)\) between 1 and 1000\)/);
});

test('the browser code only ever uses a publishable key', () => {
  const cloud = read('js/cloud.js');
  assert.match(cloud, /CLOUD_KEY\s*=\s*'sb_publishable_[A-Za-z0-9_-]+'/);
  assert.match(cloud, /CLOUD_URL\s*=\s*'https:\/\/[a-z0-9]+\.supabase\.co'/);
  ['js', 'index.html'].forEach(p => {
    const files = p === 'js' ? walk(path.join(ROOT, 'js')) : [path.join(ROOT, p)];
    // Comments may warn about the secret key; code must never use it.
    const code = f => fs.readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '').replace(/\s\/\/\s.*$/gm, '');
    files.forEach(f => assert.ok(!/service_role/.test(code(f)), `${path.relative(ROOT, f)} uses service_role in browser code`));
  });
});

test('database: every table has row-level security and only the intended public access', () => {
  const sql = read('supabase/schema.sql').replace(/--.*$/gm, '');
  const tables = [...sql.matchAll(/create table (?:if not exists )?public\.(\w+)/g)].map(m => m[1]);
  assert.ok(tables.length >= 3, 'expected profiles, user_data, keepalive');
  tables.forEach(t => assert.match(sql, new RegExp(`alter table public\\.${t}\\s+enable row level security`), `table ${t} is missing "enable row level security"`));

  // Private tables must never be granted to the signed-out (anon) role.
  ['profiles', 'user_data'].forEach(t => {
    const grants = [...sql.matchAll(new RegExp(`grant [^;]*on public\\.${t}[^;]*to ([^;]+);`, 'g'))].map(m => m[1]);
    grants.forEach(g => assert.ok(!/\banon\b/.test(g), `${t} must not be granted to anon`));
  });
  assert.ok(!/grant all/i.test(sql), 'avoid "grant all"');
  assert.match(sql, /revoke all on function public\.delete_my_account\(\) from public, anon/);
  // Elevated functions must pin their search_path.
  [...sql.matchAll(/security definer[\s\S]*?\$\$/g)].forEach(m => assert.match(m[0], /set search_path/, 'security definer function needs "set search_path"'));
  // Every policy is limited to the owner's own rows.
  [...sql.matchAll(/create policy "(user_data|profiles): [^"]+"[\s\S]*?;/g)].forEach(m => assert.match(m[0], /auth\.uid\(\)/, `${m[1]} policy must check auth.uid()`));
});

test('GitHub workflows: actions are pinned to a version and permissions are declared', () => {
  const dir = path.join(ROOT, '.github', 'workflows');
  if (!fs.existsSync(dir)) return;
  fs.readdirSync(dir).filter(f => /\.ya?ml$/.test(f)).forEach(f => {
    const y = fs.readFileSync(path.join(dir, f), 'utf8');
    [...y.matchAll(/uses:\s*([^\s#]+)/g)].map(m => m[1]).filter(u => !u.startsWith('./')).forEach(u => {
      assert.match(u, /@v?\d/, `${f}: "${u}" must be pinned to a version, not a branch`);
      assert.ok(!/@(main|master|latest)\b/.test(u), `${f}: "${u}" is unpinned`);
    });
    assert.match(y, /^permissions:/m, `${f}: declare top-level permissions (least privilege)`);
  });
});

test('deploy workflow: nothing is published unless every test passed', () => {
  const file = path.join(ROOT, '.github', 'workflows', 'deploy.yml');
  assert.ok(fs.existsSync(file), '.github/workflows/deploy.yml is missing');
  const y = fs.readFileSync(file, 'utf8');

  // Split the file into its jobs (two-space-indented keys under "jobs:").
  const jobsAt = y.search(/^jobs:\s*$/m);
  assert.ok(jobsAt >= 0, 'no "jobs:" section');
  const parts = y.slice(jobsAt).split(/^  ([a-z][\w-]*):\s*$/m);           // [pre, name, body, name, body, ...]
  const jobs = {};
  for (let i = 1; i < parts.length; i += 2) jobs[parts[i]] = parts[i + 1];
  assert.ok(jobs.test && jobs.browser && jobs.smoke && jobs.deploy, 'expected "test", "browser", "smoke" and "deploy" jobs');

  // The gate: deploy waits for every testing job, and only ever runs from main.
  const needs = (jobs.deploy.match(/^\s{4}needs:\s*\[([^\]]*)\]/m) || [, ''])[1].split(',').map(x => x.trim());
  ['test', 'browser', 'smoke'].forEach(j => assert.ok(needs.includes(j), `the deploy job must need "${j}" (needs: [test, browser, smoke])`));
  assert.match(jobs.deploy, /refs\/heads\/main/, 'the deploy job must only run on main');
  assert.equal((y.match(/actions\/deploy-pages@/g) || []).length, 1, 'exactly one step may publish');
  ['test', 'browser', 'smoke'].forEach(j => assert.ok(!/actions\/deploy-pages@/.test(jobs[j]), `the ${j} job must never publish`));

  // Every job that installs the test browser must pin an Ubuntu version Playwright supports.
  // "ubuntu-latest" moves to new Ubuntu releases on GitHub's schedule, and a new release can
  // break the browser install overnight (it did, at Ubuntu 26.04).
  ['browser', 'smoke'].forEach(j => assert.match(jobs[j], /^\s{4}runs-on:\s*ubuntu-\d\d\.\d\d\s*$/m, `the ${j} job must use a pinned runner like ubuntu-24.04, not ubuntu-latest`));

  // Each kind of test runs where it should: unit checks before the build, every browser test
  // across the shards, and the smoke tests on the built site before it is packaged to publish.
  const inOrder = (job, steps) => {
    const at = steps.map(step => ({ step, at: jobs[job].indexOf(step) }));
    at.forEach(o => assert.ok(o.at >= 0, `the ${job} job must contain "${o.step}"`));
    for (let i = 1; i < at.length; i++) assert.ok(at[i].at > at[i - 1].at, `in the ${job} job, "${at[i].step}" must come after "${at[i - 1].step}"`);
  };
  inOrder('test', ['npm run test:unit', 'npm run build']);
  inOrder('browser', ['npm run test:e2e', '--shard=']);
  inOrder('smoke', ['--grep @smoke', 'actions/upload-pages-artifact@']);
  assert.match(jobs.smoke, /^\s{4}needs:\s*test\b/m, 'the smoke job tests the build the test job made');
  assert.equal((y.match(/actions\/upload-pages-artifact@/g) || []).length, 1, 'the site is packaged in one place only');
  assert.match(jobs.smoke, /SERVE_DIR:\s*_site/, 'the smoke tests must run against the built site (SERVE_DIR: _site)');

  // Least privilege: the workflow is read-only by default; only deploy may write to Pages.
  assert.match(y, /^permissions:\s*\n\s+contents:\s*read\s*$/m, 'top-level permissions must be contents: read');
  assert.match(jobs.deploy, /pages:\s*write/);
  ['test', 'browser', 'smoke'].forEach(j => assert.ok(!/pages:\s*write|id-token:\s*write/.test(jobs[j]), `the ${j} job must not have publish permissions`));
});

test('copyrighted translations are not committed (warns; set STRICT_LICENSES=1 to fail)', () => {
  let tracked;
  try { tracked = cp.execSync('git ls-files versions', { cwd: ROOT, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); }
  catch (e) { return; }                                  // not a git checkout: nothing to check
  const bad = tracked.split('\n').filter(f => f && !/^versions\/(KJV|BSB|WEB)\//.test(f));
  if (bad.length) {
    const msg = `${bad.length} Bible text file(s) that aren’t KJV, BSB or WEB are tracked in git (e.g. ${bad[0]}). If the repo is public, those translations are copyrighted. See docs/TESTING.md.`;
    if (process.env.STRICT_LICENSES) assert.fail(msg);
    warn(msg);
  }
});

test('every browser script parses (one stray comma breaks the whole file)', () => {
  const root = path.join(__dirname, '..', '..');
  const dirs = ['js', 'js/games', 'js/arcs'];
  const bad = [];
  for (const d of dirs) {
    for (const f of fs.readdirSync(path.join(root, d))) {
      if (!f.endsWith('.js')) continue;
      const src = fs.readFileSync(path.join(root, d, f), 'utf8');
      try { new Function(src); } catch (e) { bad.push(`${d}/${f}: ${e.message}`); }
    }
  }
  assert.deepEqual(bad, []);
});
