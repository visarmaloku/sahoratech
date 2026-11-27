# SahoraTech — International Digital Agency Website

A premium multi-page website for **SahoraTech**: websites, social media management,
custom systems, all-in-one growth, an online academy and enterprise IT services.
Built with a real-time WebGL hero, a pinned horizontal project gallery on the home
page, and a dark editorial design system in black, white and electric blue.

## Pages

| Page | File | Purpose |
| ---- | ---- | ------- |
| Home | `index.html` | Hero, manifesto, service overview, packages teaser, process, work, academy |
| Services | `services.html` | Six-service overview and delivery process |
| Packages | `packages.html` | Bundles, full comparison table, social plans, website plans, all-in-one, FAQ |
| Work | `work.html` | Static project grid and studio numbers |
| About | `about.html` | Story, principles, coverage and process |
| Contact | `contact.html` | Contact methods and quote form with service/budget fields |
| Social Media | `services/social-media.html` | Platforms, inclusions, plans, monthly rhythm, FAQ |
| Website Development | `services/website-development.html` | Build types, launch checklist, e-commerce, FAQ |
| Custom Systems | `services/custom-systems.html` | CRM/ERP, booking, dashboards, phases, FAQ |
| All-in-One | `services/all-in-one.html` | Six pillars, first-90-days plan, FAQ |
| Academy | `services/academy.html` | Programming and social media tracks, enrollment, FAQ |
| Enterprise IT | `services/enterprise-it.html` | Support, infrastructure, security, engagement models |

## Tech stack

