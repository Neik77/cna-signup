"""Independent Chromium rehearsal. No external requests or real submissions."""
import os,json,threading
from http.server import ThreadingHTTPServer,SimpleHTTPRequestHandler
from functools import partial
from pathlib import Path
from playwright.sync_api import sync_playwright
root=Path(__file__).resolve().parent.parent
class Server(SimpleHTTPRequestHandler):
 def translate_path(self,path):
  path=super().translate_path(path)
  if not os.path.exists(path) and os.path.isfile(path+'.html'): return path+'.html'
  return path
 def end_headers(self):
  for line in (root/'dist/_headers').read_text().splitlines():
   if line.startswith('/assets'):break
   if line.startswith('  '):
    k,v=line.strip().split(': ',1);self.send_header(k,v)
  super().end_headers()
 def log_message(self,*args):pass
server=ThreadingHTTPServer(('127.0.0.1',0),partial(Server,directory=str(root/'dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
base='http://127.0.0.1:'+str(server.server_port)
results=[]
def check(name,condition,info=None):results.append({'check':name,'passed':bool(condition),'info':info})
with sync_playwright() as p:
 browser=p.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
 pages=['/','/about','/community','/marketplace','/coaching','/events','/cwdp','/legacy-press','/messy-love-court','/contact','/privacy-terms','/thank-you','/404']
 for w,h in [(1440,900),(820,1180),(390,844),(320,640)]:
  c=browser.new_context(viewport={'width':w,'height':h},reduced_motion='reduce')
  page=c.new_page()
  page.route('**/*',lambda route:route.continue_() if route.request.url.startswith(base) else route.abort())
  errors=[]; broken=[]
  page.on('pageerror',lambda e: errors.append(str(e)))
  page.on('console',lambda x: errors.append(x.text) if x.type=='error' else None)
  page.on('response',lambda r: broken.append(r.url) if r.status>=400 else None)
  for path in pages:
   errors.clear();broken.clear()
   r=page.goto(base+path);page.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')")
   page.wait_for_function("Array.from(document.images).every(i=>i.complete)")
   view=page.evaluate("({overflow:document.documentElement.scrollWidth-innerWidth,broken:[...document.images].filter(i=>!i.naturalWidth).length,h1:document.querySelectorAll('h1').length})")
   check(f'{w}px {path}',r.status==200 and not errors and not broken and view['overflow']<=0 and view['broken']==0 and view['h1']==1,{'view':view,'errors':list(errors),'broken':list(broken)})
   if path=='/marketplace' and w in (1440,390):page.screenshot(path=str(root/f'qa-marketplace-{w}.png'),full_page=True)
  page.goto(base)
  if w<1120:
   page.locator('.navbtn').click();check(f'{w}px mobile menu',page.locator('#nav a:visible').count()==9);page.keyboard.press('Escape');check(f'{w}px mobile menu Escape',page.locator('#nav a:visible').count()==0)
  for detail in page.locator('.topbar details').all():
   detail.locator('summary').click()
   check(f'{w}px top social menu',detail.locator('.menu a').evaluate_all('(a)=>a.every(i=>i.getBoundingClientRect().left>=0&&i.getBoundingClientRect().right<=innerWidth)'),detail.inner_text())
   page.keyboard.press('Escape')
  # internal link destinations & fragment routing
  if w==1440:
   links=set()
   for path in pages:
    page.goto(base+path)
    links.update(page.locator('a[href]').evaluate_all('a=>a.map(x=>x.href)'))
   for url in sorted(links):
    if url.startswith(base):
     response=page.goto(url);check('internal '+url.removeprefix(base),response.status==200)
  c.close()
 for date,tz,expected in [('2026-12-30T17:00:00Z','America/Indianapolis',2),('2027-01-08T04:59:59Z','Asia/Tokyo',2),('2027-01-08T05:00:00Z','America/Los_Angeles',0),('2027-01-08T05:01:00Z','America/Indianapolis',0)]:
  c=browser.new_context(timezone_id=tz); page=c.new_page();page.clock.set_fixed_time(__import__('datetime').datetime.fromisoformat(date.replace('Z','+00:00')))
  page.goto(base+'/marketplace')
  check('promo boundary '+date+' '+tz,page.locator('.buy a[href*="shop.beacons.ai/mzcookie/"]:visible').count()==expected)
  if expected==0:check('after cutoff asks about access',page.locator('.buy a[href="/contact?topic=tool"]:visible').count()==2)
  c.close()
 c=browser.new_context(java_script_enabled=False,viewport={'width':390,'height':844});page=c.new_page();page.goto(base+'/marketplace')
 check('no JS navigation',page.locator('#nav a:visible').count()==9)
 check('no JS no stale promo',page.locator('.buy a[href*="shop.beacons.ai/mzcookie/"]:visible').count()==0);c.close()
 c=browser.new_context();page=c.new_page();page.goto(base+'/marketplace');check('no Business in a Box or unverified tools in public catalog',all(x not in page.locator('main').inner_text() for x in ['Business in a Box','Product Check','Move It','Visual Authority Engine']))
 page.goto(base+'/contact?topic=coaching');check('topic preselection',page.locator('#topic').input_value()=='coaching');check('Netlify form registration markup',page.locator('form[data-netlify=true] input[name=form-name]').input_value()=='contact');page.locator('form button').click();check('empty form blocked',page.url.endswith('topic=coaching'));c.close()
 browser.close()
server.shutdown()
(root/'qa-local-results.json').write_text(json.dumps(results,indent=2))
failed=[x for x in results if not x['passed']]
print(f'{len(results)-len(failed)}/{len(results)} passed');print(json.dumps(failed,indent=2));raise SystemExit(bool(failed))
