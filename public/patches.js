// Patches page
import { watchCatalog, updatePriceLabels, showQuote } from './catalog.js';
import { calculatePatchPrice } from './product-pricing.js';

const $ = (id) => document.getElementById(id);
let catalog = { status: 'loading' };

function render() {
  const contract = Boolean(catalog.bySku?.[$('type').value]?.is_contract_price);
  if (catalog.status !== 'ready' || !$('length').value || !$('width').value) {
    return showQuote(catalog.status, null, { contract });
  }

  try {
    const quote = calculatePatchPrice({
      rateSku: $('type').value,
      length: Number($('length').value),
      width: Number($('width').value),
      backing: $('backing').value,
      merrow: $('merrow').value === 'yes',
      qty: Number($('qty').value) || 1,
    }, catalog.bySku);
    showQuote(catalog.status, quote, { contract });
  } catch (err) {
    showQuote(catalog.status, { error: err.message }, { contract });
  }
}

watchCatalog((next) => {
  catalog = next;
  if (next.status === 'ready') updatePriceLabels(next.bySku);
  render();
});

document.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', render));
