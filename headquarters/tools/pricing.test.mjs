import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {offer,validate,canSell,canPromote,money} from '../src/pricing.mjs';
const read = n => JSON.parse(fs.readFileSync(new URL('../config/'+n+'.json',import.meta.url)));
const products=read('products'),promos=read('promotions'),x=products[0],b=products[1];
test('public settings are valid',()=>assert.deepEqual(validate(products,promos),[]));
for (const p of products) {
 test(p.name+' is an authorized offer, not verified delivery',()=>{assert.equal(canSell(p),false);assert.equal(canPromote(p),true)});
 test(p.name+' is free through Jan 7 Eastern',()=>assert.equal(offer(p,promos,Date.parse('2027-01-07T23:59:59-05:00')).price,0));
 test(p.name+' closes checkout at midnight',()=>assert.equal(offer(p,promos,Date.parse('2027-01-08T00:00:00-05:00')).state,'ended-unconfirmed'));
 test(p.name+' cannot restart sale just from cutoff flag',()=>assert.equal(offer(p,{'new-year-free-tools':{...promos['new-year-free-tools'],cutoffConfirmedByOwner:true}},Date.parse('2027-01-08T00:00:00-05:00')).state,'ended-unconfirmed'));
}
test('regular checkout requires verified delivery and store-price confirmation',()=>{const p={...x,readiness:'GREEN',deliveryVerified:true};assert.equal(canSell(p),true);assert.equal(offer(p,promos,Date.parse('2027-01-08T00:00:00-05:00')).state,'ended-unconfirmed');assert.equal(offer(p,{'new-year-free-tools':{...promos['new-year-free-tools'],cutoffConfirmedByOwner:true}},Date.parse('2027-01-08T00:00:00-05:00')).price,27)});
test('no unauthorized product promotion',()=>assert.equal(canPromote({...x,id:'unknown'}),false));
test('no unverified green',()=>assert.equal(canSell({...x,readiness:'GREEN'}),false));
test('reject unapproved or invalid prices',()=>{for(const price of [undefined,null,-1,NaN,Infinity,'27',0.001]) assert.equal(canSell({...x,readiness:'GREEN',deliveryVerified:true,price}),false);assert.equal(canPromote({...x,priceAuthorized:false}),false)});
test('reject untrusted checkout',()=>{for(const url of ['http://ailegacylounge.store/shop/a','https://ailegacylounge.store.evil.com/shop/a','https://evil.com/shop/a','https://ailegacylounge.store@evil.com/shop/a','https://ailegacylounge.store:1234/shop/a']) assert.equal(canPromote({...x,url}),false)});
test('hold Business in a Box',()=>assert.ok(validate([...products,{...x,id:'business-in-a-box',name:'Business in a Box'}],promos).some(e=>/release hold/.test(e))));
test('unready products cannot appear',()=>assert.ok(validate([...products,{...x,id:'new-tool',readiness:'YELLOW'}],promos).some(e=>/unapproved tools/.test(e))));
test('promotion timing cannot silently change',()=>assert.ok(validate(products,{'new-year-free-tools':{...promos['new-year-free-tools'],endsAt:'2027-01-09T00:00:00-05:00'}}).length));
test('money formatting',()=>{assert.equal(money(27),'$27');assert.equal(money(12.99),'$12.99');assert.equal(money(0),'Free')});
test('direct HTTPS Beacons checkout is restricted to the verified seller and featured product',()=>{assert.equal(canPromote(x),true);assert.equal(canPromote(b),true);for(const url of [b.url,x.url.replace('mzcookie','another-user'),x.url.replace('shop.beacons.ai','shop.beacons.ai.evil.com'),x.url.replace('https:','http:'),x.url.replace('shop.beacons.ai','ailegacylounge.store'),x.url+'&redirect=https://evil.com',x.url+'#malicious']) assert.equal(canPromote({...x,url}),false);});
