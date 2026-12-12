// Hats page
import { startGarmentPage } from './garment-page.js';
import { calculateHatPrice } from './product-pricing.js';

startGarmentPage({ category: 'hats', calculate: calculateHatPrice });
