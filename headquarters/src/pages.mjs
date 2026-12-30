export function pages({ site, products, events, esc, ext, buy, joinBtn, now }) {
  const by = id => products.find(p => p.id === id), group = g => products.filter(p => p.group === g);
  const L = site.links;
  const creds = ['Certified AI Consultant', 'Certified AI Coach', 'Certified Prompt Design Professional', 'Founder and Lead Trainer, CWDP Certification', 'Founder and Executive Publisher, Legacy Press™'];
  const photo = `<img src="/assets/coach-neik.webp" srcset="/assets/coach-neik-sm.webp 640w, /assets/coach-neik.webp 1100w" sizes="(max-width:900px) 100vw, 50vw" width="1100" height="1100" alt="Coach Neik, smiling in a black blazer with a gold name necklace">`;
  const free = p => `<article class="offer" id="${p.id}"><h3>${esc(p.name)}</h3><p class="lead">${esc(p.summary)}</p><p>${esc(p.detail)}</p><p class="for"><b>Made for:</b> ${esc(p.bestFor)}.</p>${buy(p)}</article>`;
  const head = (h, t, extra = '') => `<section class="head"><div class="wrap"><h1 class="metal">${h}</h1><p class="lead">${t}</p>${extra}</div></section>`;
  const houses = `<section class="houses" aria-labelledby="houses"><div class="wrap"><h2 id="houses">Three more houses, one address</h2></div><div class="wrap trio">
<a class="house cwdp" href="/cwdp"><h3>CWDP Certification</h3><p>Certified Wealth Development Professional. A 24-week path in three tiers.</p><span>Enter CWDP</span></a>
<a class="house press" href="/legacy-press"><h3>Legacy Press™</h3><p>People. Progress. Possibilities. A new edition every Sunday.</p><span>Open Legacy Press</span></a>
<a class="house court" href="/messy-love-court"><img src="/assets/messy-love-court-logo.webp" width="1100" height="1099" loading="lazy" alt="Messy Love Court. Where your self-worth gets its verdict."><span>Enter the court</span></a></div></section>`;
  const joinBand = `<section class="joinband"><div class="wrap"><h2>Pull up a seat in the Lounge</h2><p>The community lives on Skool. Learn next to Coach Neik and other creators and entrepreneurs.</p>${ext(site.join.url, site.join.label, 'btn gold')}</div></section>`;

  const live = events.filter(e => !e.ends || Date.parse(e.ends) > now);
  return [
    { path: '/', title: 'AI Legacy Lounge™ | Coach Neik', description: 'Coach Neik helps creators and entrepreneurs learn AI, build digital products and run a business on real systems. Join, learn, buy tools or book coaching.', body: `
<section class="hero"><div class="heroimg">${photo}</div><div class="wrap"><div class="herotext"><h1 class="metal sweep">${site.tagline}</h1>
<p class="lead">I’m Coach Neik. I help creators and entrepreneurs understand AI, turn what they know into digital products, and run the business on systems that hold up.</p>
<div class="actions">${ext(site.join.url, 'Join the community', 'btn gold')}<a class="btn line" href="/marketplace">Shop the tools</a></div></div></div></section>
<section class="doors" aria-labelledby="doors"><div class="wrap"><h2 id="doors">What did you come to do?</h2><ul>
<li><a href="/events"><b>Learn</b><span>Live classes and hands-on workshops you can follow as a beginner.</span></a></li>
<li><a href="/marketplace"><b>Buy a tool</b><span>Apps that check your offer, plan your business and guide your content.</span></a></li>
<li><a href="/coaching"><b>Work with me</b><span>AI consulting, coaching and business systems, one on one.</span></a></li>
<li><a href="/community"><b>Join in</b><span>The Legacy Lounge Lab on Skool, where the everyday conversation happens.</span></a></li></ul></div></section>
<section class="offers" aria-labelledby="start"><div class="wrap"><h2 id="start">Two good places to start</h2><div class="pair">${free(by('offer-x-ray'))}${free(by('business-blueprint-express'))}</div></div></section>
<section class="who"><div class="wrap"><div><h2>Who is Coach Neik?</h2><p class="lead">Schneik Carpenter, known as Coach Neik, is a certified AI consultant and coach who teaches in plain language and builds in the room with you.</p><a class="more" href="/about">Read more about Coach Neik</a></div><ul class="creds">${creds.map(c => `<li>${c}</li>`).join('')}</ul></div></section>
${houses}${joinBand}` },

    { path: '/about', title: 'About Coach Neik | AI Legacy Lounge™', description: 'Coach Neik is a certified AI consultant and coach, founder of the CWDP Certification and publisher of Legacy Press™.', body: `
<section class="hero about"><div class="heroimg">${photo}</div><div class="wrap"><div class="herotext"><h1 class="metal">Coach Neik</h1><p class="lead">Schneik Carpenter helps creators and entrepreneurs build AI literacy, workflows, digital products and business systems.</p><div class="actions"><a class="btn gold" href="/coaching">Work with Coach Neik</a>${ext(L.coachProfile, 'Skool profile', 'btn line')}</div></div></div></section>
<section class="band"><div class="wrap split"><h2>Credentials and roles</h2><ul class="creds">${creds.map(c => `<li>${c}</li>`).join('')}</ul></div></section>
<section class="band alt"><div class="wrap split"><h2>What the Lounge stands for</h2><div><p class="lead">Practical learning, useful tools, and work that outlasts the moment.</p><p>AI Legacy Lounge™ brings Coach Neik’s classes, tools, certification and publications together, so you can find the next step without hunting for it.</p></div></div></section>${joinBand}` },

    { path: '/community', title: 'Community | AI Legacy Lounge™', description: 'Join the Legacy Lounge Lab on Skool and learn alongside Coach Neik, creators and entrepreneurs.', body: `
${head('Join the Legacy Lounge Lab', 'The AI Legacy Lounge™ community on Skool. It is home base for learning alongside Coach Neik and other creators and entrepreneurs.', `<div class="actions">${ext(site.join.url, site.join.label, 'btn gold')}</div>`)}
<section class="band"><div class="wrap split"><h2>How joining works</h2><ol class="steps"><li>Choose the Join button. The community’s About page opens on Skool in a new tab.</li><li>Read what is inside and which membership options are open.</li><li>Create your Skool account there, or sign in if you already have one.</li></ol></div></section>
<section class="band alt"><div class="wrap split"><h2>Want to talk first?</h2><div><p>Send a message from the contact page, or visit Coach Neik’s Skool profile.</p><div class="actions"><a class="btn line" href="/contact">Send a message</a>${ext(L.coachProfile, 'Visit the Skool profile', 'btn line')}</div></div></div></section>` },

    { path: '/marketplace', title: 'App and Digital Tool Marketplace | AI Legacy Lounge™', description: 'AI tools from Coach Neik for checking an offer, planning a business and creating content.', body: `
${head('Apps and digital tools', 'The tools with a button are open to you today. Every other tool shows where it stands.')}
<section class="offers"><div class="wrap"><h2>Ready for you now</h2><div class="pair">${products.filter(p => p.readiness === 'GREEN').map(free).join('')}</div></div></section>
<section class="pathway" aria-labelledby="path"><div class="wrap"><h2 id="path">The Move the Product™ path</h2><p class="lead">Four tools that work in order, from first idea to finished creative.</p><ol>${group('path').map(p => `<li><h3>${esc(p.name)}</h3><p>${esc(p.summary)}</p>${p.readiness === 'GREEN' ? `<a class="more" href="#${p.id}">Available now</a>` : `<p class="status">${esc(p.status)}</p>`}</li>`).join('')}</ol></div></section>
<section class="band alt" aria-labelledby="studio"><div class="wrap split"><h2 id="studio">Creative studio tools</h2><dl class="tools">${group('studio').map(p => `<div><dt>${esc(p.name)}</dt><dd>${esc(p.summary)} <span class="status">${esc(p.status)}</span></dd></div>`).join('')}</dl></div></section>
<section class="band"><div class="wrap split"><h2>How buying works</h2><div><p>Checkout happens on Coach Neik’s Beacons store, which handles your order and delivery under its own terms. No payment is taken on this site.</p><p>Not sure which tool fits? <a href="/contact">Ask before you buy</a>.</p></div></div></section>` },

    { path: '/coaching', title: 'Coaching and Consulting | AI Legacy Lounge™', description: 'AI consulting, AI coaching and business systems with Coach Neik.', body: `
${head('Coaching and consulting', 'Bring the business problem. We will work out where AI helps, where it does not, and what to build first.', `<div class="actions"><a class="btn gold" href="/contact?topic=coaching">Ask about coaching</a></div>`)}
<section class="band"><div class="wrap split"><h2>AI consulting and coaching</h2><div><p class="lead">Guidance on applying AI in your creative or business work.</p><p>For owners and creators who want someone experienced beside them while they choose tools, set rules for using them, and get comfortable with the results.</p></div></div></section>
<section class="band alt"><div class="wrap split"><h2>Business systems</h2><div><p class="lead">Organized workflows that fit how you work.</p><p>For businesses that run on memory. Offers, content and operations get written down and set up so the work can repeat without you rebuilding it each time.</p></div></div></section>
<section class="band"><div class="wrap split"><h2>How to start</h2><div><p class="lead">Send a short message about your business and what you need help with.</p><p>Scope and price are agreed with you before any work begins.</p></div></div></section>` },

    { path: '/events', title: 'Workshops and Events | AI Legacy Lounge™', description: 'Live classes and workshops with Coach Neik, including the Wednesday Business Class.', body: `
${head('Workshops and events', 'Live classes with Coach Neik. Come ready to work.')}
${live.map((e, i) => `<section class="band${i % 2 ? ' alt' : ''}"><div class="wrap split"><div><h2>${esc(e.name)}</h2><p class="when">${esc(e.when)}</p></div><div><p class="lead">${esc(e.text)}</p>${e.dates.length ? `<ul class="dates" aria-label="Class dates">${e.dates.map(d => `<li>${d}</li>`).join('')}</ul>` : ''}<p>${esc(e.status)}</p><div class="actions">${e.dates.length ? `<a class="btn gold" href="/contact?topic=event">Ask about a seat</a>` : ext(site.join.url, 'Join the community', 'btn line')}</div>${e.note ? `<p class="fine">${esc(e.note)}</p>` : ''}</div></div></section>`).join('')}` },

    { path: '/cwdp', theme: 'cwdp', title: 'CWDP Certification | Certified Wealth Development Professional', description: 'The Certified Wealth Development Professional path: 24 weeks in three tiers, led by Coach Neik.', body: `
${head('Certified Wealth Development Professional', 'CWDP is a 24-week learning path in three tiers, led by its founder and lead trainer, Coach Neik.', `<div class="actions">${ext(L.cwdp, 'Enter the CWDP community', 'btn brand')}</div>`)}
<section class="porcelain"><div class="wrap"><h2>Three tiers, eight weeks each</h2><ol class="tiers"><li><h3>Foundation</h3><p>Understand the financial story before trying to change the outcome.</p></li><li><h3>Practitioner</h3><p>Build on the foundation with guided professional practice.</p></li><li><h3>Master</h3><p>Learn how funding, contracting, readiness and scaling work together.</p></li></ol></div></section>
<section class="band"><div class="wrap split"><h2>What the program covers</h2><ul class="creds"><li>Credit interpretation</li><li>Business foundations</li><li>AI literacy</li><li>Systems</li><li>Credit and funding readiness education</li></ul></div></section>
<section class="band alt"><div class="wrap split"><h2>Education, not guarantees</h2><p>CWDP does not guarantee any credit outcome, approval or funding, and it is not legal, financial or credit-repair advice. Course materials are for enrolled students and are not published here.</p></div></section>` },

    { path: '/legacy-press', title: 'Legacy Press™ | AI Legacy Lounge™', description: 'Legacy Press™ is the weekly publication of AI Legacy Lounge™. A new edition every Sunday.', body: `
${head('Legacy Press™', 'People. Progress. Possibilities. The weekly publication of AI Legacy Lounge™, founded and published by Coach Neik.', `<div class="actions">${ext(L.legacyPress, 'Read the latest edition', 'btn gold')}</div>`)}
<section class="band"><div class="wrap split"><h2>A new edition every Sunday</h2><div><p class="lead">Legacy Press opens in a new tab at press.ailegacylounge.com.</p><p>You can read the latest edition there and choose to subscribe.</p></div></div></section>${joinBand}` },

    { path: '/messy-love-court', theme: 'court', title: 'Messy Love Court™ | Where Your Self-Worth Gets Its Verdict', description: 'Messy Love Court™ by Coach Neik. Where your self-worth gets its verdict.', body: `
<section class="courtroom"><div class="wrap"><h1 class="sr">Messy Love Court™</h1><img src="/assets/messy-love-court-logo.webp" width="1100" height="1099" alt="Messy Love Court logo: a gold scale weighing a broken heart against a whole one, beside a gavel. Where your self-worth gets its verdict."></div></section>
<section class="band"><div class="wrap split"><h2>Where Your Self-Worth Gets Its Verdict.</h2><div><p class="lead">Messy Love Court™ is Coach Neik’s space for looking honestly at confusing relationships and the patterns inside them.</p><p>It runs apart from the business side of the Lounge. The court’s own app and stories are still being reviewed, so nothing is on sale here today.</p><p class="fine">For adults 18 and over. For reflection and entertainment. It is not therapy, a diagnosis or legal advice.</p><div class="actions"><a class="btn line" href="/contact?topic=messy-love-court">Ask about Messy Love Court</a></div></div></div></section>` },

    { path: '/contact', title: 'Contact and Support | AI Legacy Lounge™', description: 'Send a message to AI Legacy Lounge™ about coaching, classes, tools or support.', body: `
${head('Contact and support', 'Tell us what you need. Your message goes to the AI Legacy Lounge™ team.')}
<section class="band"><div class="wrap split"><div><h2>Before you write</h2><p>For help with an order, include the product name and the email you used at checkout.</p><p>Please don’t send passwords, card numbers, Social Security numbers or credit reports.</p><p>You can also reach Coach Neik on ${ext(L.coachProfile, 'Skool')}.</p></div>
<form name="contact" method="POST" action="/thank-you" data-netlify="true" netlify-honeypot="website"><input type="hidden" name="subject" value="New message from ailegacylounge.com (%{submissionId})">
<p class="trap"><label>Leave this empty <input name="website" tabindex="-1" autocomplete="off"></label></p>
<label for="name">Your name</label><input id="name" name="name" autocomplete="name" required maxlength="100">
<label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required maxlength="200">
<label for="topic">What is this about?</label><select id="topic" name="topic" required><option value="">Choose one</option><option value="coaching">Coaching or consulting</option><option value="event">A class or workshop</option><option value="tool">Choosing a tool</option><option value="order">Help with an order</option><option value="cwdp">CWDP Certification</option><option value="messy-love-court">Messy Love Court™</option><option value="other">Something else</option></select>
<label for="message">Message</label><textarea id="message" name="message" rows="6" required maxlength="4000"></textarea>
<p class="fine">We use your details only to answer you. See <a href="/privacy-terms">privacy and terms</a>.</p><button class="btn gold" type="submit">Send message</button></form></div></section>` },

    { path: '/privacy-terms', title: 'Privacy and Terms | AI Legacy Lounge™', description: 'How this website handles your information and links to other sites.', body: `
${head('Privacy and terms', 'How this website works, in plain language.')}
<section class="band"><div class="wrap prose"><h2>What we collect</h2><p>If you send a message from the contact page, we receive your name, email address, topic and message. We use them to answer you. Messages are stored by Netlify, the company that hosts this website. We don’t sell your information. To have a message deleted, ask us through the same form.</p><p>This site has no accounts, checkout, advertising trackers or cookies of its own. The host may process technical details, such as your device and connection, to deliver pages and block abuse.</p>
<h2>Other sites</h2><p>Buttons can lead to Skool, Beacons, Legacy Press and social networks. Those sites have their own terms and privacy practices. Please read them before you share information or buy anything.</p>
<h2>Purchases and memberships</h2><p>Payments are not taken on this website. Orders, downloads and memberships are handled by the site where you complete them, including its refund and support rules. Prices here are in US dollars. If a price here differs from the one at checkout, tell us before you buy.</p>
<h2>Education, not guarantees</h2><p>Content here is educational. It is not legal, financial, credit or professional advice. Nothing here promises income, business results, credit outcomes, approvals or funding.</p>
<h2>Names and content</h2><p>AI Legacy Lounge™, Legacy Press™, CWDP and Messy Love Court™ are names used by their owner. Please don’t copy this site’s text, logos or design without permission.</p></div></section>` },

    { path: '/thank-you', noindex: true, title: 'Message sent | AI Legacy Lounge™', description: 'Your message was sent.', body: head('Your message was sent', 'Thank you. Your note is with the AI Legacy Lounge™ team.', '<div class="actions"><a class="btn gold" href="/marketplace">See the tools</a><a class="btn line" href="/">Back to the homepage</a></div>') },
    { path: '/404', noindex: true, title: 'Page not found | AI Legacy Lounge™', description: 'That page is not here.', body: head('That page isn’t here', 'The address may have changed. Try the marketplace, the events page or the homepage.', '<div class="actions"><a class="btn gold" href="/">Go to the homepage</a><a class="btn line" href="/marketplace">See the tools</a></div>') }
  ];
}
