import { products } from '../../lib/registry.js';
import { roundCents } from '../../lib/shared/money.js';

// GET /api/price?product=banners&length=6&width=3&unit=ft&qty=1
export function onRequestGet({ request }) {
  const p = new URL(request.url).searchParams;
  const product = p.get('product') || 'banners';
  const calc = products[product];
  if (!calc) return Response.json({ error: `Unknown product: ${product}` }, { status: 400 });

  try {
    const width = Number(p.get('width'));
    const length = Number(p.get('length'));
    const unit = p.get('unit') || 'in';
    const qty = Number(p.get('qty') || 1);

    const options = {
      grommets: p.get('grommets') || 'none',
      seaming: p.get('seaming') === 'yes',
    };

    const unitPrice = roundCents(calc(length, width, unit, options));
    return Response.json({ product, unitPrice, qty, total: roundCents(unitPrice * qty) });
  } catch (err) {
    return Response.json({ error: err.message }, { status: 400 });
  }
}
