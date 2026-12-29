// Static blog generator for Snackua.
//
// WHY this is separate from the React app: content that needs to RANK must be
// reliably crawlable. The main site renders its body with JavaScript (fragile
// for SEO and heavy — a ~1.7 MB bundle). Blog articles, by contrast, are mostly
// text, so we pre-render them as self-contained static HTML with the full copy
// baked into the markup. No bundle, no JS gate, fast LCP, perfectly crawlable.
//
// Flow: runs after copy-assets.js in `build:web`. Reads content/blog/*.md
// (frontmatter + Markdown), renders each into dist/blog/<slug>.html plus a
// dist/blog/index.html listing, and injects the new URLs into dist/sitemap.xml.
//
// Authoring: drop a new .md file in content/blog/ with the frontmatter block
// below and write the body in Markdown. Re-run `npm run build:web`.

const fs = require('fs');
const path = require('path');
const seo = require('./seo.config');

const BLOG_SRC = path.join(__dirname, '../content/blog');
const DIST = path.join(__dirname, '../dist');
const BLOG_OUT = path.join(DIST, 'blog');

// ---------------------------------------------------------------------------
// Small helpers
// ---------------------------------------------------------------------------

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Parse a `---` frontmatter block followed by a Markdown body.
function parseDoc(raw) {
  const m = raw.match(/^---\s*\n([\s\S]*?)\n---\s*\n?([\s\S]*)$/);
  if (!m) return { meta: {}, body: raw };
  const meta = {};
  for (const line of m[1].split('\n')) {
    const i = line.indexOf(':');
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    let val = line.slice(i + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    meta[key] = val;
  }
  return { meta, body: m[2] };
}

// Inline Markdown on already-escaped text: images, links, bold, italic, code.
function inline(text) {
  return text
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_m, alt, src) =>
      `<img src="${esc(src)}" alt="${alt}" loading="lazy" />`
    )
    .replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_m, txt, url) =>
      `<a href="${esc(url)}">${txt}</a>`
    )
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
}

// Minimal, purpose-built Markdown -> HTML. Blocks are blank-line separated.
// A block that begins with '<' is passed through verbatim (raw HTML: CTAs,
// callouts). Everything else is escaped first, then inline markdown is applied.
function mdToHtml(md) {
  const blocks = md.replace(/\r\n/g, '\n').trim().split(/\n{2,}/);
  const out = [];
  for (const raw of blocks) {
    const block = raw.replace(/\n+$/, '');
    if (!block.trim()) continue;
    const first = block.trimStart()[0];

    if (block.trimStart().startsWith('<')) {
      out.push(block); // raw HTML passthrough
      continue;
    }
    if (/^###\s+/.test(block)) {
      out.push(`<h3>${inline(esc(block.replace(/^###\s+/, '')))}</h3>`);
      continue;
    }
    if (/^##\s+/.test(block)) {
      out.push(`<h2>${inline(esc(block.replace(/^##\s+/, '')))}</h2>`);
      continue;
    }
    if (/^>\s+/.test(block)) {
      const q = block.split('\n').map((l) => l.replace(/^>\s?/, '')).join(' ');
      out.push(`<blockquote>${inline(esc(q))}</blockquote>`);
      continue;
    }
    if (/^(-|\*)\s+/.test(block)) {
      const items = block
        .split('\n')
        .filter((l) => /^(-|\*)\s+/.test(l))
        .map((l) => `<li>${inline(esc(l.replace(/^(-|\*)\s+/, '')))}</li>`)
        .join('');
      out.push(`<ul>${items}</ul>`);
      continue;
    }
    if (/^\d+\.\s+/.test(block)) {
      const items = block
        .split('\n')
        .filter((l) => /^\d+\.\s+/.test(l))
        .map((l) => `<li>${inline(esc(l.replace(/^\d+\.\s+/, '')))}</li>`)
        .join('');
      out.push(`<ol>${items}</ol>`);
      continue;
    }
    if (/^---+$/.test(block.trim())) {
      out.push('<hr />');
      continue;
    }
    // Paragraph (may span soft-wrapped lines).
    out.push(`<p>${inline(esc(block.replace(/\n/g, ' ')))}</p>`);
  }
  return out.join('\n');
}

