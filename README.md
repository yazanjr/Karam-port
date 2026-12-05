# Karam Jaber — Personal Portfolio

A fast, dependency-free personal site (HTML, CSS, vanilla JS). Bilingual: Arabic (RTL, default) and English, switched with the button in the header. Light and dark themes follow the visitor's system setting.

## Structure

```
.github/workflows/    deploy.yml publishes the site to GitHub Pages on every push to main
index.html            page markup (Arabic text lives here)
css/styles.css        all styles; design tokens at the top (:root)
js/config.js          ← edit: WhatsApp number, email, default language
js/i18n.js            English translations, keyed by data-i18n
js/main.js            language switch, mobile menu, copy buttons, form → WhatsApp
assets/img/           portrait (cleaned, text removed), OG share image
assets/logos/         client logos (Askaval, Technical Zain Al-Iraq)
```

## Before going live

1. Open `js/config.js` and set the real WhatsApp number (digits only, e.g. `9627XXXXXXXX`) and email.
2. Optionally add more client logos to `assets/logos/` and swap the monogram tiles in the Clients section.
3. Set `og:image` in `index.html` to the absolute URL once the site has a domain.

## How the contact form works

There is no backend. When a visitor submits, the form builds a pre-filled WhatsApp message from their answers and shows a button that opens WhatsApp with it. To receive submissions by email instead, point the form at a service such as Formspree or Netlify Forms.

## Editing text

- Arabic: edit it directly in `index.html`.
- English: edit the matching key in `js/i18n.js` (same `data-i18n` key as the element in the HTML).

## Run locally

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

## Deploy

Pushing to `main` runs the **Deploy to GitHub Pages** workflow, which publishes the site at
`https://<username>.github.io/<repository>/`.

First time only: in the repository go to **Settings → Pages** and set **Source** to **GitHub Actions**.
The site can also be hosted anywhere else that serves static files (Netlify, Vercel, Cloudflare Pages). No build step.
