#!/usr/bin/env node
// scripts/build-catalog.js
// Rewrites js/story-catalog.js from the arc files in js/arcs/. Run it after adding or editing
// a book's arcs:  npm run catalog
// (npm test and the site build run it automatically, so a stale catalog never ships.)
'use strict';
const fs = require('fs');
const path = require('path');
const { ROOT, buildCatalog, catalogSource } = require('./lib/arcs');

function writeCatalog(root = ROOT) {
  const file = path.join(root, 'js', 'story-catalog.js');
  const src = catalogSource(buildCatalog(root));
  const before = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : null;
  if (before !== src) fs.writeFileSync(file, src);
  return { file, changed: before !== src };
}

module.exports = { writeCatalog };

if (require.main === module) {
  const r = writeCatalog();
  console.log(r.changed ? `Updated ${path.relative(ROOT, r.file)}` : `${path.relative(ROOT, r.file)} is already up to date`);
}
