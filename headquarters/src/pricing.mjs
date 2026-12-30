// Public sale eligibility is separate from owner-approved promotional listing.
export const money = n => n === 0 ? 'Free' : new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:Number.isInteger(n)?0:2}).format(n);
const promoIds = new Set(['offer-x-ray','business-blueprint-express']);
const validPrice = n => typeof n === 'number' && Number.isFinite(n) && n >= 0 && Number.isInteger(n*100);
// The branded store currently fails TLS. Use only confirmed Beacons-hosted
// product URLs for Coach Neik's own seller account, and bind featured IDs.
const featuredCheckoutIds = new Map([
  ['offer-x-ray','cdf0911a-55ca-4b97-a92f-7ef5cfca26ec'],
  ['business-blueprint-express','b6de7314-1703-44b8-947c-031f16ec4dc7']
]);
const validCheckout = p => {
  try {
    const u = new URL(p.url);
    const match = /^\/mzcookie\/([a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12})$/i.exec(u.pathname);
    return u.protocol === 'https:' && u.hostname === 'shop.beacons.ai' && !!match &&
      (!featuredCheckoutIds.has(p.id) || featuredCheckoutIds.get(p.id) === match[1]) &&
      !u.username && !u.password && !u.hash && !u.port &&
      (!u.search || u.search === '?pageViewSource=lib_view&show_back_button=true');
  } catch { return false; }
};
export const canSell = p => p.readiness === 'GREEN' && p.deliveryVerified === true && p.priceAuthorized === true && validPrice(p.price) && validCheckout(p);
export const canPromote = p => p.readiness === 'PROMO' && promoIds.has(p.id) && p.listingVerified === true && p.priceAuthorized === true && p.price === 27 && p.promotion === 'new-year-free-tools' && validCheckout(p);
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
