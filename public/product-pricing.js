// Hat, jacket and patch price math. No prices live here: every amount comes from the catalog.
// "each" add-ons are charged per item; setup fees are charged once per order.

function roundCents(n) {
  return Math.round(n * 100) / 100;
}

function price(bySku, sku) {
  const value = bySku[sku]?.price;
  if (typeof value !== 'number') throw new Error(`Missing price for ${sku}`);
  return value;
}

function quote(each, qty, setup = 0) {
  if (!(qty >= 1)) throw new Error('Quantity must be at least 1');
  return { each: roundCents(each), qty, setup, total: roundCents(each * qty + setup) };
}

const HAT_EMBROIDERY = ['HAT-EMB-FRONT', 'HAT-EMB-SIDE'];

/**
 * Hats: hat + selected add-ons, per hat. Digitizing setup (HAT-SETUP) is added once
 * when any embroidery is selected.
 */
export function calculateHatPrice({ sku, qty, addons }, bySku) {
  const each = price(bySku, sku) + addons.reduce((sum, a) => sum + price(bySku, a), 0);
  const setup = addons.some((a) => HAT_EMBROIDERY.includes(a)) ? price(bySku, 'HAT-SETUP') : 0;
  return quote(each, qty, setup);
}

const JACKET_SIZE_UPCHARGE = { '2XL': 'JACKET-2XL-UP', '3XL': 'JACKET-3XL-UP' };

/** Jackets: jacket + size upcharge (2XL/3XL) + selected add-ons, per jacket. */
export function calculateJacketPrice({ sku, size, qty, addons }, bySku) {
  let each = price(bySku, sku) + addons.reduce((sum, a) => sum + price(bySku, a), 0);
  if (JACKET_SIZE_UPCHARGE[size]) each += price(bySku, JACKET_SIZE_UPCHARGE[size]);
  return quote(each, qty);
}

/**
 * Patches: length x width (inches) x the patch type's per-sq-in rate, + backing + border,
 * per patch. Setup fee (PATCH-SETUP) is added once per order.
 */
export function calculatePatchPrice({ rateSku, length, width, backing, merrow, qty }, bySku) {
  if (!(length > 0) || !(width > 0)) throw new Error('Length and width must be positive numbers');
  let each = length * width * price(bySku, rateSku);
  if (backing) each += price(bySku, backing);
  if (merrow) each += price(bySku, 'PATCH-MERROW');
  return quote(each, qty, price(bySku, 'PATCH-SETUP'));
}
