// Checks a running copy of the site. Usage: node tools/qa.cjs <address> <axe.min.js> <results.json>
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [base, axe, out] = process.argv.slice(2);
const cfg = n => JSON.parse(fs.readFileSync(path.join(__dirname, '../config', n + '.json')));
const site = cfg('site'), products = cfg('products'), R = [];
const ok = (name, pass, info = '') => R.push({ name, pass: !!pass, info: String(info).slice(0, 600) });
const P = ['/', ...site.nav.map(n => n.path), '/privacy-terms', '/thank-you', '/nope'];
(async () => {
  const b = await chromium.launch();
  const jobs = [];
  for (const [size, w, h] of [['desktop', 1440, 900], ['tablet', 820, 1180], ['mobile', 390, 844], ['small', 320, 640]]) jobs.push((async () => {
    const c = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: 'reduce' });
    await Promise.all(P.map(async p => {
      const g = await c.newPage(), errs = [], bad = [];
      g.on('console', m => m.type() === 'error' && !(p === '/nope' && /404/.test(m.text())) && errs.push(m.text())); g.on('pageerror', e => errs.push(e.message));
      g.on('response', r => r.status() >= 400 && !r.url().endsWith('/nope') && bad.push(r.url()));
      const r = await g.goto(base + p, { waitUntil: 'load' });
      await g.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 500) { scrollTo(0, y); await new Promise(r => setTimeout(r, 40)); } });
      await g.waitForTimeout(300);
      const s = await g.evaluate(() => ({ over: document.documentElement.scrollWidth - innerWidth, broken: [...document.images].filter(i => !i.complete || !i.naturalWidth).length, h1: document.querySelectorAll('h1').length, small: [...document.querySelectorAll('.btn,.navbtn,.social a,.social summary')].filter(e => e.offsetParent && !e.closest('.menu') && (e.getBoundingClientRect().height < 40 || e.getBoundingClientRect().width < 40)).length }));
      ok(`${size} ${p}`, r.status() === (p === '/nope' ? 404 : 200) && !errs.length && !bad.length && s.over <= 0 && !s.broken && s.h1 === 1 && !s.small, JSON.stringify({ status: r.status(), errs, bad, ...s }));
      if (axe && (size === 'desktop' || size === 'mobile')) {
        const t = await c.newPage(); await t.goto(base + p); await t.evaluate(fs.readFileSync(axe, 'utf8'));
        const v = await t.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'] }).then(r => r.violations.map(v => v.id + ': ' + v.nodes.slice(0, 3).map(n => n.target + ' ' + (n.any[0]?.message || '')).join(' | '))));
        ok(`accessibility ${size} ${p}`, !v.length, v.join('\n')); await t.close();
      }
      await g.close();
    }));
    await c.close();
  })());

  jobs.push((async () => { // every link on every page
    const c = await b.newContext(), g = await c.newPage(), inside = new Set(), outside = new Set(); let unsafe = 0;
    for (const p of P) { await g.goto(base + p); for (const a of await g.$$eval('a[href]', a => a.map(x => ({ h: x.href, t: x.target, r: x.rel })))) { if (a.h.startsWith(base)) inside.add(a.h); else { outside.add(a.h); if (a.t !== '_blank' || !a.r.includes('noopener')) unsafe++; } } }
    const dead = []; await Promise.all([...inside].map(async u => { const q = await c.newPage(), r = await q.goto(u); if (r.status() !== 200 && !u.includes('/nope')) dead.push(u); const id = new URL(u).hash.slice(1); if (id && !await q.$('#' + id)) dead.push(u); await q.close(); }));
    ok(`inside links work (${inside.size})`, !dead.length, dead);
    const norm = u => new URL(u).href, want = new Set([...site.social.flatMap(s => s.accounts.map(a => a.url)), site.join.url, ...Object.values(site.links), ...products.filter(p => p.url).map(p => p.url)].map(norm));
    ok(`outside links match the approved list (${outside.size})`, [...outside].every(u => want.has(u)) && [...want].every(u => outside.has(u)), [...outside].filter(u => !want.has(u)).concat([...want].filter(u => !outside.has(u))));
    ok('outside links open safely in a new tab', unsafe === 0, unsafe); await c.close();
  })());

  jobs.push((async () => { // account selectors, phone menu, keyboard
    const c = await b.newContext({ viewport: { width: 390, height: 844 } }), g = await c.newPage(); await g.goto(base);
    for (const s of site.social.filter(s => s.accounts.length > 1)) {
      const d = g.locator('.topbar details', { hasText: s.platform }); await d.locator('summary').click();
      const boxes = await d.locator('.menu a').evaluateAll(a => a.map(x => { const r = x.getBoundingClientRect(); return r.width > 0 && r.left >= 0 && r.right <= innerWidth; }));
      ok(`${s.platform} selector shows ${s.accounts.length} accounts on a phone`, boxes.length === s.accounts.length && boxes.every(Boolean), boxes);
      const [pop] = await Promise.all([c.waitForEvent('page'), d.locator('.menu a').last().click()]); await pop.close();
      if (!await d.evaluate(e => e.open)) await d.locator('summary').click();
      await g.keyboard.press('Escape'); ok(`${s.platform} selector closes with Escape`, !await d.evaluate(e => e.open));
    }
    await g.click('.navbtn'); ok('phone menu opens with every page', await g.locator('#nav a:visible').count() === site.nav.length);
    await g.click('#nav a[href="/events"]'); await g.waitForURL('**/events'); ok('phone menu goes to the page', true);
    await g.keyboard.press('Tab'); ok('first Tab reaches the skip link', await g.evaluate(() => document.activeElement.className === 'skip')); await c.close();
  })());

  for (const [label, iso, zone, free] of [['Dec 30', '2026-12-30T12:00:00-05:00', 'America/New_York', true], ['Jan 7 11:59 PM ET', '2027-01-07T23:59:00-05:00', 'America/Los_Angeles', true], ['Jan 8 12:01 AM ET', '2027-01-08T00:01:00-05:00', 'America/New_York', false], ['Jan 8 12:01 AM ET seen from Tokyo', '2027-01-08T00:01:00-05:00', 'Asia/Tokyo', false]]) jobs.push((async () => {
    const c = await b.newContext({ timezoneId: zone }), g = await c.newPage(); await g.clock.setFixedTime(new Date(iso)); await g.goto(base + '/marketplace');
    const t = await g.locator('.offers').innerText(), n = (t.match(/Free through January 7, 2027/g) || []).length;
    ok(`promotion at ${label}`, free ? n === 2 : n === 0 && (t.match(/Regular price/g) || []).length === 2, t.replace(/\s+/g, ' ')); await c.close();
  })());

  jobs.push((async () => {
    const c = await b.newContext(), g = await c.newPage(); await g.clock.setFixedTime(new Date('2026-12-30T12:00:00-05:00')); await g.goto(base + '/marketplace'); const t = await g.innerText('body');
    ok('only two products have a purchase button', await g.locator('.buy a[href*="shop.beacons.ai/mzcookie/"]:visible').count() === 2); ok('Business in a Box is not offered', !/business in a box/i.test(t));
    ok('held products have no link or price', !/\$(37|97|197)/.test(t));
    await g.goto(base + '/contact?topic=coaching'); ok('contact topic is chosen from the link', await g.inputValue('#topic') === 'coaching');
    await g.click('form button'); ok('empty form is not sent', g.url().includes('/contact')); await c.close();
    const s = await b.newContext({ javaScriptEnabled: false }), q = await s.newPage(); await q.goto(base); ok('works without scripts without a stale promotion', await q.locator('.buy a[href*="shop.beacons.ai/mzcookie/"]:visible').count() === 0 && await q.locator('#nav a:visible').count() === site.nav.length); await s.close();
  })());
  (await Promise.allSettled(jobs)).forEach(j => j.reason && ok('check could not finish', false, j.reason.message)); await b.close();
  fs.writeFileSync(out, JSON.stringify({ address: base, when: new Date().toISOString(), passed: R.filter(r => r.pass).length, failed: R.filter(r => !r.pass).length, results: R }, null, 1));
  console.log(`passed ${R.filter(r => r.pass).length}, failed ${R.filter(r => !r.pass).length}`); R.filter(r => !r.pass).forEach(r => console.log('FAIL', r.name, r.info));
})();