function readingTime(md) {
  const words = md.replace(/[#>*\-\[\]()`]/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}

function prettyDate(iso) {
  const d = new Date(iso);
  if (isNaN(d)) return iso;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

// ---------------------------------------------------------------------------
// Shared head + chrome
// ---------------------------------------------------------------------------

function gaTag() {
  if (!seo.GA4_ID) return '';
  return (
    `<script async src="https://www.googletagmanager.com/gtag/js?id=${esc(seo.GA4_ID)}"></script>\n` +
    `  <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${esc(seo.GA4_ID)}');</script>`
  );
}

function verification() {
  return seo.GSC_VERIFICATION
    ? `<meta name="google-site-verification" content="${esc(seo.GSC_VERIFICATION)}" />`
    : '';
}

const STYLES = `
  :root{--ink:#241A12;--paper:#FBF6EC;--jaggery:#C06A1A;--marigold:#E8791B;--espresso:#2A1A10;--khoa:#F3E9D7;--muted:#6B5D4F;--line:#E6DCC9;--surface:#FFFFFF;--head:'Clash Display','Playfair Display',Georgia,serif;--body:'General Sans','Poppins',system-ui,sans-serif;--mono:'IBM Plex Mono',ui-monospace,monospace;--dev:'Tiro Devanagari Hindi','Noto Serif Devanagari',serif}
  *{box-sizing:border-box}
  html{-webkit-text-size-adjust:100%}
  body{margin:0;background:var(--paper);color:var(--ink);font-family:var(--body);line-height:1.7;font-size:17px;-webkit-font-smoothing:antialiased}
  a{color:var(--jaggery);text-decoration:none}a:hover{text-decoration:underline}
  .wrap{max-width:720px;margin:0 auto;padding:0 20px}
  header.site{border-bottom:1px solid var(--line);background:rgba(251,246,236,.92);backdrop-filter:blur(8px);position:sticky;top:0;z-index:10}
  header.site .wrap{max-width:1180px;display:flex;align-items:center;justify-content:space-between;height:64px}
  .brand{display:flex;align-items:baseline;gap:8px}
  .brand .mark{font-family:var(--head);font-weight:600;font-size:23px;color:var(--ink);letter-spacing:-.5px}
  .brand .dev{font-family:var(--dev);font-size:15px;color:var(--jaggery)}
  nav.site{display:flex;align-items:center}
  nav.site a{color:var(--ink);font-weight:500;font-size:15px;margin-left:22px}
  nav.site a.order{color:var(--paper);background:var(--ink);padding:9px 18px;border-radius:999px;display:inline-flex;align-items:center;gap:8px}
  nav.site a.order::before{content:"";width:8px;height:8px;border-radius:50%;background:#49c35a}
  nav.site a.order:hover{text-decoration:none;opacity:.92}
  main{padding:40px 0 10px}
  .crumbs{font-family:var(--mono);font-size:12px;letter-spacing:.5px;text-transform:uppercase;color:var(--muted);margin-bottom:18px}
  .crumbs a{color:var(--muted)}
  h1{font-family:var(--head);font-weight:600;font-size:46px;line-height:1.06;letter-spacing:-1px;margin:.1em 0 .3em}
  h2{font-family:var(--head);font-weight:600;font-size:30px;line-height:1.2;letter-spacing:-.4px;margin:1.7em 0 .5em}
  h3{font-family:var(--head);font-weight:500;font-size:22px;margin:1.5em 0 .4em}
  .meta{font-family:var(--mono);color:var(--muted);font-size:13px;letter-spacing:.5px;margin-bottom:28px}
  article img{max-width:100%;height:auto;border-radius:16px;margin:26px 0;display:block}
  article .lede{font-size:20px;color:var(--muted)}
  blockquote{margin:26px 0;padding:16px 24px;border-left:4px solid var(--jaggery);background:var(--khoa);border-radius:0 12px 12px 0;font-style:italic;color:#4a3b30}
  ul,ol{padding-left:22px}li{margin:.3em 0}
  hr{border:none;border-top:1px solid var(--line);margin:34px 0}
  .cta{margin:40px 0;padding:30px;background:var(--espresso);border-radius:20px;text-align:center}
  .cta h3{margin:.1em 0 .3em;color:var(--paper)}
  .cta p{color:rgba(251,246,236,.72);margin:.2em 0 18px}
  .btn{display:inline-flex;align-items:center;gap:9px;background:var(--marigold);color:var(--ink);font-weight:600;padding:13px 26px;border-radius:999px;font-size:16px}
  .btn:hover{text-decoration:none;opacity:.93}
  .related{margin:34px 0}.related h3{margin-bottom:.2em}.related a{display:block;padding:14px 0;border-top:1px solid var(--line);font-weight:500;color:var(--ink)}
  footer.site{border-top:1px solid var(--line);margin-top:40px;padding:30px 0;color:var(--muted);font-size:14px;background:var(--paper)}
  footer.site .wrap{max-width:1180px;display:flex;flex-wrap:wrap;gap:8px 20px;justify-content:space-between}
  footer.site a{color:var(--muted)}
  .posts{max-width:820px}.card{background:var(--surface);border:1px solid var(--line);border-radius:18px;padding:24px 26px;margin:18px 0;transition:border-color .15s}
  .card:hover{border-color:var(--jaggery)}
  .card h2{margin:.1em 0 .3em;font-size:25px}.card .meta{margin:0 0 8px}.card p{margin:.2em 0 0;color:var(--muted)}
  @media(max-width:600px){h1{font-size:34px}h2{font-size:25px}body{font-size:16px}nav.site a:not(.order){display:none}}
`;

function header() {
  return (
    `<header class="site"><div class="wrap">` +
    `<a class="brand" href="/" aria-label="Snackua home"><span class="mark">Snackua</span><span class="dev">थेकुआ</span></a>` +
    `<nav class="site">` +
    `<a href="/our-story">Our Story</a>` +
    `<a href="/blog">Blog</a>` +
    `<a href="/products">Products</a>` +
    `<a class="order" href="${esc(ORDER_LINK())}">Order on WhatsApp</a>` +
    `</nav></div></header>`
  );
}

function footer() {
  const [ig, fb] = seo.SOCIAL;
  return (
    `<footer class="site"><div class="wrap">` +
    `<span>© ${new Date().getFullYear()} Snackua · Baked thekua, made in Bengaluru, delivered across India.</span>` +
    `<span><a href="/">Home</a> · <a href="/blog">Blog</a> · <a href="/faqs">FAQs</a> · ` +
    `<a href="${esc(ig)}" rel="noopener">Instagram</a> · <a href="${esc(fb)}" rel="noopener">Facebook</a></span>` +
    `</div></footer>`
  );
}

function ORDER_LINK(text) {
  const msg = text || "Hi! I'd like to order Snackua baked thekua. Please share availability and pricing.";
  return `https://wa.me/${seo.WHATSAPP_PHONE.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(msg)}`;
}

// ---------------------------------------------------------------------------
// Page rendering
// ---------------------------------------------------------------------------

function articleJsonLd(post) {
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.meta.title,
    description: post.meta.description,
    image: post.image,
    datePublished: post.meta.date,
    dateModified: post.meta.updated || post.meta.date,
    author: { '@type': 'Organization', name: seo.SITE_NAME, url: seo.SITE_URL },
    publisher: {
      '@type': 'Organization',
      name: seo.SITE_NAME,
      logo: { '@type': 'ImageObject', url: seo.LOGO },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': post.url },
  };
  const crumbs = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: seo.SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${seo.SITE_URL}/blog` },
      { '@type': 'ListItem', position: 3, name: post.meta.title, item: post.url },
    ],
  };
  // Escape '<' so a stray '</script>' in any field can't break out of the tag.
  const enc = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
  return (
    `<script type="application/ld+json">${enc(ld)}</script>\n` +
    `  <script type="application/ld+json">${enc(crumbs)}</script>`
  );
}

function renderArticle(post, related) {
  const cta = post.meta.ctaText || 'Craving the real thing?';
  const ctaSub = post.meta.ctaSub || 'Snackua bakes the thekua you grew up on — whole wheat atta, desi ghee, palm jaggery. Box of 8, delivered across India.';
  const relatedHtml = related.length
    ? `<div class="related"><h3>Keep reading</h3>${related
        .map((r) => `<a href="${esc(r.url)}">${esc(r.meta.title)} →</a>`)
        .join('')}</div>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${esc(post.meta.title)} | ${esc(seo.SITE_NAME)}</title>
  <meta name="description" content="${esc(post.meta.description)}" />
  <link rel="canonical" href="${esc(post.url)}" />
  ${verification()}
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="${esc(seo.SITE_NAME)}" />
  <meta property="og:title" content="${esc(post.meta.title)}" />
  <meta property="og:description" content="${esc(post.meta.description)}" />
  <meta property="og:url" content="${esc(post.url)}" />
  <meta property="og:image" content="${esc(post.image)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(post.meta.title)}" />
  <meta name="twitter:description" content="${esc(post.meta.description)}" />
  <meta name="twitter:image" content="${esc(post.image)}" />
  <link rel="icon" href="/favicon.ico" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="preconnect" href="https://api.fontshare.com" crossorigin />
  <link href="https://api.fontshare.com/v2/css?f[]=clash-display@500,600,700&f[]=general-sans@400,500,600&display=swap" rel="stylesheet" />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Tiro+Devanagari+Hindi&display=swap" rel="stylesheet" />
  <style>${STYLES}</style>
  ${gaTag()}
  ${articleJsonLd(post)}
</head>
<body>
  ${header()}
  <main><div class="wrap">
    <nav class="crumbs"><a href="/">Home</a> › <a href="/blog">Blog</a> › ${esc(post.meta.title)}</nav>
    <article>
      <h1>${esc(post.meta.title)}</h1>
      <div class="meta">${esc(prettyDate(post.meta.date))} · ${post.readingTime} min read</div>
      ${post.body}
      <div class="cta">
        <h3>${esc(cta)}</h3>
        <p>${esc(ctaSub)}</p>
        <a class="btn" href="${esc(ORDER_LINK(post.meta.ctaMessage))}" rel="noopener">Order on WhatsApp</a>
      </div>
      ${relatedHtml}
    </article>
  </div></main>
  ${footer()}
</body>
</html>`;
}

function renderIndex(posts) {
  const cards = posts
    .map(
      (p) =>
        `<a class="card" href="${esc(p.url)}" style="display:block;color:inherit">` +
        `<div class="meta">${esc(prettyDate(p.meta.date))} · ${p.readingTime} min read</div>` +
        `<h2>${esc(p.meta.title)}</h2>` +
        `<p>${esc(p.meta.description)}</p></a>`
    )
    .join('\n');

  const url = `${seo.SITE_URL}/blog`;
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>The Snackua Blog | Thekua, Chhath & Eating Well</title>
  <meta name="description" content="Stories and honest guides about thekua — its roots in Chhath Puja, whether it's healthy, baked vs fried, and how to enjoy it the real way." />
  <link rel="canonical" href="${url}" />
  ${verification()}
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="${esc(seo.SITE_NAME)}" />
  <meta property="og:title" content="The Snackua Blog — Thekua, Chhath & Eating Well" />
  <meta property="og:description" content="Honest guides about thekua: its roots in Chhath Puja, whether it's healthy, baked vs fried." />
  <meta property="og:url" content="${url}" />
  <meta property="og:image" content="${esc(seo.DEFAULT_OG_IMAGE)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <link rel="icon" href="/favicon.ico" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link rel="preconnect" href="https://api.fontshare.com" crossorigin />
  <link href="https://api.fontshare.com/v2/css?f[]=clash-display@500,600,700&f[]=general-sans@400,500,600&display=swap" rel="stylesheet" />
  <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=Tiro+Devanagari+Hindi&display=swap" rel="stylesheet" />
  <style>${STYLES}</style>
  ${gaTag()}
</head>
<body>
  ${header()}
  <main><div class="wrap posts">
    <h1>The Snackua Blog</h1>
    <p class="meta">Thekua, honestly — where it comes from, what's in it, and why we bake it.</p>
    ${cards}
  </div></main>
  ${footer()}
</body>
</html>`;
}

// ---------------------------------------------------------------------------
// Build
// ---------------------------------------------------------------------------

function build() {
  if (!fs.existsSync(BLOG_SRC)) {
    console.log('📝 No content/blog directory, skipping blog build');
    return;
  }
  if (!fs.existsSync(DIST)) {
    console.log('⚠️  dist/ not found — run after expo export; skipping blog');
    return;
  }

  const files = fs.readdirSync(BLOG_SRC).filter((f) => f.endsWith('.md'));
  if (!files.length) {
    console.log('📝 No blog posts found');
    return;
  }

  const posts = files.map((file) => {
    const raw = fs.readFileSync(path.join(BLOG_SRC, file), 'utf8');
    const { meta, body } = parseDoc(raw);
    const slug = meta.slug || file.replace(/\.md$/, '');
    const image = meta.image
      ? (meta.image.startsWith('http') ? meta.image : seo.SITE_URL + meta.image)
      : seo.DEFAULT_OG_IMAGE;
    return {
      slug,
      meta,
      image,
      url: `${seo.SITE_URL}/blog/${slug}`,
      body: mdToHtml(body),
      readingTime: readingTime(body),
    };
  });

  // Newest first.
  posts.sort((a, b) => new Date(b.meta.date) - new Date(a.meta.date));

  fs.mkdirSync(BLOG_OUT, { recursive: true });

  for (const post of posts) {
    const related = posts.filter((p) => p.slug !== post.slug).slice(0, 3);
    fs.writeFileSync(path.join(BLOG_OUT, `${post.slug}.html`), renderArticle(post, related));
  }
  fs.writeFileSync(path.join(BLOG_OUT, 'index.html'), renderIndex(posts));
  console.log(`📝 Wrote ${posts.length} blog post(s) + /blog index`);

  injectSitemap(posts);
}

// Add /blog and each post to the sitemap copy-assets.js already wrote.
function injectSitemap(posts) {
  const sitemapPath = path.join(DIST, 'sitemap.xml');
  if (!fs.existsSync(sitemapPath)) return;
  let xml = fs.readFileSync(sitemapPath, 'utf8');
  if (xml.includes('/blog</loc>')) return; // already injected
  const today = new Date().toISOString().slice(0, 10);
  const entry = (loc, priority, lastmod) =>
    `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
  const rows = [entry(`${seo.SITE_URL}/blog`, '0.7', today)];
  for (const p of posts) {
    rows.push(entry(p.url, '0.8', (p.meta.updated || p.meta.date || today).slice(0, 10)));
  }
  xml = xml.replace('</urlset>', `${rows.join('\n')}\n</urlset>`);
  fs.writeFileSync(sitemapPath, xml);
  console.log(`🗺️  Added ${rows.length} blog URL(s) to sitemap.xml`);
}

build();
