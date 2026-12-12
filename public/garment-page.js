// Shared setup for Hats and Jackets: style / color / size pickers filled from the catalog.
import { watchCatalog, updatePriceLabels, fillSelect, showQuote, money } from './catalog.js';

const $ = (id) => document.getElementById(id);

export function startGarmentPage({ category, calculate }) {
  let catalog = { status: 'loading' };

  function fillProducts() {
    const products = catalog.items.filter((item) => item.category === category && item.in_stock);
    fillSelect($('product'), products.map((p) => ({ value: p.sku, label: `${p.name} (${money(p.price)})` })));
    fillOptions();
  }

  // Colors and sizes depend on the chosen style.
  function fillOptions() {
    const product = catalog.bySku?.[$('product').value];
    fillSelect($('color'), (product?.colors ?? []).map((c) => ({ value: c, label: c })));

    const sizes = product?.sizes ?? [];
    fillSelect($('size'), sizes.map((s) => ({ value: s, label: s })));
    if ($('size-field')) $('size-field').hidden = sizes.length === 0;
  }

  function render() {
    const product = catalog.bySku?.[$('product').value];
    const contract = Boolean(product?.is_contract_price);
    if (catalog.status !== 'ready' || !product) return showQuote(catalog.status, null, { contract });

    try {
      const quote = calculate({
        sku: product.sku,
        size: $('size').value,
        qty: Number($('qty').value) || 1,
        addons: [...document.querySelectorAll('.checks input:checked')].map((el) => el.value),
      }, catalog.bySku);
      showQuote(catalog.status, quote, { contract });
    } catch (err) {
      showQuote(catalog.status, { error: err.message }, { contract });
    }
  }

  watchCatalog((next) => {
    catalog = next;
    if (next.status === 'ready') {
      fillProducts();
      updatePriceLabels(next.bySku);
    }
    render();
  });

  $('product').addEventListener('change', fillOptions);
  document.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', render));
  document.querySelectorAll('input, select').forEach((el) => el.addEventListener('change', render));
}
