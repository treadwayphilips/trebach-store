// cart.js — Trebach Store cart logic

function getCart() {
  return JSON.parse(localStorage.getItem('trebachCart') || '[]');
}

function saveCart(cart) {
  localStorage.setItem('trebachCart', JSON.stringify(cart));
}

function addToCart(productId) {
  const product = PRODUCTS.find(p => p.id === productId);
  if (!product) return;

  const cart = getCart();
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }

  saveCart(cart);
  updateCartBadge();
  showToast(`${product.name} added to cart!`);
}

function removeFromCart(productId) {
  let cart = getCart().filter(item => item.id !== productId);
  saveCart(cart);
  updateCartBadge();
  renderCart();
}

function updateQty(productId, delta) {
  const cart = getCart();
  const item = cart.find(i => i.id === productId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    removeFromCart(productId);
    return;
  }
  saveCart(cart);
  renderCart();
}

function clearCart() {
  saveCart([]);
  updateCartBadge();
}

function updateCartBadge() {
  const cart = getCart();
  const total = cart.reduce((sum, item) => sum + item.qty, 0);
  document.querySelectorAll('#cartBadge').forEach(el => {
    el.textContent = total;
    el.style.display = total > 0 ? 'flex' : 'none';
  });
}

function renderCart() {
  const cart = getCart();
  const container = document.getElementById('cartItems');
  if (!container) return;

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <i class="fas fa-shopping-cart"></i>
        <h3>Your cart is empty</h3>
        <p>Looks like you haven't added anything yet.</p>
        <a href="products.html" class="btn-primary">Start Shopping</a>
      </div>`;
    updateSummary(0);
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.img}" alt="${item.name}" />
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <span class="cart-item-price">$${item.price.toFixed(2)}</span>
      </div>
      <div class="qty-controls">
        <button onclick="updateQty(${item.id}, -1)"><i class="fas fa-minus"></i></button>
        <span>${item.qty}</span>
        <button onclick="updateQty(${item.id}, 1)"><i class="fas fa-plus"></i></button>
      </div>
      <div class="cart-item-total">$${(item.price * item.qty).toFixed(2)}</div>
      <button class="remove-btn" onclick="removeFromCart(${item.id})"><i class="fas fa-trash"></i></button>
    </div>`).join('');

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  updateSummary(subtotal);
}

function updateSummary(subtotal) {
  const delivery = subtotal > 150 ? 0 : subtotal > 0 ? 10 : 0;
  const total = subtotal + delivery;
  const subEl = document.getElementById('subtotal');
  const delEl = document.getElementById('delivery');
  const totEl = document.getElementById('total');
  if (subEl) subEl.textContent = `$${subtotal.toFixed(2)}`;
  if (delEl) delEl.textContent = delivery === 0 && subtotal > 0 ? 'FREE' : `$${delivery.toFixed(2)}`;
  if (totEl) totEl.textContent = `$${total.toFixed(2)}`;
}

function showToast(message) {
  const existing = document.querySelector('.toast');
  if (existing) existing.remove();

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<i class="fas fa-check-circle"></i> ${message}`;
  document.body.appendChild(toast);

  setTimeout(() => toast.classList.add('show'), 50);
  setTimeout(() => {
    toast.classList.remove('show');
    setTimeout(() => toast.remove(), 400);
  }, 2500);
}
