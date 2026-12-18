# HomeTech – official brand website

Static catalogue site for HomeTech (Al Khanjar Gallery, Oman) in Arabic, English and Chinese.
It shows product lines, models, item codes and specifications only — no prices and no checkout.

## Structure

| Path | What it is |
| --- | --- |
| `index.html` | The single page; routes use the URL hash (`#/products/air-conditioners`, `#/p/<id>/<slug>`) |
| `assets/app.js` | Pages, search, airflow hero, forms |
| `assets/i18n.js` | All interface text in `ar`, `en`, `zh` |
| `assets/app.css` | Design tokens and styles (Readex Pro font is bundled in `assets/fonts`) |
| `data/catalog.js` | Generated product data (do not edit by hand) |
| `img/p/` | Product photos (WebP, max 900 px) |
| `src/build_data.py` | Turns the Odoo export (`src/catalog_raw.json`) into `data/catalog.js` |

## Hosting on the HomeTech domain

The site is plain static files, so any static host works:

- **Cloudflare Pages / Netlify**: connect this repository, no build command, output folder `/`.
- **GoDaddy hosting (cPanel)**: upload every file and folder to `public_html`.
- **GitHub Pages**: Settings → Pages → deploy from `main`, root folder, then add the custom domain.

Then point the domain's DNS to the host and add a link from alkhanjargallery.com.

## Updating products

1. Export published HomeTech products from Odoo (fields: name in en/ar, default_code, public_categ_ids,
   description_ecommerce, description_sale, images) into `src/catalog_raw.json`.
2. Run `python3 src/build_data.py`.
3. Commit `data/catalog.js` and any new images in `img/p/`.

## Forms

The business and dealer forms open WhatsApp (+968 9445 7748) with the filled-in request, with an email
fallback to admin@alkhanjargallery.com. They can later be pointed at an Odoo CRM endpoint.