| Layer      | Choice                                                     |
| ---------- | ---------------------------------------------------------- |
| Build      | [Vite](https://vite.dev/) (multi-page app)                 |
| 3D         | [Three.js](https://threejs.org/) (custom GLSL + bloom)      |
| Motion     | [GSAP](https://gsap.com/) + ScrollTrigger                   |
| Smoothness | [Lenis](https://github.com/darkroomengineering/lenis)       |
| Styling    | Hand-written CSS (custom properties, no framework)          |

No backend is required. The contact form composes an email in the visitor's mail
client, and WhatsApp / LinkedIn links open directly.

## Getting started

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in /dist
npm run preview   # preview the production build
```

Requires Node 18+.

## Project structure

```
index.html                     Home page
services.html                  Services overview
packages.html                  Packages & pricing
work.html                      Project grid
about.html                     About
contact.html                   Contact & quote form
services/*.html                Six individual service pages

partials/head.html             Shared meta, fonts, favicons, JSON-LD
partials/header.html           Logo lockup, desktop nav, mobile menu
partials/footer.html           Footer, social links, page-transition overlay
partials/icons.html            SVG symbol sprite
partials/cta.html              Shared CTA band
partials/toast.html            Case-study placeholder toast

src/main.js                    Page controller: nav state, pricing, transitions,
                               contact prefill, reveals, home-only hero & gallery
src/data/pricing.js            Editable price map (blank = "Custom quote")
src/gl/HeroScene.js            Three.js hero (core, rings, particles, bloom)
src/gl/shaders.js              GLSL for the noise-displaced core
src/styles/base.css            Design tokens, reset, nav, loader, footer
src/styles/sections.css        Home sections and shared components
src/styles/pages.css           Page heroes, service/package/table/FAQ components

public/brand/                  Logo marks and favicon assets
public/og-image.jpg            Social share image (1200×630)
public/robots.txt              Crawler rules
public/sitemap.xml             All 12 page URLs
vite.config.js                 MPA inputs, partial-expansion plugin, nav state
```

### HTML partials

Every page starts with `<!-- include:head -->` and includes the shared chrome:

```html
<!-- include:icons -->
<!-- include:header services -->
...
<!-- include:footer -->
<!-- include:toast -->
```

`vite.config.js` expands these comments at dev and build time. The optional
argument (`services`, `packages`, `work`, `academy`, `about`, `contact`, `home`)
injects `aria-current="page"` on the matching nav links. `src/main.js` also sets
the active state at runtime as a fallback.

To add a page:

1. Create the `.html` file with the includes above and `<body data-page="...">`.
2. Add it to `rollupOptions.input` in `vite.config.js`.
3. Add the link to `partials/header.html` (desktop and mobile) and the footer.
4. Add the URL to `public/sitemap.xml`.

## Editing pricing

All prices live in `src/data/pricing.js`. Values are intentionally blank so the
site never invents a price — blank keys render as **“Custom quote”**.

```js
export const pricing = {
  currency: "EUR",
  note: "Every engagement is scoped individually…",
  prices: {
    "bundle-starter": "",   // → Custom quote
    "bundle-business": "€890 / month", // → renders this text
  },
};
```

Each price appears in the markup as `<span data-price="bundle-business">`. Keep
the key in the HTML and the data file in sync. The `note` is injected into any
element with `data-pricing-note`.

## Editing content

### 1. Replace the six placeholder projects

Project cards live in the home gallery (`index.html`) and the grid
(`work.html`). Each card has a link, artwork, title, description, year and tags.

1. Change `href="#"` on the project link to the real case-study URL.
2. **Remove** the `data-case-study` attribute so the link navigates normally
   instead of showing the “case study coming soon” toast.
3. Update the `aria-label`, `<h3>`, description, year, tags, two-letter monogram
   (`.art__mark`) and category chip (`.art__chip`).
4. Optionally swap the art variant (`art--1` … `art--6`) for a different palette.

The home gallery pin and horizontal distance recalculate automatically.

### 2. Contact details

Search for these values and replace them everywhere they appear:

- Email: `sahoratech@gmail.com` (also in `mailto:` links and form logic)
- WhatsApp: `+38346171622` / display `+383 46 171 622`
  (`https://wa.me/38346171622`)
- LinkedIn: `https://www.linkedin.com/in/sahora-tech-a63bb93b1/`

They appear in `partials/header.html`, `partials/footer.html`,
`contact.html`, the JSON-LD in `partials/head.html` and `setupContactForm()` in
`src/main.js`.

### 3. Domain

The site assumes `https://sahoratech.com/` at the root of the domain. Update it in:

- every page — `<link rel="canonical">` and `og:url`
- `partials/head.html` — `og:image`, `twitter:image` and JSON-LD `url` / `logo`
- `public/robots.txt` — sitemap URL
- `public/sitemap.xml` — every `<loc>`

If you deploy under a subdirectory instead, set `base` in `vite.config.js` and
switch internal links from root-absolute (`/services.html`) to base-relative.

### 4. Contact form

The form validates on the client and then opens the visitor's email app with a
pre-filled message addressed to `sahoratech@gmail.com`.

Quote links can preselect the service: `/contact.html?package=Business` or
`/contact.html?service=Social%20Enterprise`. `setupContactForm()` reads the
`package` / `service` query parameter, selects the matching option (or adds one)
and pre-fills the message.

To collect submissions without email, replace the `mailto:` hand-off in
`setupContactForm()` with a `fetch()` call to a form service (Formspree, Basin, a
serverless function, etc.).

## Motion and accessibility

- `prefers-reduced-motion: reduce` disables the loader, Lenis, scroll pins,
  page transitions and reveals, and renders a single static WebGL frame. The home
  gallery becomes a vertical stack.
- The intro loader shows once per session (`sessionStorage: sahora-intro`) and
  only on the home page.
- The custom cursor is only enabled on fine-pointer devices.
- Keyboard navigation, focus styles, a skip link and ARIA labels are included.
- The hero canvas is decorative (`aria-hidden`), and every page is readable
  without JavaScript.

## Performance notes

- The Three.js hero is loaded as a separate chunk via dynamic `import()` and only
  on the home page, so other pages skip the WebGL payload.
- The renderer pauses when the hero is off-screen or the tab is hidden.
- Pixel ratio is capped (2× desktop, 1.6× mobile) and geometry detail is reduced
  on mobile.
- Fonts are preconnected and loaded from Google Fonts with `display=swap`.

## Deployment

**Live site:** https://sahoratech.com (Netlify project `sahoraservice`, account
`sahoratech@gmail.com`). `www.sahoratech.com` and plain HTTP both 301-redirect to
the HTTPS apex domain. DNS is managed at Hostinger:

| Type  | Name  | Value                        | TTL  |
| ----- | ----- | ---------------------------- | ---- |
| A     | `@`   | `75.2.60.5`                  | 3600 |
| CNAME | `www` | `sahoraservice.netlify.app`  | 300  |

Redeploy with:

```bash
npm run build
npx netlify-cli deploy --prod --no-build --dir dist --site 38ff87e1-6521-453b-bbc9-e3e3beeea199
```

`npm run build` produces a static `dist/` folder with all 12 HTML pages. Deploy it
to Netlify, Vercel, Cloudflare Pages, GitHub Pages or any static host.

The build uses `base: "/"` and root-absolute links, so deploy it at the root of a
domain (for example `https://sahoratech.com/`). Because this is a multi-page site,
each page is a real `.html` file — no SPA rewrite rules are required. If your host
supports clean URLs, map `/services/social-media` to the matching `.html` file
with a rewrite; the site also works fully with the `.html` URLs.
