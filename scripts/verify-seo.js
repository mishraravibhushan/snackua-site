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

// Blog posts (if any) are static pages built by build-blog.js. Load their slugs
// so this gate covers them too.
const blogDir = path.join(__dirname, '../content/blog');
const blogPosts = fs.existsSync(blogDir)
  ? fs
      .readdirSync(blogDir)
      .filter((f) => f.endsWith('.md'))
      .map((f) => {
        const raw = fs.readFileSync(path.join(blogDir, f), 'utf8');
        const m = raw.match(/^slug:\s*(.+)$/m);
        const slug = (m ? m[1].trim() : f.replace(/\.md$/, '')).replace(/^['"]|['"]$/g, '');
        return { slug, file: `blog/${slug}.html`, url: `${seo.SITE_URL}/blog/${slug}` };
      })
  : [];
// Posts contribute their own URLs plus the /blog index URL.
const blogLocs = blogPosts.length ? blogPosts.length + 1 : 0;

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
  const expectedLocs = seo.ROUTES.length + blogLocs;
  if (locs !== expectedLocs) {
    errors.push(`dist/sitemap.xml: ${locs} <loc> entries, expected ${expectedLocs}`);
  }
  for (const route of seo.ROUTES) {
    const loc = route.path === '/' ? `${seo.SITE_URL}/` : `${seo.SITE_URL}${route.path}`;
    if (!sitemap.includes(`<loc>${loc}</loc>`)) {
      errors.push(`dist/sitemap.xml: missing <loc> ${loc}`);
    }
  }
  if (blogPosts.length && !sitemap.includes(`<loc>${seo.SITE_URL}/blog</loc>`)) {
    errors.push('dist/sitemap.xml: missing <loc> for /blog');
  }
  for (const p of blogPosts) {
    if (!sitemap.includes(`<loc>${p.url}</loc>`)) {
      errors.push(`dist/sitemap.xml: missing <loc> ${p.url}`);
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

// 5. Each blog post is a real static page with canonical, title and valid JSON-LD.
if (blogPosts.length) {
  if (read('blog/index.html') === null) errors.push('missing dist/blog/index.html');
  for (const p of blogPosts) {
    const html = read(p.file);
    if (html === null) {
      errors.push(`missing dist/${p.file}`);
      continue;
    }
    if (!html.includes(`rel="canonical" href="${p.url}"`)) {
      errors.push(`dist/${p.file}: canonical not ${p.url}`);
    }
    if (!/<title>[^<]+<\/title>/.test(html)) {
      errors.push(`dist/${p.file}: missing <title>`);
    }
    const re = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/g;
    let m;
    while ((m = re.exec(html))) {
      ldBlocks++;
      try {
        JSON.parse(m[1].replace(/\\u003c/g, '<'));
      } catch (e) {
        errors.push(`dist/${p.file}: invalid JSON-LD (${e.message})`);
      }
    }
  }
}

if (errors.length) {
  console.error('❌ SEO verification failed:');
  for (const e of errors) console.error(`   - ${e}`);
  process.exit(1);
}

console.log(
  `✅ SEO output verified: ${seo.ROUTES.length} pages` +
    (blogPosts.length ? ` + ${blogPosts.length} blog post(s)` : '') +
    `, robots.txt, sitemap.xml, ${ldBlocks} JSON-LD blocks.`
);
