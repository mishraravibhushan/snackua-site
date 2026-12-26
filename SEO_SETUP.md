# SEO setup — the parts that need your accounts

The on-site SEO (per-page titles, descriptions, Open Graph tags, structured
data, `robots.txt`, `sitemap.xml`) is already built into the site and deploys
automatically. This file covers the three things only you can do, because they
need your Google account and your GoDaddy login.

All the code is already wired up. For the two Google tools you just paste one
value each into **`scripts/seo.config.js`** and redeploy — nothing else.

---

## 1. Google Search Console (do this first — it's the important one for SEO)

Search Console is how you tell Google your site exists, submit your sitemap, and
see which searches bring people to you. It's free.

1. Go to <https://search.google.com/search-console> and sign in with your Google
   account.
2. Click **Add property** → choose the **URL prefix** box (the right-hand one) →
   enter `https://snackua.com` → **Continue**.
3. On the verification screen, open **HTML tag**. It shows a line like:
   ```html
   <meta name="google-site-verification" content="AbC123...xyz" />
   ```
   Copy **only the value inside `content="..."`** (e.g. `AbC123...xyz`), not the
   whole tag.
4. Open `scripts/seo.config.js`, find `GSC_VERIFICATION = ''`, and paste the
   value between the quotes:
   ```js
   const GSC_VERIFICATION = 'AbC123...xyz';
   ```
5. Commit and push (or ask me to). Wait a few minutes for the site to redeploy,
   then back in Search Console click **Verify**.
6. Once verified: left menu → **Sitemaps** → enter `sitemap.xml` → **Submit**.
7. Optional but worth it: paste `https://snackua.com` into the **URL inspection**
   bar at the top and click **Request indexing**, so Google looks sooner.

That's it. Over the next days/weeks the **Performance** tab fills with the
searches you're showing up for.

---

## 2. Google Analytics 4 (optional — measures how many people visit)

GA4 tells you how many people land on the site, from where, and what they do.
The event tracking in the site (WhatsApp clicks, etc.) is already written to send
to GA4 the moment you add the ID.

1. Go to <https://analytics.google.com> → **Admin** (gear, bottom-left).
2. Create an **Account** (e.g. "Snackua") if you don't have one, then create a
   **Property** (e.g. "Snackua Website"), with country India and currency INR.
3. Under the property: **Data streams** → **Add stream** → **Web** → URL
   `https://snackua.com`, name "Snackua". Create it.
4. The stream page shows a **Measurement ID** that looks like `G-XXXXXXXXXX`.
   Copy it.
5. In `scripts/seo.config.js`, set:
   ```js
   const GA4_ID = 'G-XXXXXXXXXX';
   ```
6. Commit and push / ask me to. After the redeploy, open the site, then check
   GA4 → **Reports** → **Realtime**; you should see yourself.

Tip: in GA4 Admin you can **link** Search Console to GA4 so search queries show
up alongside your traffic.

---

## 3. Point snackua.in at snackua.com (one DNS change at GoDaddy)

You own `snackua.in`, but right now it's a parked GoDaddy page, separate from
your live site on `snackua.com`. Google treats two domains as two different
sites, which splits your ranking. The fix is a **301 redirect** so `snackua.in`
sends everyone (and Google) to `snackua.com`.

1. Sign in at GoDaddy → **My Products** → next to **snackua.in** click the three
   dots → **Manage DNS** (or **Domain Settings**).
2. Find **Forwarding** (sometimes under the "Additional Settings" or
   "Forwarding" section) → **Add Forwarding** / **Set up**.
3. Forward **to**: `https://snackua.com`
   - Forward type: **Permanent (301)**
   - **Masking: OFF** (masking keeps the snackua.in address bar and hides the
     real URL — bad for SEO. Leave it off so the browser truly lands on
     snackua.com.)
   - Settings: forward the whole domain (and tick "forward www" if offered).
4. Save. It can take a little while to take effect. Test by visiting
   `http://snackua.in` — it should end up on `https://snackua.com`.

> Note: your contact email is still `hello@snackua.in`. Email is separate from
> web forwarding and keeps working — this change only affects web visitors.
> If you'd rather make `snackua.in` the main site instead, tell me and we'll
> flip the canonical the other way; just know the current SEO history is on
> `.com`.

---

## After any of the above

Push the change (or ask me) and GitHub Actions redeploys in a couple of minutes.
To confirm the Google tags are live, open the site, right-click → **View page
source**, and search for `google-site-verification` or `gtag/js`.
