// Jackets page
import { startGarmentPage } from './garment-page.js';
import { calculateJacketPrice } from './product-pricing.js';

startGarmentPage({ category: 'jackets', calculate: calculateJacketPrice });
