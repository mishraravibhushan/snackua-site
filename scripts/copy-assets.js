const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const seo = require('./seo.config');

// Content the structured data is built from, so JSON-LD can never drift out of
// sync with what the pages actually say.
const productsContent = require('../content/products.json');
const faqsContent = require('../content/faqs.json');

// Function to copy directory recursively
function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }

  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (let entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

// ---------------------------------------------------------------------------
// SEO: per-page <head>, structured data, robots.txt and sitemap.xml.
//
// Link crawlers — Facebook, WhatsApp, Instagram, Google's first pass — do not
// run JavaScript, so anything added to <head> after React mounts is invisible
// to them: a shared link previews as a bare URL and a sub-page is seen as the
// homepage. Since every order starts life as a shared WhatsApp link, these tags
// have to be in the HTML as served.
//
// This app exports as a single-page bundle (no web.output: "static"), so Expo
// emits one index.html for every route. We clone that shell into one real HTML
// file per route and stamp each with its own title, description, canonical and
// Open Graph tags. GitHub Pages serves "products.html" for a request to
// "/products", so these become genuine 200-status, individually indexable and
// shareable pages. Runs before fingerprintImageUrls so every og:image URL picks
// up a content hash like every other image reference.
// ---------------------------------------------------------------------------

// Proves ownership of snackua.com to Meta, which gates Aggregated Event
// Measurement (the iOS conversion setup). Public by design — it is meant to be
// readable in page source, so it is not a secret in this public repo. Meta
// re-checks periodically, so it has to stay here permanently.
const FACEBOOK_DOMAIN_VERIFICATION = 'z0phod6ajt7f2vmkfqfmt3orj8185k';

// A marker so a second run (without a fresh `expo export`) does not inject twice.
const SEO_MARKER = '<!-- snackua-seo -->';

function esc(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// `</script>` inside a JSON-LD string literal would close the block early;
// escaping "<" as \u003c is the standard, JSON-safe guard.
function jsonLdScript(obj) {
  const json = JSON.stringify(obj, null, 2).replace(/</g, '\\u003c');
  return `<script type="application/ld+json">\n${json}\n    </script>`;
}

function abs(pathOrUrl) {
  if (/^https?:\/\//.test(pathOrUrl)) return pathOrUrl;
  return seo.SITE_URL + pathOrUrl;
}

function urlFor(route) {
  return route.path === '/' ? `${seo.SITE_URL}/` : `${seo.SITE_URL}${route.path}`;
}

// ---- structured data builders -------------------------------------------

function organizationLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: seo.SITE_NAME,
    url: `${seo.SITE_URL}/`,
    logo: seo.LOGO,
    description:
      'Baked thekua cookies made with whole wheat atta, desi ghee and palm jaggery — no maida, no refined oil.',
    sameAs: seo.SOCIAL,
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: seo.WHATSAPP_PHONE,
      contactType: 'customer service',
      areaServed: 'IN',
      availableLanguage: ['en', 'hi'],
    },
  };
}

function websiteLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: seo.SITE_NAME,
    url: `${seo.SITE_URL}/`,
  };
}

function productLd() {
  const p = productsContent.products[0];
  const price = String(p.price).replace(/[^\d.]/g, '');
  return {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    image: [abs(p.image), abs(p.closeupImage)].filter(Boolean),
    description: p.description,
    brand: { '@type': 'Brand', name: seo.SITE_NAME },
    category: 'Cookies',
    offers: {
      '@type': 'Offer',
      url: `${seo.SITE_URL}/products`,
      price,
      priceCurrency: 'INR',
      availability: 'https://schema.org/InStock',
      seller: { '@type': 'Organization', name: seo.SITE_NAME },
    },
  };
}

function localBusinessLd() {
  const loc = seo.LOCATION;
  return {
    '@context': 'https://schema.org',
    '@type': 'LocalBusiness',
    name: seo.SITE_NAME,
    url: `${seo.SITE_URL}/`,
    image: seo.DEFAULT_OG_IMAGE,
    logo: seo.LOGO,
    description:
      'Baked thekua cookies from Bengaluru, delivered across India — whole wheat atta, desi ghee and palm jaggery, no maida or refined oil.',
    telephone: seo.WHATSAPP_PHONE,
    priceRange: '₹₹',
    address: {
      '@type': 'PostalAddress',
      addressLocality: loc.locality,
      addressRegion: loc.region,
      addressCountry: loc.country,
    },
    areaServed: { '@type': 'Country', name: loc.areaServed },
    sameAs: seo.SOCIAL,
  };
}

function faqLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqsContent.faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };
}

