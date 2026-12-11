const RATE = 0.0145;

const TO_INCHES = {
  in: 1,
  ft: 12,
};

// Add-on prices, per banner
const GROMMETS = {
  none: 0,
  plastic: 5,
  metal: 2.5,
};
const OUTDOOR_SEAMING = 3;

/**
 * Calculate banner price from length and width.
 * Area is computed in square inches, then multiplied by RATE, plus add-ons.
 *
 * @param {number} length
 * @param {number} width
 * @param {'in'|'ft'} [unit='in'] - unit for both length and width
 * @param {{ grommets?: 'none'|'plastic'|'metal', seaming?: boolean }} [options]
 * @returns {number}
 */
export function calculateBannerPrice(length, width, unit = 'in', { grommets = 'none', seaming = false } = {}) {
  const factor = TO_INCHES[unit];
  if (!factor) throw new Error(`Unsupported unit: ${unit}`);
  if (!(length > 0) || !(width > 0)) throw new Error('Length and width must be positive numbers');
  if (!(grommets in GROMMETS)) throw new Error(`Unsupported grommets: ${grommets}`);

  const areaSqIn = length * factor * (width * factor);
  return areaSqIn * RATE + GROMMETS[grommets] + (seaming ? OUTDOOR_SEAMING : 0);
}
