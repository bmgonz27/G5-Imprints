import { calculateBannerPrice } from './products/banners.js';

// product name -> pricing function (width, height, unit) => price
export const products = {
  banners: calculateBannerPrice,
};
