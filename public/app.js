const $ = (id) => document.getElementById(id);

async function update() {
  if (!$('width').value || !$('length').value) {
    $('price').textContent = '—';
    return;
  }

  const params = new URLSearchParams({
    product: 'banners',
    width: $('width').value,
    length: $('length').value,
    unit: $('unit').value,
    qty: $('qty').value,
    grommets: $('grommets').value,
    seaming: $('location').value === 'outdoor' ? 'yes' : 'no', // outdoor banners are always seamed
  });

  const res = await fetch(`/api/price?${params}`);
  const data = await res.json();
  $('price').textContent = res.ok
    ? `$${data.total.toFixed(2)} ($${data.unitPrice.toFixed(2)} each)`
    : data.error;
}

document.querySelectorAll('input, select').forEach((el) => el.addEventListener('input', update));
update();
