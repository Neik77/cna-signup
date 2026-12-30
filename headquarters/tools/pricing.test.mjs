import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { offer, validate, canSell } from '../src/pricing.mjs';
const read = n => JSON.parse(fs.readFileSync(new URL(`../config/${n}.json`, import.meta.url)));
const products = read('products'), promos = read('promotions');
const x = products.find(p => p.id === 'offer-x-ray');
const at = s => Date.parse(s);
test('live settings are valid', () => assert.deepEqual(validate(products, promos), []));
test('free until the last second of January 7 Eastern', () => {
  const o = offer(x, promos, at('2027-01-07T23:59:59-05:00'));
  assert.equal(o.state, 'promo'); assert.equal(o.price, 0); assert.equal(o.regular, 27);
});
test('not free from January 8 Eastern, even in earlier time zones', () => {
  assert.equal(offer(x, promos, at('2027-01-07T21:00:00-08:00')).state, 'ended-unconfirmed');
  const yes = { 'new-year-free-tools': { ...promos['new-year-free-tools'], cutoffConfirmedByOwner: true } };
  assert.deepEqual(offer(x, yes, at('2027-01-08T00:00:00-05:00')), { state: 'regular', price: 27 });
});
test('only GREEN, authorized products can be bought', () => {
  assert.deepEqual(products.filter(canSell).map(p => p.id), ['offer-x-ray', 'business-blueprint-express']);
  assert.equal(canSell({ ...x, readiness: 'YELLOW' }), false);
  assert.equal(canSell({ ...x, priceAuthorized: false }), false);
});
test('unsafe settings stop the build', () => {
  assert.match(validate([{ ...x, readiness: 'YELLOW' }], promos)[0], /only GREEN/);
  assert.match(validate([{ ...x, readiness: 'RED', url: null, price: null }], promos)[0], /RED/);
  assert.match(validate([x], { 'new-year-free-tools': { endsAt: '2027-01-08' } })[0], /time zone/);
});
test('Business in a Box is not listed', () => assert.ok(!JSON.stringify(products).match(/business in a box/i)));
