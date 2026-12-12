// Shared price loading for every product page.
// The database decides retail vs. contract prices. No discount math happens here.
import { getSupabase } from './auth.js';

export function roundCents(n) {
  return Math.round(n * 100) / 100;
}

export function money(n) {
  return `$${n.toFixed(2)}`;
}

/**
 * Loads the catalog now and again whenever someone signs in or out.
 * onUpdate receives { status: 'loading' | 'ready' | 'error', items, bySku }.
 */
export function watchCatalog(onUpdate) {
  let latest = 0;

  async function load() {
    const run = ++latest;
    onUpdate({ status: 'loading' });
    try {
      const supabase = await getSupabase();
      if (!supabase) throw new Error('Supabase is not configured');

      const { data, error } = await supabase.rpc('catalog');
      if (error) throw error;
      if (run !== latest) return; // a newer load started

      const items = data.map((item) => ({ ...item, price: Number(item.price) }));
      const bySku = Object.fromEntries(items.map((item) => [item.sku, item]));
      onUpdate({ status: 'ready', items, bySku });
    } catch (err) {
      if (run !== latest) return;
      console.error('Could not load prices:', err);
      onUpdate({ status: 'error' });
    }
  }

  load();
  getSupabase().then((supabase) => {
    supabase?.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') load();
    });
  });
}

// Fill price hints into any element with data-sku + data-label, e.g. "Metal (+$2.50)".
export function updatePriceLabels(bySku) {
  document.querySelectorAll('[data-sku][data-label]').forEach((el) => {
    const item = bySku?.[el.dataset.sku];
    if (!item) {
      el.textContent = el.dataset.label;
    } else if (item.unit === 'per_sq_in') {
      el.textContent = `${el.dataset.label} (${money(item.price)}/sq in)`;
    } else {
      el.textContent = `${el.dataset.label} (+${money(item.price)})`;
    }
  });
}

// Fill a <select> with options, keeping the current choice if it still exists.
export function fillSelect(select, options) {
  const current = select.value;
  select.replaceChildren(...options.map(({ value, label }) => new Option(label, value)));
  if (options.some((o) => o.value === current)) select.value = current;
}

// Standard price panel output.
export function showQuote(status, quote, { contract = false } = {}) {
  const price = document.getElementById('price');
  const note = document.getElementById('price-note');
  document.getElementById('contract-label').hidden = !(status === 'ready' && contract);
  note.textContent = '';

  if (status === 'error') {
    price.textContent = "Sorry, prices couldn't be loaded. Please refresh and try again.";
  } else if (status === 'loading') {
    price.textContent = 'Loading…';
  } else if (!quote) {
    price.textContent = '—';
  } else if (quote.error) {
    price.textContent = quote.error;
  } else {
    price.textContent = money(quote.total);
    const parts = [];
    if (quote.qty > 1) parts.push(`${money(quote.each)} each × ${quote.qty}`);
    if (quote.setup > 0) parts.push(`includes ${money(quote.setup)} setup`);
    note.textContent = parts.join(' · ');
  }
}
