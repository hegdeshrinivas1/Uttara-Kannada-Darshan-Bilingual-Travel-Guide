# Uttara Kannada Darshan

An editorial, framework-free static travel atlas showcasing **Uttara Kannada district, Karnataka** (plus neighboring Byndoor coastal beaches) — where Sahyadri rainforest waterfalls, historic hill shrines, laterite forts, and crescent Konkan bays meet the Arabian Sea across **45 curated destinations**.

Built cleanly with semantic **HTML, CSS, and vanilla JavaScript** (zero runtime build step), **Fraunces + Figtree + Noto Sans Kannada** typography, dark/light theming, interactive **Leaflet + OpenStreetMap** district mapping, curated multi-day itineraries, offline **PWA** caching, and **Netlify Forms**.

![Uttara Kannada Darshan Homepage](./images/homepage-preview.jpg)

---

## Key Features

- **45 Curated Destinations** across beaches, waterfalls, ancient temples, forts, and Western Ghats nature viewpoints — with original descriptions, seasons, entry fees, timings, reaching tips, nearby recommendations, and June–September **Monsoon Caution** alerts.
- **Full Bilingual Support (`ಕನ್ನಡ | EN`)** powered by `/i18n/en.json` and `/i18n/kn.json`, updating UI labels, categories, cards, and HTML `lang` dynamically while persisting preference in `localStorage`.
- **Smart Search & Filters** covering live text + Kannada search, common spelling variants, *"quiet / less crowded"* beach discovery, taluk, best season, entry fee type, **Near me** geolocation distance sorting (Haversine formula), and category filter chips.
- **Interactive District Map** with category-colored Leaflet pins, MarkerCluster grouping, map popups linking straight to place modals and Google Maps, and bounds fitting Uttara Kannada.
- **Curated 2–5 Day Itineraries** with travel-time timelines, clickable place stops, and one-click **Open full route in Google Maps** multi-waypoint links.
- **Rich Place Modals & Deep Links** featuring responsive `<picture>` WebP/JPEG photo galleries + fullscreen lightbox, live **Open-Meteo** weather strips, photo credits, shareable URLs (`/#place=<slug>` and `/#saved=<slugs>`), and Web Share / WhatsApp / copy-link controls.
- **Offline-Ready PWA & High Performance** with `service-worker.js` caching core assets and lazy-loaded `<1600px / <250KB` photography for poor-network ghats, reduced-motion hero video handling, WCAG AA dark & light contrast, and per-place Schema.org `TouristAttraction` JSON-LD.

---

## Project Structure

```text
.
├── index.html             # Semantic landing page, static Netlify contact form & footer
├── 404.html               # Custom 404 fallback page
├── manifest.json          # Web App Manifest (PWA)
├── service-worker.js      # Offline cache (uk-darshan-v3)
├── netlify.toml           # Publish config, CSP/security headers, cache rules & 404 redirect
├── robots.txt             # Search crawler instructions
├── sitemap.xml            # Canonical sitemap
├── README.md
├── css/
│   └── style.css          # Editorial forest/teal/gold theme + dark mode tokens
├── js/
│   ├── app.js             # Filtering, i18n, map, itineraries, modals, JSON-LD & form AJAX
│   └── theme-init.js      # Early theme hydration to prevent light/dark flash
├── data/
│   ├── places.json        # 45 destination records + coordinates, galleries & tips
│   └── itineraries.json   # 5 curated 2–5 day Uttara Kannada routes
├── i18n/
│   ├── en.json            # English translations & place summaries
│   └── kn.json            # Kannada translations & place summaries
├── images/
│   ├── CREDITS.md         # Photographer, license & source attributions
│   ├── homepage-preview.jpg # README homepage preview screenshot
│   └── <slug>*.{jpg,webp} # Compressed primary + -800 responsive variants (< 250 KB each)
└── videos/
    ├── hero-coast.mp4     # 8s looping coastal hero clip (muted, reduced-motion aware)
    └── hero-coast.webm    # WebM variant
```

---

## 1. Run & Test Locally

Because `places.json`, `itineraries.json`, and `/i18n/*.json` are loaded via `fetch()`, serve the folder over a local HTTP server rather than opening `index.html` with `file://`.

### Option A — VS Code Live Preview (Recommended in Editor)

1. Open the project folder in **VS Code**.
2. Install **Live Preview** (`ms-vscode.live-server`) or **Live Server** (`ritwickdey.LiveServer`).
3. Right-click `index.html` → **Show Preview** (or click **Go Live** in the bottom status bar).

### Option B — Node or Python CLI

```bash
# Using Node
npx serve .

# Or using Python 3
python -m http.server 8080
```

Visit `http://localhost:3000` (for `npx serve`) or `http://localhost:8080`.

> **Note about local form testing:** Submitting the contact form on `localhost` shows *"Form submission requires Netlify hosting..."* because Netlify Forms handles `POST /` only when deployed on Netlify's edge network.

---

## 2. Push to GitHub

