#!/usr/bin/env node
// Assembles the folder that gets published to GitHub Pages (default: ./_site).
//
// What ships:     index.html, manifest.json, sw.js, css/, js/, icons/ and the
//                 Bible text for PUBLISHED_VERSIONS (default: the public-domain versions below).
// What never does: tests, docs, SQL, workflows, node_modules, package files, and
//                 the copyrighted translations (NIV, ESV, NLT, CSB).
//
// It also writes versions/available.json so the app only offers versions that
// are really on the site, and VERSIONS EVERY FILE AUTOMATICALLY: each script and
// stylesheet the page loads (and each Story arc file in the catalog) gets a
// ?v=<fingerprint of its contents>, and the service worker cache gets a name
// built from all of them. Change a file and only that file's address changes, so
// returning visitors get it; change nothing and nothing is re-downloaded. The
// source files carry no version numbers at all, so there's nothing to bump by hand.
//
//   node scripts/build-site.js
//   PUBLISHED_VERSIONS=KJV,WEB node scripts/build-site.js     (public-domain only!)
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { buildCatalog, catalogSource } = require('./lib/arcs');

const ROOT = path.resolve(__dirname, '..');
const FILES = ['index.html', 'manifest.json', 'sw.js'];
const DIRS = ['css', 'js', 'icons'];
const OPTIONAL_DIRS = ['data'];   // data/cross-refs: built by scripts/build-cross-refs.js, if you've run it
const SKIP_NAMES = new Set(['.DS_Store', 'Thumbs.db', '_stub-template.js']);

function countFiles(dir) {
  let n = 0;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    n += e.isDirectory() ? countFiles(path.join(dir, e.name)) : 1;
  }
  return n;
}

const fingerprint = text => crypto.createHash('sha256').update(text).digest('hex').slice(0, 10);

// Adds ?v=<fingerprint> to every local js/ and css/ address in the built site.
function stampVersions(out) {
  const read = rel => fs.readFileSync(path.join(out, rel), 'utf8');
  const write = (rel, text) => fs.writeFileSync(path.join(out, rel), text);
  const fp = {};
  const fpOf = rel => (fp[rel] = fp[rel] || fingerprint(fs.readFileSync(path.join(out, rel))));
  const stamp = rel => `${rel}?v=${fpOf(rel)}`;
  const LOCAL = /^(?:js|css)\/[^?'"]+\.(?:js|css)$/;

  // 1. The Story catalog points at the arc files: stamp those first, since it changes the catalog.
  const catalogRel = 'js/story-catalog.js';
  write(catalogRel, read(catalogRel).replace(/"file": ?"(js\/arcs\/[^"?]+\.js)"|file: "(js\/arcs\/[^"?]+\.js)"/g,
    (m, a, b) => (a ? `"file": "${stamp(a)}"` : `file: "${stamp(b)}"`)));

  // 2. index.html: every local script and stylesheet.
  const html = read('index.html').replace(/((?:src|href)=")([^"?]+)(?:\?[^"]*)?"/g,
    (m, attr, url) => (LOCAL.test(url) && fs.existsSync(path.join(out, url)) ? `${attr}${stamp(url)}"` : m));
  write('index.html', html);

  // 3. sw.js: the same addresses in its pre-cache list, and a cache name that changes with them.
  let sw = read('sw.js').replace(/const CACHE_URLS = \[([\s\S]*?)\];/, (block, list) => block.replace(list,
    list.replace(/'([^'?]+)(?:\?[^']*)?'/g, (m, url) => (LOCAL.test(url) && fs.existsSync(path.join(out, url)) ? `'${stamp(url)}'` : m))));
  const name = 'code-bible-' + fingerprint(Object.keys(fp).sort().map(k => k + fp[k]).join('|') + html + read('manifest.json'));
  const named = sw.replace(/const CACHE_NAME = '[^']*';/, `const CACHE_NAME = '${name}';`);
  if (named === sw) throw new Error('Could not find CACHE_NAME in sw.js to stamp.');
  write('sw.js', named);
  return { cacheName: name, files: Object.keys(fp).length };
}

// Every version the site publishes. PUBLIC-DOMAIN TEXT ONLY.
const PUBLIC_VERSIONS = 'KJV,BSB,WEB';

function build(opts = {}) {
  const out = path.resolve(opts.outDir || process.env.SITE_DIR || path.join(ROOT, '_site'));
  const published = (opts.versions || process.env.PUBLISHED_VERSIONS || PUBLIC_VERSIONS)
    .toString().split(',').map(s => s.trim()).filter(Boolean);
  const sha = (opts.sha !== undefined ? opts.sha : process.env.GITHUB_SHA) || '';

  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(out, { recursive: true });

  FILES.forEach(f => {
    if (!fs.existsSync(path.join(ROOT, f))) throw new Error(`Required file missing: ${f}`);
    fs.copyFileSync(path.join(ROOT, f), path.join(out, f));
  });
  DIRS.concat(OPTIONAL_DIRS.filter(d => fs.existsSync(path.join(ROOT, d)))).forEach(d => {
    if (!fs.existsSync(path.join(ROOT, d))) throw new Error(`Required folder missing: ${d}`);
    fs.cpSync(path.join(ROOT, d), path.join(out, d), {
      recursive: true,
      filter: src => !SKIP_NAMES.has(path.basename(src))
    });
  });

  const shipped = [];
  published.forEach(v => {
    const src = path.join(ROOT, 'versions', v);
    if (!fs.existsSync(src) || countFiles(src) === 0) throw new Error(`Cannot publish version "${v}": versions/${v} is missing or empty.`);
    fs.cpSync(src, path.join(out, 'versions', v), { recursive: true, filter: s => !SKIP_NAMES.has(path.basename(s)) });
    shipped.push(v);
  });
  fs.writeFileSync(path.join(out, 'versions', 'available.json'), JSON.stringify(shipped));

  // Always ship a catalog that matches the arc files, then version everything.
  fs.writeFileSync(path.join(out, 'js', 'story-catalog.js'), catalogSource(buildCatalog(ROOT)));
  const stamped = stampVersions(out);

  const total = countFiles(out);
  return { outDir: out, versions: shipped, files: total, stamped: true, cacheName: stamped.cacheName, sha };
}

module.exports = { build, stampVersions, fingerprint };

if (require.main === module) {
  try {
    const r = build();
    console.log(`Built ${r.files} files into ${r.outDir}`);
    console.log(`Bible versions published: ${r.versions.join(', ')}`);
    console.log(`Every file versioned automatically; service worker cache: ${r.cacheName}`);
  } catch (e) {
    console.error('BUILD FAILED: ' + e.message);
    process.exit(1);
  }
}