function breadcrumbLd(route) {
  const items = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${seo.SITE_URL}/` },
  ];
  if (route.path !== '/') {
    items.push({
      '@type': 'ListItem',
      position: 2,
      name: route.breadcrumb,
      item: urlFor(route),
    });
  }
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items };
}

const SCHEMA_BUILDERS = {
  organization: organizationLd,
  localBusiness: localBusinessLd,
  website: websiteLd,
  product: productLd,
  faq: faqLd,
  breadcrumb: breadcrumbLd,
};

function structuredDataFor(route) {
  return (route.schema || [])
    .map((name) => {
      const build = SCHEMA_BUILDERS[name];
      if (!build) return null;
      return jsonLdScript(build(route));
    })
    .filter(Boolean);
}

// ---- head fragments ------------------------------------------------------

function analyticsTag() {
  if (!seo.GA4_ID) return '';
  return (
    `<!-- Google tag (gtag.js) -->\n` +
    `    <script async src="https://www.googletagmanager.com/gtag/js?id=${esc(seo.GA4_ID)}"></script>\n` +
    `    <script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${esc(seo.GA4_ID)}');</script>`
  );
}

function verificationTag() {
  if (!seo.GSC_VERIFICATION) return '';
  return `<meta name="google-site-verification" content="${esc(seo.GSC_VERIFICATION)}" />`;
}

// Preload the homepage hero. It is painted from a CSS background applied by
// React, so without this the browser does not start fetching it until the JS
// bundle has booted and set the style — a large slice of mobile LCP. The href
// is root-relative, so fingerprintImageUrls() stamps it with the same ?v= hash
// as the real request and the two dedupe into a single fetch.
function preloadTags(route) {
  if (route.path !== '/') return [];
  const href = seo.DEFAULT_OG_IMAGE.replace(seo.SITE_URL, '');
  return [`<link rel="preload" as="image" href="${href}" fetchpriority="high" />`];
}

// Paint the homepage hero before the ~1.7 MB JS bundle boots. The visible hero
// is just the banner image (the wordmark and product shot are baked into it;
// the heading is screen-reader-only), so we reproduce its exact CSS background
// in a static element. It is position:fixed to the top of the viewport so the
// root's flex layout cannot stretch it, and it sits inside #root — React clears
// #root on mount and replaces it with the live hero, which uses the same image
// and the same CSS, so the handoff is seamless. The url() is root-relative, so
// fingerprintImageUrls() stamps it with the same ?v= hash as the preload and as
// the bundle's own reference, and all three dedupe into one fetch. The media
// query matches breakpoints.desktop (1024). Homepage only.
function staticHeroCss(route) {
  if (route.path !== '/') return '';
  const img = seo.DEFAULT_OG_IMAGE.replace(seo.SITE_URL, '');
  return `<style id="ssr-hero-css">
      html, body { background: #F5F1E8; }
      #ssr-hero {
        position: fixed; top: 0; left: 0; width: 100%; z-index: 0;
        aspect-ratio: 1920 / 1080;
        background-image: url(${img}), linear-gradient(rgb(225, 192, 151) 0%, rgb(225, 192, 151) 30%, rgb(212, 174, 123) 70%, rgb(212, 174, 123) 100%);
        background-size: 100% auto, 100% 100%;
        background-position: center top, center;
        background-repeat: no-repeat, no-repeat;
      }
      @media (min-width: 1024px) {
        #ssr-hero { aspect-ratio: auto; min-height: 560px; background-position: center center, center; }
      }
    </style>`;
}

function staticHeroBody(route) {
  if (route.path !== '/') return '';
  return `<div id="ssr-hero" aria-hidden="true"></div>`;
}

function metaTagsFor(route) {
  const url = urlFor(route);
  const image = route.ogImage || seo.DEFAULT_OG_IMAGE;
  const isHeroImage = image === seo.DEFAULT_OG_IMAGE;
  const imageAlt = route.ogImageAlt || 'A box of Snackua baked thekua cookies';

  const tags = [
    `<meta name="facebook-domain-verification" content="${FACEBOOK_DOMAIN_VERIFICATION}" />`,
    `<meta name="description" content="${esc(route.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta property="og:site_name" content="${esc(seo.SITE_NAME)}" />`,
    `<meta property="og:title" content="${esc(route.title)}" />`,
    `<meta property="og:description" content="${esc(route.description)}" />`,
    `<meta property="og:image" content="${image}" />`,
  ];
  if (isHeroImage) {
    tags.push(
      `<meta property="og:image:width" content="1920" />`,
      `<meta property="og:image:height" content="1080" />`
    );
  }
  tags.push(
    `<meta property="og:image:alt" content="${esc(imageAlt)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(route.title)}" />`,
    `<meta name="twitter:description" content="${esc(route.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`
  );
  return tags;
}

function renderPage(shell, route) {
  // Expo emits a bare <title>Snackua</title>; replace it rather than adding a
  // second, which crawlers resolve inconsistently.
  let html = shell.replace(/<title>.*?<\/title>/i, `<title>${esc(route.title)}</title>`);

  const block = [
    SEO_MARKER,
    ...preloadTags(route),
    staticHeroCss(route),
    verificationTag(),
    ...metaTagsFor(route),
    analyticsTag(),
    ...structuredDataFor(route),
  ]
    .filter(Boolean)
    .join('\n    ');

  html = html.replace('</head>', `  ${block}\n  </head>`);

  // Seed #root with the static hero so the banner paints during HTML parse,
  // not after the bundle boots. React clears #root on mount and takes over.
  const heroBody = staticHeroBody(route);
  if (heroBody) {
    html = html.replace('<div id="root"></div>', `<div id="root">${heroBody}</div>`);
  }

  return html;
}

