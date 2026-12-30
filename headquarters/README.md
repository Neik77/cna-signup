# AI Legacy Lounge™ Headquarters

The public website for https://ailegacylounge.com. It is plain HTML built from settings files. No packages are needed to build it.

    npm run build     # writes the site into dist/
    npm test          # checks prices, promotion dates and sale rules

## Where to change things

| To change | Edit |
|---|---|
| Products, prices, what is for sale | `config/products.json` |
| Promotion price and end date | `config/promotions.json` |
| Classes and workshops | `config/events.json` |
| Menu, social accounts, Join button, outside links | `config/site.json` |
| Page wording | `src/pages.mjs` |
| Brand colors | top of `src/site.css`: `:root`, `.cwdp`, `.court` |
| Logos and photos | `assets/` |
| Hosting, security headers, old-address redirects | `netlify.toml` |

## Sale rules the build enforces

- Only a product marked `GREEN` with `priceAuthorized: true` can show a price or a button.
- A `YELLOW` product shows its status and no price or link.
- A `RED` product stops the build.
- Promotions must carry a full date and time zone.

## Ending a promotion

`endsAt` is the first moment the offer is over. After it passes, pages stop saying "Free" by themselves. If `cutoffConfirmedByOwner` is `false`, the page sends people to the store to see the price. Set it to `true` once the store itself charges the regular price, then publish.

## Checking a published copy

    node tools/qa.cjs <address> <path to axe.min.js> <results.json>

## Rollback

`rollback/ionos-headquarters-2026-12-30/` is a copy of the earlier headquarters as visitors received it. The earlier site is still in place at IONOS. On Netlify, open Deploys, choose an earlier deploy, and select Publish deploy.
