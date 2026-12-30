import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { offer, money, validate } from './src/pricing.mjs';
import { pages } from './src/pages.mjs';

const root = import.meta.dirname, out = path.join(root, 'dist');
const cfg = n => JSON.parse(fs.readFileSync(path.join(root, 'config', n + '.json'), 'utf8'));
const site = cfg('site'), products = cfg('products'), promotions = cfg('promotions'), events = cfg('events'), icons = cfg('icons');

const problems = validate(products, promotions);
if (problems.length) { console.error('Build stopped. Fix config/products.json:\n- ' + problems.join('\n- ')); process.exit(1); }

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const ext = (url, label, cls = '') => `<a${cls ? ` class="${cls}"` : ''} href="${esc(url)}" target="_blank" rel="noopener">${label}<span class="sr"> (opens in a new tab)</span></a>`;
const icon = n => icons[n] ? `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${icons[n]}"/></svg>` : `<b class="wordmark" aria-hidden="true">Skool</b>`;
const now = Date.now();

// Price and button for one product. Both sides of the promotion are written into the page; app.js shows the right one for the visitor's date.
function buy(p) {
  const o = offer(p, promotions, now);
  if (o.state === 'not-for-sale') return `<p class="status">${esc(p.status)}</p>`;
  const promo = p.promotion && promotions[p.promotion];
  const regular = `<p class="price"><strong>${money(p.price)}</strong></p>${ext(p.url, `Get ${esc(p.name)}`, 'btn gold')}`;
  if (!promo) return `<div class="buy">${regular}</div>`;
  const after = p.deliveryVerified === true && promo.cutoffConfirmedByOwner === true && p.readiness === 'GREEN' ? regular
    : `<p class="price"><span>Regular price</span> <strong>${money(p.price)}</strong></p><p class="fine">The free offer ended ${esc(promo.endsLabel)}. Checkout will reopen here after the regular price and access are confirmed.</p><a class="btn line" href="/contact?topic=tool">Ask about access</a>`;
  return `<div class="buy" data-ends="${esc(promo.endsAt)}">
<div data-when="before" hidden><p class="price"><strong>${money(promo.price)}</strong> <s><span class="sr">Regular price </span>${money(p.price)}</s></p><p class="fine">Free through ${esc(promo.endsLabel)}. Regular price ${money(p.price)}. Confirm access and price on the store page.</p>${ext(p.url, `View free offer`, 'btn gold')}</div>
<div data-when="after" hidden>${after}</div><noscript><p class="fine">Regular price: ${money(p.price)}. Enable JavaScript to see the current offer, or <a href="/contact?topic=tool">ask about access</a>.</p></noscript></div>`;
}

const social = where => `<ul class="social" aria-label="Social media">${site.social.map((s, i) => s.accounts.length === 1
  ? `<li>${ext(s.accounts[0].url, icon(s.icon) + `<span class="sr">${s.platform}</span>`)}</li>`
  : `<li><details name="social-${where}"><summary>${icon(s.icon)}<span class="sr">${s.platform}, choose from ${s.accounts.length} accounts</span><i aria-hidden="true"></i></summary><div class="menu"><p>${s.platform}</p>${s.accounts.map(a => ext(a.url, esc(a.label))).join('')}</div></details></li>`).join('')}</ul>`;

const hash = f => crypto.createHash('sha256').update(fs.readFileSync(path.join(root, f))).digest('hex').slice(0, 10);
fs.rmSync(out, { recursive: true, force: true });
fs.cpSync(path.join(root, 'assets'), path.join(out, 'assets'), { recursive: true });
const css = `/assets/site.${hash('src/site.css')}.css`, js = `/assets/app.${hash('src/app.js')}.js`;
fs.copyFileSync(path.join(root, 'src/site.css'), path.join(out, css));
fs.copyFileSync(path.join(root, 'src/app.js'), path.join(out, js));

