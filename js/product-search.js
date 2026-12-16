const searchInput = document.getElementById('material-search');
const searchPanel = searchInput.closest('.product-search');
const resultStatus = searchPanel.querySelector('[role="status"]');
const normalize = value => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const products = Array.from(document.querySelectorAll('.products-grid .product-card'), card => ({
  card,
  text: normalize([card.querySelector('h2').textContent, card.querySelector('p').textContent, card.querySelector('img').alt].join(' '))
}));

function filterProducts() {
  const words = normalize(searchInput.value.trim()).split(/\s+/);
  let visible = 0;
  for (const product of products) {
    product.card.hidden = !words.every(word => product.text.includes(word));
    if (!product.card.hidden) visible++;
  }
  resultStatus.textContent = visible ? `${visible} de ${products.length} categorías` : 'Sin resultados. Probá otro material o marca.';
}

searchPanel.hidden = false;
searchInput.addEventListener('input', filterProducts);
window.addEventListener('pageshow', filterProducts);
filterProducts();

