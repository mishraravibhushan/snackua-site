#!/usr/bin/env node

// Regression gate for the build-time SEO output. Run after `npm run build:web`.
// Fails (exit 1) if the per-page HTML, robots.txt or sitemap.xml that
// copy-assets.js is supposed to produce is missing or malformed — so a future
// change that quietly breaks the SEO pipeline turns a deploy red instead of
// shipping a site that is invisible to search and link previews.

const fs = require('fs');
const path = require('path');
const seo = require('./seo.config');

const distDir = path.join(__dirname, '../dist');
const errors = [];

// Mirror copy-assets.js's attribute escaping so titles containing "&" (escaped
// to "&amp;" in the HTML) still match.
function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function read(file) {
  const full = path.join(distDir, file);
  if (!fs.existsSync(full)) return null;
  return fs.readFileSync(full, 'utf8');
}

// 1. Every route has its own HTML file with its own canonical, title and OG tag.
for (const route of seo.ROUTES) {
  const html = read(route.file);
  if (html === null) {
    errors.push(`missing page: dist/${route.file}`);
    continue;
  }
  const canonical = route.path === '/' ? `${seo.SITE_URL}/` : `${seo.SITE_URL}${route.path}`;
  if (!html.includes(`rel="canonical" href="${canonical}"`)) {
    errors.push(`dist/${route.file}: canonical not ${canonical}`);
  }
  if (!html.includes(`<title>${esc(route.title)}</title>`)) {
    errors.push(`dist/${route.file}: title not "${route.title}"`);
  }
  if (!html.includes('property="og:title"')) {
    errors.push(`dist/${route.file}: no og:title`);
  }
  // The page must still boot the app bundle.
  if (!/static\/js\/web\/entry-.*\.js/.test(html)) {
    errors.push(`dist/${route.file}: app bundle <script> missing`);
  }
}

// 2. robots.txt exists and points at the sitemap.
const robots = read('robots.txt');
if (robots === null) {
  errors.push('missing dist/robots.txt');
} else if (!robots.includes(`Sitemap: ${seo.SITE_URL}/sitemap.xml`)) {
  errors.push('dist/robots.txt: missing absolute Sitemap line');
}

// 3. sitemap.xml exists and lists exactly the configured routes.
const sitemap = read('sitemap.xml');
if (sitemap === null) {
  errors.push('missing dist/sitemap.xml');
} else {
  const locs = (sitemap.match(/<loc>/g) || []).length;
  if (locs !== seo.ROUTES.length) {
    errors.push(`dist/sitemap.xml: ${locs} <loc> entries, expected ${seo.ROUTES.length}`);
  }
  for (const route of seo.ROUTES) {
    const loc = route.path === '/' ? `${seo.SITE_URL}/` : `${seo.SITE_URL}${route.path}`;
    if (!sitemap.includes(`<loc>${loc}</loc>`)) {
      errors.push(`dist/sitemap.xml: missing <loc> ${loc}`);
    }
  }
}

// 4. Every JSON-LD block is valid JSON.
let ldBlocks = 0;
for (const route of seo.ROUTES) {
  const html = read(route.file);
  if (!html) continue;
  const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
  let m;
  while ((m = re.exec(html))) {
    ldBlocks++;
    try {
      JSON.parse(m[1].replace(/\\u003c/g, '<'));
    } catch (e) {
      errors.push(`dist/${route.file}: invalid JSON-LD (${e.message})`);
    }
  }
}

if (errors.length) {
  console.error('❌ SEO verification failed:');
  for (const e of errors) console.error(`   - ${e}`);
  process.exit(1);
}

console.log(
  `✅ SEO output verified: ${seo.ROUTES.length} pages, robots.txt, sitemap.xml, ${ldBlocks} JSON-LD blocks.`
);