const joinBtn = ext(site.join.url, site.join.label, 'btn red');
function shell(p) {
  const url = site.domain + (p.path === '/' ? '/' : p.path);
  const org = p.path === '/' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Organization', name: 'AI Legacy Lounge', url: site.domain, logo: site.domain + '/assets/share.jpg', slogan: site.tagline, founder: { '@type': 'Person', name: 'Coach Neik' }, sameAs: [site.join.url] })}</script>` : '';
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.title)}</title><meta name="description" content="${esc(p.description)}">
${p.noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${url}">`}
<meta property="og:type" content="website"><meta property="og:title" content="${esc(p.title)}"><meta property="og:description" content="${esc(p.description)}"><meta property="og:url" content="${url}"><meta property="og:image" content="${site.domain}/assets/share.jpg"><meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#101010"><link rel="icon" href="/assets/icon.png"><link rel="apple-touch-icon" href="/assets/icon.png">
<link rel="preload" href="/assets/fonts/bodoni-moda.woff2" as="font" type="font/woff2" crossorigin><link rel="stylesheet" href="${css}"><script src="${js}" defer></script>${org}</head>
<body class="${p.theme || 'hq'}"><a class="skip" href="#main">Skip to main content</a>
<div class="topbar"><div class="wrap">${social('top')}${joinBtn}</div></div>
<header class="site"><div class="wrap"><a class="logo" href="/"><img src="/assets/ai-legacy-lounge-logo-sm.webp" width="360" height="229" alt="AI Legacy Lounge home"></a>
<button class="navbtn" type="button" aria-expanded="false" aria-controls="nav">Menu</button>
<nav id="nav" aria-label="Main">${site.nav.map(n => `<a href="${n.path}"${n.path === p.path ? ' aria-current="page"' : ''}>${n.label}</a>`).join('')}</nav></div></header>
<main id="main">${p.body}</main>
<footer><div class="wrap"><div class="foot"><div><img src="/assets/ai-legacy-lounge-logo-sm.webp" width="360" height="229" alt="" loading="lazy"><p>${site.tagline}</p></div>
<nav aria-label="Footer">${site.nav.map(n => `<a href="${n.path}">${n.label}</a>`).join('')}<a href="/privacy-terms">Privacy and terms</a></nav><div class="footjoin">${joinBtn}${social('foot')}</div></div>
<p class="fine">Educational resources only. Nothing on this site guarantees income, credit results or funding. Other sites open in a new tab and are run by their own providers.</p><p class="fine">© ${new Date().getFullYear()} Coach Neik, AI Legacy Lounge™</p></div></footer></body></html>`;
}

const all = pages({ site, products, events, esc, ext, buy, joinBtn, social, now });
for (const p of all) {
  const f = p.path === '/' ? 'index.html' : p.path.slice(1) + '.html';
  fs.writeFileSync(path.join(out, f), shell(p));
}
const listed = all.filter(p => !p.noindex);
fs.writeFileSync(path.join(out, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${listed.map(p => `<url><loc>${site.domain}${p.path}</loc></url>`).join('')}</urlset>\n`);
fs.writeFileSync(path.join(out, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${site.domain}/sitemap.xml\n`);
const headers = fs.readFileSync(path.join(root,'netlify.toml'),'utf8').split('[[redirects]]')[0];
const policy = [...headers.matchAll(/^    ([A-Za-z-]+) = "([^"]+)"$/gm)].filter(m => m[1] !== 'Cache-Control').map(m => '  '+m[1]+': '+m[2]).join('\n');
fs.writeFileSync(path.join(out,'_headers'),'/*\n'+policy+'\n/assets/fonts/*\n  Cache-Control: public, max-age=31536000, immutable\n');
fs.writeFileSync(path.join(out,'_redirects'),'/shop /marketplace 301\n/apps /marketplace 301\n/learn /events 301\n');
console.log(`Built ${all.length} pages. Featured offers: ${products.map(p => p.name).join(', ')}`);

