// app.js — Trebach Store

// ── Helpers ──
function starRating(rating) {
  const full = Math.floor(rating);
  const half = rating % 1 >= 0.5;
  let stars = '';
  for (let i = 0; i < full; i++) stars += '<i class="fas fa-star"></i>';
  if (half) stars += '<i class="fas fa-star-half-alt"></i>';
  return stars;
}

function productCard(p) {
  return `
    <div class="product-card" data-category="${p.category}">
      ${p.tag ? `<span class="product-tag">${p.tag}</span>` : ''}
      <div class="product-img-wrap">
        <img src="${p.img}" alt="${p.name}" loading="lazy" />
      </div>
      <div class="product-info">
        <p class="product-category">${p.category}</p>
        <h3 class="product-name">${p.name}</h3>
        <div class="product-rating">
          ${starRating(p.rating)}
          <span>(${p.reviews})</span>
        </div>
        <div class="product-footer">
          <span class="product-price">$${p.price.toFixed(2)}</span>
          <button class="add-to-cart-btn" onclick="addToCart(${p.id})">
            <i class="fas fa-cart-plus"></i> Add
          </button>
        </div>
      </div>
    </div>`;
}

// ── Home: Featured Products ──
function renderFeaturedProducts() {
  const container = document.getElementById('featuredProducts');
  if (!container) return;
  const featured = PRODUCTS.filter(p => p.tag).slice(0, 4);
  container.innerHTML = featured.map(productCard).join('');
  updateCartBadge();
}

// ── Products Page ──
let filteredProducts = [...PRODUCTS];

function renderAllProducts() {
  const container = document.getElementById('productsGrid');
  if (!container) return;

  updateCartBadge();

  // Read URL param for category pre-filter
  const params = new URLSearchParams(window.location.search);
  const catParam = params.get('cat');
  if (catParam && catParam !== 'all') {
    document.querySelector(`input[name="cat"][value="${catParam}"]`)?.click();
  }

  applyFiltersAndSort();
  setupFilters();
}

function applyFiltersAndSort() {
  const cat = document.querySelector('input[name="cat"]:checked')?.value || 'all';
  const price = document.querySelector('input[name="price"]:checked')?.value || 'all';
  const sort = document.getElementById('sortSelect')?.value || 'default';

  let results = [...PRODUCTS];

  if (cat !== 'all') results = results.filter(p => p.category === cat);

  if (price !== 'all') {
    const [min, max] = price.split('-').map(Number);
    results = results.filter(p => p.price >= min && p.price <= max);
  }

  if (sort === 'price-asc') results.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') results.sort((a, b) => b.price - a.price);
  else if (sort === 'name') results.sort((a, b) => a.name.localeCompare(b.name));

  filteredProducts = results;

  const container = document.getElementById('productsGrid');
  const countEl = document.getElementById('productCount');

  if (countEl) countEl.textContent = `${results.length} product${results.length !== 1 ? 's' : ''} found`;

  if (results.length === 0) {
    container.innerHTML = `
      <div class="empty-state">
        <i class="fas fa-box-open"></i>
        <p>No products match your filters.</p>
        <button class="btn-ghost" onclick="resetFilters()">Clear Filters</button>
      </div>`;
    return;
  }

  container.innerHTML = results.map(productCard).join('');
}

function resetFilters() {
  document.querySelector('input[name="cat"][value="all"]').checked = true;
  document.querySelector('input[name="price"][value="all"]').checked = true;
  applyFiltersAndSort();
}

function setupFilters() {
  document.getElementById('applyFilters')?.addEventListener('click', applyFiltersAndSort);
  document.getElementById('sortSelect')?.addEventListener('change', applyFiltersAndSort);
}

// ── Hamburger Nav ──
document.addEventListener('DOMContentLoaded', () => {
  const hamburger = document.getElementById('hamburger');
  const navLinks = document.getElementById('navLinks');

  hamburger?.addEventListener('click', () => {
    navLinks?.classList.toggle('open');
    hamburger.classList.toggle('active');
  });

  // Close nav on link click (mobile)
  navLinks?.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      navLinks.classList.remove('open');
      hamburger?.classList.remove('active');
    });
  });

  updateCartBadge();
});
