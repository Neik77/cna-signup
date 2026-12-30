// The one place that decides what a visitor may buy and at what price.
export const money = n => (n === 0 ? 'Free' : '$' + n);
export const canSell = p => p.readiness === 'GREEN' && p.priceAuthorized === true && typeof p.price === 'number' && !!p.url;

export function offer(product, promotions, now = Date.now()) {
  if (!canSell(product)) return { state: 'not-for-sale' };
  const promo = product.promotion && promotions[product.promotion];
  if (!promo) return { state: 'regular', price: product.price };
  if (now < Date.parse(promo.endsAt)) return { state: 'promo', price: promo.price, regular: product.price, ends: promo.endsLabel };
  return promo.cutoffConfirmedByOwner
    ? { state: 'regular', price: product.price }
    : { state: 'ended-unconfirmed', regular: product.price, ends: promo.endsLabel };
}

export function validate(products, promotions) {
  const errors = [], ids = new Set();
  for (const p of products) {
    if (ids.has(p.id)) errors.push(`${p.id}: used twice`);
    ids.add(p.id);
    if (!['GREEN', 'YELLOW', 'RED'].includes(p.readiness)) errors.push(`${p.id}: readiness must be GREEN, YELLOW or RED`);
    if (p.readiness === 'RED') errors.push(`${p.id}: RED products must not be on the public site`);
    if (p.readiness !== 'GREEN' && (p.url || p.price != null)) errors.push(`${p.id}: only GREEN products may carry a price or purchase link`);
    if (p.readiness === 'GREEN' && !canSell(p)) errors.push(`${p.id}: GREEN needs an authorized price and a purchase link`);
    if (p.url && !p.url.startsWith('https://')) errors.push(`${p.id}: link must start with https://`);
    if (p.promotion && !promotions[p.promotion]) errors.push(`${p.id}: promotion "${p.promotion}" does not exist`);
  }
  for (const [k, v] of Object.entries(promotions)) if (Number.isNaN(Date.parse(v.endsAt)) || !/[+-]\d\d:\d\d$/.test(v.endsAt)) errors.push(`${k}: endsAt must be a full date with a time zone`);
  return errors;
}
