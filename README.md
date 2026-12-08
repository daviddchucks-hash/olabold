# BOLD website (Phase 1 frontend)

Plain HTML, CSS and JavaScript. No build step, no backend.

## Run locally
Open `index.html` in a browser, or run `python3 -m http.server 8000` in this folder and visit http://localhost:8000.

## Replace before launch
- `assets/js/config.js`: WhatsApp number (digits only, with country code, for example 2348012345678), phone, email, social links.
- `assets/js/products.js`: replace the three sample products.
- `locations.html`, `about.html`, `partnerships.html`: replace placeholder text.
- `<title>` and description of each page if you change the wording.
- Images in `assets/images/` (use JPG or WebP, about 1200 px wide, under 200 KB each):
  hero.jpg, brand-intro.jpg, tailoring.jpg, about-story.jpg, about-craft.jpg, plus one image per product.
- Update the `alt` text of each image to describe the real photo.

## Add a product
Open `assets/js/products.js` and copy one product block. Give it a new unique `id`, set `category` to one of the category ids, add `price` as a number (or `null` for "Price on request"), sizes, colours, `availability` ("in-stock" or "out-of-stock"), `fulfilment` ("ready-made" or "made-to-order") and image paths. Save and upload.

The admin page edits products only in your own browser. To publish those edits, press "Copy catalogue data" and paste the result over the content of `assets/js/products.js`.

## Deploy on GitHub Pages
1. Create a repository on GitHub and upload the contents of this folder so `index.html` is at the top level of the repository (including `.nojekyll`).
2. Open Settings, then Pages.
3. Under Build and deployment, choose Source: Deploy from a branch.
4. Choose branch `main` and folder `/ (root)`, then Save.
5. Wait a minute. The site appears at https://USERNAME.github.io/REPOSITORY/.
All paths are relative, so the repository sub-path works.

## Needs a backend later
Real form delivery, order and appointment storage, admin login, shared product management, image uploads, payments, customer accounts and order tracking. The `api` object in `assets/js/app.js` is the single place to swap for server calls.
