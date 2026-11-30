// scripts/make-icons.js
// Makes the PNG app icons from icons/icon.svg, for the places that need a PNG: iPhone and
// iPad home screens (apple-touch-icon) and Android installs (manifest.json, 192 and 512).
// Run it after changing icons/icon.svg:   npm run icons
// It uses the Chromium that Playwright installs for the browser tests.
'use strict';
const path = require('path');
const fs = require('fs');
const { chromium } = require('@playwright/test');

const ROOT = path.resolve(__dirname, '..');
const svg = fs.readFileSync(path.join(ROOT, 'icons', 'icon.svg'), 'utf8');
// [file, size, square]: iPhones and Android "maskable" icons round the corners themselves, so
// those are drawn square, edge to edge; the others keep the icon's own rounded corners.
const sizes = [['apple-touch-icon.png', 180, true], ['icon-192.png', 192, false], ['icon-512.png', 512, false], ['icon-maskable-512.png', 512, true]];

(async () => {
  const browser = await chromium.launch();
  for (const [name, size, square] of sizes) {
    const art = square ? svg.replace(/rx="\d+"/, 'rx="0"') : svg;
    const page = await browser.newPage({ viewport: { width: size, height: size } });
    await page.setContent(`<html><body style="margin:0;background:transparent">${art.replace('<svg ', `<svg width="${size}" height="${size}" `)}</body></html>`);
    await page.screenshot({ path: path.join(ROOT, 'icons', name), omitBackground: true });
    await page.close();
    console.log(`icons/${name} (${size}x${size})`);
  }
  await browser.close();
})();
