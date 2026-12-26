# Snackua - Healthy Jaggery Cookies

A modern, responsive website for Snackua's healthy jaggery cookies, built with Expo and React Native Web.

## 🌐 Live Site

Visit: [snackua.com](https://snackua.com)

## 🚀 Features

- **Responsive Design**: Works perfectly on desktop, tablet, and mobile
- **Modern UI**: Clean, professional design with earthy brown and warm gold colors
- **Fast Loading**: Optimized for performance and SEO
- **WhatsApp Integration**: Direct ordering via WhatsApp
- **Accessibility**: Built with accessibility best practices

## 📱 Pages

- **Home**: Welcome page with brand introduction
- **Our Story**: Company history and mission
- **Ingredients & Benefits**: Natural ingredients and health benefits
- **Products**: Cookie varieties and pricing
- **Nutrition**: Detailed nutritional information
- **Why Jaggery**: Benefits of using jaggery
- **How We Make**: Our production process
- **FAQs**: Frequently asked questions
- **Contact & Order**: Contact information and ordering
- **Policies**: Terms, privacy, and shipping policies

## 🛠️ Technology Stack

- **Frontend**: React Native Web, Expo
- **Styling**: React Native StyleSheet
- **Navigation**: Expo Router
- **Deployment**: GitHub Pages
- **Analytics**: Meta Pixel (live); Google Analytics 4 ready (add your ID — see below)

## 🔍 SEO

Each page is served as its own HTML file with a unique title, description,
canonical URL, Open Graph/Twitter tags and schema.org structured data, plus a
`robots.txt` and `sitemap.xml`. These are stamped into the built output at
deploy time by `scripts/copy-assets.js` (config in `scripts/seo.config.js`),
because the app ships as a single-page bundle and link crawlers don't run JS.

To finish setup (Google Analytics, Google Search Console, and pointing
`snackua.in` at `snackua.com`), follow [`SEO_SETUP.md`](./SEO_SETUP.md).

## 🚀 Deployment

This site is automatically deployed to GitHub Pages using GitHub Actions. The deployment process:

1. Builds the web version using `npm run build:web`
2. `scripts/copy-assets.js` copies images, stamps per-page SEO tags, and writes `robots.txt` + `sitemap.xml`
3. Adds `.nojekyll` file to disable Jekyll processing
4. Deploys to GitHub Pages

## 📞 Contact

For orders and inquiries, contact us via WhatsApp or visit our website.

---

© 2024 Snackua. All rights reserved.