function generatePages(distDir) {
  const indexPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(indexPath)) {
    console.log('⚠️  dist/index.html not found, skipping SEO injection');
    return;
  }

  // The freshly exported index.html is the shell every route is cloned from.
  const shell = fs.readFileSync(indexPath, 'utf8');
  if (shell.includes(SEO_MARKER)) {
    console.log('🔖 SEO tags already present, skipping');
    return;
  }

  let count = 0;
  for (const route of seo.ROUTES) {
    const outPath = path.join(distDir, route.file);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, renderPage(shell, route));
    count++;
  }
  console.log(`🔖 Wrote SEO + Open Graph tags into ${count} page(s)`);
}

function generateRobots(distDir) {
  const body =
    `# Snackua — ${seo.SITE_URL}\n` +
    `User-agent: *\n` +
    `Allow: /\n\n` +
    `Sitemap: ${seo.SITE_URL}/sitemap.xml\n`;
  fs.writeFileSync(path.join(distDir, 'robots.txt'), body);
  console.log('🤖 Wrote robots.txt');
}

function generateSitemap(distDir) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = seo.ROUTES.map(
    (route) =>
      `  <url>\n` +
      `    <loc>${urlFor(route)}</loc>\n` +
      `    <lastmod>${today}</lastmod>\n` +
      `    <priority>${route.priority}</priority>\n` +
      `  </url>`
  ).join('\n');
  const xml =
    `<?xml version="1.0" encoding="UTF-8"?>\n` +
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
    `${urls}\n` +
    `</urlset>\n`;
  fs.writeFileSync(path.join(distDir, 'sitemap.xml'), xml);
  console.log(`🗺️  Wrote sitemap.xml (${seo.ROUTES.length} URLs)`);
}

// Image filenames are stable (hero-banner.jpg never changes name), so browsers
// and the Pages CDN happily serve a stale copy for max-age=600 after the file
// behind it has been replaced — a redesigned banner appeared not to deploy.
// Stamp every reference with a hash of the file's own bytes, so replacing an
// image changes its URL and clients fetch it immediately. Runs after the pages
// are generated, rewriting the built output, so og:image URLs are hashed too.
function fingerprintImageUrls(distDir) {
  const imagesDir = path.join(distDir, 'images');
  if (!fs.existsSync(imagesDir)) return;

  const hashes = [];
  (function collect(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { collect(full); continue; }
      const url = '/images/' + path.relative(imagesDir, full).split(path.sep).join('/');
      const hash = crypto.createHash('md5').update(fs.readFileSync(full)).digest('hex').slice(0, 8);
      hashes.push([url, hash]);
    }
  })(imagesDir);
  // Longest first, so a shorter path can never partially match a longer one.
  hashes.sort((a, b) => b[0].length - a[0].length);

  const targets = [];
  (function collect(dir) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { if (entry.name !== 'images') collect(full); continue; }
      if (/\.(js|html|json|css)$/.test(entry.name)) targets.push(full);
    }
  })(distDir);

  let files = 0;
  let refs = 0;
  for (const file of targets) {
    let src = fs.readFileSync(file, 'utf8');
    let touched = false;
    for (const [url, hash] of hashes) {
      // Skip any reference that already carries a version.
      const re = new RegExp(url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '(?!\\?v=)', 'g');
      const found = src.match(re);
      if (found) { src = src.replace(re, `${url}?v=${hash}`); refs += found.length; touched = true; }
    }
    if (touched) { fs.writeFileSync(file, src); files++; }
  }
  console.log(`🔖 Cache-busted ${refs} image reference(s) across ${files} built file(s)`);
}

// Copy assets to dist folder
const assetsDir = path.join(__dirname, '../assets');
const distDir = path.join(__dirname, '../dist');

console.log('📁 Copying assets to dist folder...');

// Copy images
if (fs.existsSync(path.join(assetsDir, 'images'))) {
  copyDir(path.join(assetsDir, 'images'), path.join(distDir, 'images'));
  console.log('✅ Images copied successfully');
} else {
  console.log('⚠️  No images folder found in assets');
}

// Copy other assets if they exist
if (fs.existsSync(path.join(assetsDir, 'fonts'))) {
  copyDir(path.join(assetsDir, 'fonts'), path.join(distDir, 'fonts'));
  console.log('✅ Fonts copied successfully');
}

generatePages(distDir);
generateRobots(distDir);
generateSitemap(distDir);

fingerprintImageUrls(distDir);

console.log('🎉 Asset copying completed!');
