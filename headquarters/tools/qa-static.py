"""Validate the built site's local assets, pages, links, form and catalog."""
from pathlib import Path
from urllib.parse import urlsplit
import json
from lxml import html
root=Path(__file__).resolve().parent.parent
dist=root/'dist'
site=json.loads((root/'config/site.json').read_text())
products=json.loads((root/'config/products.json').read_text())
results=[]
def check(label,ok): results.append((label,bool(ok)))
for f in sorted(dist.glob('*.html')):
 doc=html.fromstring(f.read_bytes())
 check(f.name+' single H1',len(doc.xpath('//h1'))==1)
 check(f.name+' title and description',bool(doc.xpath('//title/text()')) and bool(doc.xpath('//meta[@name="description"]/@content')))
 check(f.name+' 8 social networks',len(doc.xpath('//div[@class="topbar"]//ul[@class="social"]/li'))==8)
 check(f.name+' navigation',len(doc.xpath('//nav[@id="nav"]/a'))==len(site['nav']))
 for u in doc.xpath('//a/@href|//img/@src|//script/@src|//link/@href'):
  if not u.startswith('/'):continue
  p=urlsplit(u).path
  if p=='/':p='/index.html'
  target=dist/p.lstrip('/')
  check(f.name+' internal '+u,target.is_file() or target.with_suffix('.html').is_file())
 for a in doc.xpath('//a[starts-with(@href,"https://")]'):
  check(f.name+' external link protections',a.get('target')=='_blank' and 'noopener' in a.get('rel','').split())
 for img in doc.xpath('//img'):
  check(f.name+' image alt',img.get('alt') is not None)
  for choice in img.get('srcset','').split(','):
   if choice.strip():check(f.name+' responsive image',(dist/choice.split()[0].lstrip('/')).is_file())
market=html.fromstring((dist/'marketplace.html').read_bytes())
check('two public listings',len(market.xpath('//article[@class="offer"]'))==2)
check('no Business in a Box, unverified paid apps or VIP listing',not any(x in market.text_content() for x in ['Business in a Box','Product Check','Move It','Visual Authority Engine']))
check('promo alternatives hidden until JS',len(market.xpath('//div[@data-when and @hidden]'))==4)
check('featured direct checkout URLs match approved product records',set(market.xpath('//div[@data-when="before"]//a[contains(@href,"shop.beacons.ai/mzcookie/")]/@href'))=={p['url'] for p in products})
check('broken branded store URL not present in marketplace',not market.xpath('//a[contains(@href,"ailegacylounge.store")]'))
check('no post-cutoff checkout links',not market.xpath('//div[@data-when="after"]//a[contains(@href,"shop.beacons.ai/mzcookie/")]'))
contact=html.fromstring((dist/'contact.html').read_bytes())
check('form registration and required fields',len(contact.xpath('//form[@data-netlify="true"]//input[@name="form-name" and @value="contact"]'))==1 and len(contact.xpath('//form//*[@required]'))==4)
cwdp=html.fromstring((dist/'cwdp.html').read_bytes());check('CWDP links only; no tier content',not cwdp.xpath('//main//ol') and len(cwdp.xpath('//main//a'))==1)
home=html.fromstring((dist/'index.html').read_bytes());press=html.fromstring((dist/'legacy-press.html').read_bytes())
check('Legacy Press home card uses original Shanté news desk portrait',len(home.xpath('//a[contains(@class,"house press")]/img[@src="/assets/legacy-press-shante.webp" and contains(@alt,"Shanté")]'))==1)
check('Legacy Press page uses original Shanté newsroom art',len(press.xpath('//section[@class="press-hero"]//img[@src="/assets/legacy-press-newsroom.webp" and contains(@alt,"Shanté")]'))==1)
check('Legacy Press retains publication destination',site['links']['legacyPress'] in press.xpath('//main//a/@href'))
events=html.fromstring((dist/'events.html').read_bytes())
command=events.xpath('//main/section[.//h2[contains(text(),"Command Creator Lab")]]')
check('Command Creator Lab is a previous $45 paid class',len(command)==1 and 'Previous paid class · $45' in command[0].text_content())
check('Command Creator Lab directs inquiries, not community membership or checkout',len(command)==1 and command[0].xpath('.//a/@href')==['/contact?topic=event'] and 'Ask about the class' in command[0].text_content() and 'Join the community' not in command[0].text_content())
css=next((dist/'assets').glob('site.*.css')).read_text()
check('Legacy Press card and page use dark backgrounds',' .house.press{background:#FAF7F8' not in css and '.house.press{background:linear-gradient(160deg,#160C13,#101010' in css and 'transparent),#101010}.press-hero-grid' in css)
check('no private source files in dist',not any(x.is_file() and x.suffix in ['.json','.mjs','.py','.md','.zip'] for x in dist.rglob('*')))
check('security headers',('frame-ancestors' in (dist/'_headers').read_text() and 'form-action' in (dist/'_headers').read_text()))
check('redirects', '/apps /marketplace 301' in (dist/'_redirects').read_text())
failed=[name for name,ok in results if not ok];print(f'{len(results)-len(failed)}/{len(results)} passed');print('\n'.join(failed))
(root/'qa-static-results.json').write_text(json.dumps({'passed':len(results)-len(failed),'failed':len(failed),'failed_checks':failed},indent=2))
raise SystemExit(bool(failed))
