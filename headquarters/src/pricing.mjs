// Public sale eligibility is separate from owner-approved promotional listing.
export const money = n => n === 0 ? 'Free' : new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:Number.isInteger(n)?0:2}).format(n);
const promoIds = new Set(['offer-x-ray','business-blueprint-express']);
const validPrice = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && Number.isInteger(n*100);
const validCheckout = url => {
  try { const u = new URL(url); return u.protocol === 'https:' && u.hostname === 'ailegacylounge.store' && /^\/shop\/[a-f0-9-]+$/i.test(u.pathname) && !u.username && !u.password && !u.search && !u.hash && !u.port; }
  catch { return false; }
};
export const canSell = p => p.readiness === 'GREEN' && p.deliveryVerified === true && p.priceAuthorized === true && validPrice(p.price) && validCheckout(p.url);
export const canPromote = p => p.readiness === 'PROMO' && promoIds.has(p.id) && p.listingVerified === true && p.priceAuthorized === true && p.price === 27 && p.promotion === 'new-year-free-tools' && validCheckout(p.url);
export function offer(p, promotions, now = Date.now()) {
  if (!canSell(p) && !canPromote(p)) return {state:'not-for-sale'};
  const promo = p.promotion && promotions[p.promotion];
  if (!promo) return canSell(p) ? {state:'regular',price:p.price} : {state:'not-for-sale'};
  if (now < Date.parse(promo.endsAt)) return {state:'promo',price:promo.price,regular:p.price,ends:promo.endsLabel};
  if (canSell(p) && promo.cutoffConfirmedByOwner === true) return {state:'regular',price:p.price};
  return {state:'ended-unconfirmed',regular:p.price,ends:promo.endsLabel};
}
export function validate(products,promotions) {
  const errors=[], ids=new Set();
  for (const p of products) {
    if (!/^[a-z0-9-]+$/.test(p.id) || ids.has(p.id)) errors.push('Missing, invalid, or duplicate product ID: '+p.id);
    ids.add(p.id);
    if (p.id === 'business-in-a-box' || /business in a box/i.test(p.name)) errors.push('Business in a Box is under a separate release hold');
    if (!['GREEN','PROMO'].includes(p.readiness)) errors.push(p.id+': unapproved tools must stay out of the public catalog');
    if (p.readiness === 'GREEN' && !canSell(p)) errors.push(p.id+': GREEN requires verified delivery, authorized price and checkout URL');
    if (p.readiness === 'PROMO' && !canPromote(p)) errors.push(p.id+': only the two owner-authorized promotional listings qualify');
    for (const k of ['name','summary','detail','bestFor']) if (typeof p[k] !== 'string' || !p[k].trim()) errors.push(p.id+': missing '+k);
    if (p.promotion && !promotions[p.promotion]) errors.push(p.id+': missing promotion');
  }
  for (const id of promoIds) if (!ids.has(id)) errors.push('Missing featured offer '+id);
  for (const [key,v] of Object.entries(promotions)) {
    if (!validPrice(v.price) || !Number.isFinite(Date.parse(v.endsAt)) || !/[+-]\d\d:\d\d$/.test(v.endsAt) || typeof v.cutoffConfirmedByOwner !== 'boolean') errors.push(key+': invalid promotion');
    if (key==='new-year-free-tools' && (v.price!==0 || v.endsAt!=='2027-01-08T00:00:00-05:00' || v.endsLabel!=='January 7, 2027')) errors.push(key+': owner-approved date/price must not change silently');
  }
  return errors;
}