1. Create a new empty repository on [GitHub](https://github.com/new) (for example, `uttara-kannada-darshan`) without adding a duplicate README or `.gitignore`.
2. In your project folder terminal, run:

```bash
git init
git add .
git commit -m "Initial commit: Uttara Kannada Darshan travel guide"
git branch -M main
git remote add origin https://github.com/<your-github-username>/uttara-kannada-darshan.git
git push -u origin main
```

---

## 3. Deploy to Netlify (Free Plan)

1. Sign in to [Netlify](https://app.netlify.com/) with your GitHub account.
2. Click **Add new site → Import an existing project → Deploy with GitHub**.
3. Authorize GitHub access and select your repository (`uttara-kannada-darshan`).
4. Confirm the build settings (read automatically from `netlify.toml`):
   - **Branch to deploy:** `main`
   - **Build command:** *(leave blank — pure static site)*
   - **Publish directory:** `.`
5. Click **Deploy site**. Within ~30 seconds your site goes live on `<random-name>.netlify.app`, and every future `git push` updates it automatically.

---

## 4. Connect Contact Form Emails to Your Inbox

The static form in `index.html` already includes Netlify Forms wiring (`name="contact"`, `method="POST"`, `data-netlify="true"`, `data-netlify-honeypot="bot-field"`, a hidden `form-name`, and a custom email `subject` field), plus AJAX submission in `js/app.js`.

Follow these steps once your site is deployed on Netlify so submissions are emailed to you:

1. **Enable Form Detection (required once on new Netlify sites):**
   - Open your project in the **Netlify Dashboard**.
   - Go to **Project configuration → Forms** (or **Forms → Form detection** in the sidebar) and click **Enable form detection**.
   - Trigger one redeploy (**Deploys → Trigger deploy → Deploy site**, or push any commit) so Netlify parses `index.html` and registers the `contact` form.
2. **Add Your Email Notification:**
   - Go to **Forms → Form notifications** (or **Project configuration → Notifications → Emails and webhooks → Form submission notifications**).
   - Click **Add notification → Email notification**.
   - **Event to listen for:** `New form submission`
   - **Form:** `contact` (or `Any form`)
   - **Email to notify:** enter your Gmail / preferred inbox address and click **Save**.
3. **Confirm Verification (if using a different inbox):**
   - If the recipient address differs from your Netlify team account email, Netlify sends an opt-in confirmation link — open your inbox and click **Confirm** before notifications begin.
4. **Test Live & Inspect Submissions:**
   - Submit a test message on your live `.netlify.app` URL.
   - Check your inbox (including Spam/Promotions the first time) and verify the entry under **Netlify Dashboard → Forms → `contact`**.

---

## 5. Connect Your Custom `.in` Domain

1. In Netlify Dashboard, go to **Domain management → Add a domain** and enter your `.in` domain (for example, `uttarakannadadarshan.in`).
2. Configure DNS records at your domain registrar:
   - **Option A — Netlify DNS (Recommended):** Point your registrar's nameservers to the four Netlify DNS nameservers displayed in Netlify.
   - **Option B — External DNS:**
     - Apex (`@`) `A` record → `75.2.60.5`
     - `www` `CNAME` record → `<your-site-name>.netlify.app`
3. Wait for DNS propagation, then click **Verify DNS configuration** and **Provision certificate** under **HTTPS** for free Let's Encrypt SSL.
4. Replace the placeholder `https://uttarakannadadarshan.in` URLs in `index.html` (canonical, Open Graph, Twitter cards), `js/app.js` (`baseDomain` for JSON-LD), `sitemap.xml`, and `robots.txt` with your live domain.

---

## 6. Customization Guide

### Adding or Updating a Place

1. Prepare properly licensed photography (`<= 1600px` wide, strictly `< 250 KB` each) inside `/images/`:
   - Primary files: `<slug>.jpg`, `<slug>.webp`, `<slug>-800.jpg`, `<slug>-800.webp`
   - Optional gallery photos: `<slug>-2.jpg`, etc.
   - Document the photographer, license, and source URL in `/images/CREDITS.md`.
2. Add or edit the entry in `/data/places.json` matching the existing fields:
   - Core metadata: `id`, `slug`, `name`, `kannadaName`, `taluk`, `category[]`, `searchAliases[]`, `shortDesc`, `longDesc`
   - Visitor info: `bestSeason`, `seasonTags[]`, `entryFee`, `feeType`, `timings`, `howToReach`, `nearby[]`, `tips[]`, `monsoonCaution`
   - Map & media: `lat`, `lng`, `mapsQuery`, `photo`, `photoWidth`, `photoHeight`, `photoAlt`, optional `photoPosition` (e.g. `"center 65%"` for portrait crops), `photoCredit`, `gallery[]`, `verified`
3. Add matching `places.<slug>.name` and `places.<slug>.shortDesc` keys in both `/i18n/en.json` and `/i18n/kn.json`.
4. Update the static destination counts in `index.html`, `404.html`, and this `README.md`, and bump `CACHE_NAME` in `service-worker.js` so returning visitors fetch the updated catalog.

### Adding Another Language

1. Copy `/i18n/en.json` to `/i18n/<lang-code>.json` (e.g., `/i18n/hi.json` or `/i18n/mr.json`) and translate all UI strings and `places.<slug>` descriptions.
2. Add the language code option to the language switcher in `index.html` and extend `setLanguage(lang)` in `js/app.js`.

---

## Media Credits & Attribution

All Wikimedia Commons images and the hero coastal clip are credited with creator names and Creative Commons / public domain licenses in [`/images/CREDITS.md`](./images/CREDITS.md).

Curated and built by **Shrinivas Hegde**.
