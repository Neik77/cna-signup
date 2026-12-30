# AI Legacy Lounge™ Headquarters — ALL-HQ-001

Coach Neik · https://ailegacylounge.com

This is the existing replacement headquarters, not a new site. Static HTML and genuine brand assets. No hosting, store or domain changes occur when building.

## Build and review
- `npm test` — independent price and release-rule tests.
- `npm run build` — creates **dist/** only. Requires Node 22 or later.
- `python tools/qa-static.py` — static markup, links, assets, checkout rules (requires Python/lxml).
- `python tools/qa-local.py` — optional isolated Chromium/Playwright browser rehearsal, requires installed Chromium and Python Playwright.
- `node tools/qa.cjs <address> <axe.min.js> <results.json>` — browser checks with Playwright and optional axe (dependencies must already be installed).

## Owner controls
| Change | File |
|---|---|
| Public products, authorized regular prices, descriptions and checkout links | config/products.json |
| Promotion dates and checkout confirmation | config/promotions.json |
| Events | config/events.json |
| Header social accounts and destinations | config/site.json |
| Content and brand palette | src/pages.mjs and src/site.css |

Public catalog eligibility is intentionally strict. PROMO is reserved for the two free offers the owner authorized, whose listings were checked but actual customer delivery is still unverified. GREEN requires an approved price, compatible checkout address and verified delivery. All other products belong in the private inventory until their release gates are closed. Business in a Box is excluded until its separate release approval. A product with a checkout URL is not thereby ready.

The free offer ends at midnight January 8, 2027 Eastern. It stops presenting a free checkout on this site automatically (including in another timezone). The checkout is held after the cutoff until actual Beacons price **and** delivery verification are confirmed. This does not change the store price. Only mark cutoffConfirmedByOwner true after validating the store charges $27 AND mark each product GREEN/deliveryVerified true after testing its real customer workflow. Do not use a green flag as a substitute for testing.

CWDP is a separate link only. VIP Product Check and Move the Product are separate class offers; Move It is not assumed to be the same product. Messy Love Court remains separate from the general marketplace. Do not advertise a paid or private tool until its actual purchase and entitlement flow passes.

## Hosting and rollback
The existing Netlify site is the deployment target. Publish **dist/**, never project root. It includes _headers and _redirects for manual deployment, plus Netlify form registration markup. Confirm form receipt and notification, real checkout and delivery, browser/mobile behavior, and external destinations on an isolated candidate before DNS. Maintain the previous IONOS website and the original Netlify deploy for rollback. No domain, DNS, email, payment, or account modifications are implied by this build.

**Dec 30 storefront TLS incident:** The two owner-approved promotions use direct Beacons-hosted product pages for the verified `mzcookie` account while the branded custom domain is unavailable. Both direct listings displayed $0 in a live browser. No purchase, delivery, DNS setting, or Beacons price was changed.

**Legacy Press art:** The home card uses Coach Neik's saved `Shanté at Legacy Press Newsdesk.png`; the publication landing page uses `Shanté Presents in the Legacy Press Newsroom.png`. Web delivery copies are resized, compressed WebP versions in `assets/legacy-press-shante.webp` and `assets/legacy-press-newsroom.webp`. Both retain the original artwork, its composition, and black/fuchsia/silver colors. The card and page use dark backgrounds. The independent Legacy Press publication website is unchanged.
