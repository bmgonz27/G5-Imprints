// Banners page
import { watchCatalog, updatePriceLabels, showQuote, roundCents } from './catalog.js';
import { calculateBannerPrice } from './banner-pricing.js';

const $ = (id) => document.getElementById(id);
let catalog = { status: 'loading' };

function render() {
  const { status, bySku } = catalog;
  const contract = Boolean(bySku?.['BANNER-RATE']?.is_contract_price);
  if (status !== 'ready' || !$('length').value || !$('width').value) {
    return showQuote(status, null, { contract });
  }

  try {
    const rates = Object.fromEntries(Object.values(bySku).map((item) => [item.sku, item.price]));
    const each = calculateBannerPrice({
      length: Number($('length').value),
      width: Number($('width').value),
      unit: $('unit').value,
      grommets: $('grommets').value,
      outdoor: $('location').value === 'outdoor', // outdoor banners are always seamed
    }, rates);
    const qty = Number($('qty').value) || 1;
    showQuote(status, { each, qty, total: roundCents(each * qty) }, { contract });
  } catch (err) {
    showQuote(status, { error: err.message }, { contract });
  }
}

watchCatalog((next) => {
  catalog = next;
  if (next.status === 'ready') updatePriceLabels(next.bySku);
  render();
});

document.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', render));
