// Banner price math. No prices live here: every amount comes from the Supabase catalog.

const TO_INCHES = { in: 1, ft: 12 };
const OVERSIZE_OVER_INCHES = 48;

const GROMMET_SKUS = {
  plastic: 'GROMMET-PLASTIC',
  metal: 'GROMMET-METAL',
};

export function roundCents(n) {
  return Math.round(n * 100) / 100;
}

/**
 * Price of one banner.
 * @param {{ length: number, width: number, unit: 'in'|'ft', grommets: 'none'|'plastic'|'metal', outdoor: boolean }} input
 * @param {Record<string, number>} rates - price keyed by sku, from the catalog
 * @returns {number} rounded to cents
 */
export function calculateBannerPrice({ length, width, unit, grommets, outdoor }, rates) {
  const factor = TO_INCHES[unit];
  if (!factor) throw new Error(`Unsupported unit: ${unit}`);
  if (!(length > 0) || !(width > 0)) throw new Error('Length and width must be positive numbers');

  const lengthIn = length * factor;
  const widthIn = width * factor;

  let total = lengthIn * widthIn * rate(rates, 'BANNER-RATE');
  if (outdoor) total += rate(rates, 'BANNER-OUTDOOR');
  if (grommets !== 'none') total += rate(rates, GROMMET_SKUS[grommets]);
  if (lengthIn > OVERSIZE_OVER_INCHES) total += rate(rates, 'BANNER-OVERSIZE');

  return roundCents(total);
}

function rate(rates, sku) {
  const value = rates[sku];
  if (typeof value !== 'number') throw new Error(`Missing price for ${sku}`);
  return value;
}
