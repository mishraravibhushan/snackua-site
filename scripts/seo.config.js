// Central SEO configuration for the built website.
//
// This file is plain data. copy-assets.js reads it after `expo export` and
// stamps the right tags into each page's HTML, then writes robots.txt and
// sitemap.xml. Editing the copy here (titles, descriptions) is all it takes to
// retune how a page looks in Google and in a shared WhatsApp/Facebook preview.
//
// WHY it works this way: link crawlers (WhatsApp, Facebook, Instagram, and
// Google's first pass) do not run JavaScript, so anything React adds to <head>
// at runtime is invisible to them. This app exports as a single-page bundle, so
// the tags have to be written into the served HTML at build time instead.

const SITE_URL = 'https://snackua.com'; // canonical origin, no trailing slash
const SITE_NAME = 'Snackua';
const DEFAULT_OG_IMAGE = `${SITE_URL}/images/hero-banner.jpg`;
const LOGO = `${SITE_URL}/images/logo.png`;
const WHATSAPP_PHONE = '+918105807581';

// Full profile URLs (not @handles) — required by schema.org sameAs.
const SOCIAL = [
  'https://www.instagram.com/snackua.co/',
  'https://www.facebook.com/snackua.co/',
];

// Business location. Locality only, by design — Snackua is home-based in
// Bengaluru and delivers pan-India, so no street address is published. This
// feeds the LocalBusiness structured data (addressLocality + areaServed).
const LOCATION = {
  locality: 'Bengaluru',
  region: 'Karnataka',
  country: 'IN',
  areaServed: 'India',
};

// ---------------------------------------------------------------------------
// Analytics & verification. Both are OFF while blank: nothing loads, no request
// is made, so the site is safe to deploy in either state. See SEO_SETUP.md for
// exactly where to copy each value from.
// ---------------------------------------------------------------------------

// Google Analytics 4 Measurement ID, e.g. 'G-XXXXXXXXXX'.
// Admin -> Data streams -> your web stream -> "Measurement ID".
const GA4_ID = 'G-V5DQW9FF2L';

// Google Search Console HTML-tag verification token: the value inside
// content="..." of the <meta> tag Search Console gives you (NOT the whole tag).
const GSC_VERIFICATION = 'mczDyNVlOMm7_Q9bpCSOWvfd-OFrwxfnJgGqOcwExvg';

// ---------------------------------------------------------------------------
// Pages. `file` is the path written under dist/. GitHub Pages serves
// "products.html" for a request to "/products", so these clean URLs work with
// no trailing slash and no redirect.
//
// schema: which structured-data blocks to embed. Builders live in copy-assets.js
//   organization | website | product | faq | breadcrumb | localBusiness
// ---------------------------------------------------------------------------

const ROUTES = [
  {
    path: '/',
    file: 'index.html',
    title: 'Snackua | Baked Thekua Cookies, Made in Bengaluru',
    description:
      'The thekua you grew up on, baked instead of fried. Made with ghee, palm jaggery and whole wheat atta — no maida, no refined oil. Box of 8, delivered across India.',
    breadcrumb: 'Home',
    priority: '1.0',
    schema: ['organization', 'localBusiness', 'website', 'product'],
  },
  {
    path: '/products',
    file: 'products.html',
    title: 'Baked Thekua Cookies – Box of 8 | Snackua',
    description:
      'OG Thekua baked cookies — whole wheat atta, desi ghee and palm jaggery, no maida or refined oil. Box of 8 (120g) at ₹160. Order on WhatsApp.',
    ogImage: `${SITE_URL}/images/products/product-hero.jpg`,
    breadcrumb: 'Products',
    priority: '0.9',
    schema: ['product', 'breadcrumb'],
  },
  {
    path: '/our-story',
    file: 'our-story.html',
    title: 'Our Story | Snackua',
    description:
      'The story behind Snackua — a family thekua recipe, baked instead of fried, made with whole wheat atta, desi ghee and palm jaggery.',
    breadcrumb: 'Our Story',
    priority: '0.6',
    schema: ['breadcrumb'],
  },
  {
    path: '/ingredients',
    file: 'ingredients.html',
    title: 'Ingredients: Atta, Ghee & Palm Jaggery | Snackua',
    description:
      'What goes into Snackua thekua: whole wheat atta, desi ghee, palm jaggery, besan, dry coconut and fennel. No maida, no refined oil.',
    breadcrumb: 'Ingredients',
    priority: '0.7',
    schema: ['breadcrumb'],
  },
  {
    path: '/nutrition',
    file: 'nutrition.html',
    title: 'Nutrition Facts | Snackua Baked Thekua',
    description:
      'Lab-tested nutrition for Snackua baked thekua cookies — energy, protein, fibre, fat and sugar, per 100g and per cookie.',
    breadcrumb: 'Nutrition',
    priority: '0.7',
    schema: ['breadcrumb'],
  },
  {
    path: '/why-jaggery',
    file: 'why-jaggery.html',
    title: 'Why Palm Jaggery? | Snackua',
    description:
      'Why Snackua is sweetened with palm jaggery instead of refined sugar, and how it ties back to the traditional thekua.',
    breadcrumb: 'Why Palm Jaggery',
    priority: '0.6',
    schema: ['breadcrumb'],
  },
  {
    path: '/how-we-make',
    file: 'how-we-make.html',
    title: 'How We Bake Our Thekua | Snackua',
    description:
      'How Snackua thekua is made — ingredient sourcing, dough, shaping and baking, batch by batch.',
    breadcrumb: 'How We Make',
    priority: '0.6',
    schema: ['breadcrumb'],
  },
  {
    path: '/faqs',
    file: 'faqs.html',
    title: 'FAQs | Snackua Baked Thekua Cookies',
    description:
      'Answers about Snackua baked thekua cookies — ingredients, freshness, delivery, ordering and payment.',
    breadcrumb: 'FAQs',
    priority: '0.6',
    schema: ['faq', 'breadcrumb'],
  },
  {
    path: '/contact',
    file: 'contact.html',
    title: 'Contact & Order on WhatsApp | Snackua',
    description:
      'Order Snackua baked thekua cookies on WhatsApp. Get in touch for pricing, bulk orders and delivery.',
    breadcrumb: 'Contact',
    priority: '0.8',
    schema: ['localBusiness', 'breadcrumb'],
  },
  {
    path: '/policies',
    file: 'policies.html',
    title: 'Policies: Privacy, Terms & Shipping | Snackua',
    description:
      'Snackua privacy policy, terms & conditions, and shipping policy.',
    breadcrumb: 'Policies',
    priority: '0.3',
    schema: ['breadcrumb'],
  },
];

module.exports = {
  SITE_URL,
  SITE_NAME,
  DEFAULT_OG_IMAGE,
  LOGO,
  WHATSAPP_PHONE,
  SOCIAL,
  LOCATION,
  GA4_ID,
  GSC_VERIFICATION,
  ROUTES,
};
