function getCart() {
  try {
    const raw = localStorage.getItem('mz3_cart');
    return raw ? JSON.parse(raw) : [];
  } catch (error) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem('mz3_cart', JSON.stringify(cart));
}

function formatPrice(value) {
  const amount = Number(String(value).replace(/[^0-9.]/g, ''));
  return Number.isFinite(amount) ? `$${amount.toFixed(2)}` : value;
}

function getCartCount() {
  return getCart().reduce((total, item) => total + item.qty, 0);
}

function updateCartCount() {
  const countEl = document.getElementById('cart-count');
  if (countEl) {
    countEl.textContent = getCartCount();
  }
}

function showToast(message) {
  const toast = document.createElement('div');
  toast.className = 'cart-toast';
  toast.textContent = message;
  document.body.appendChild(toast);

  window.setTimeout(() => {
    toast.classList.add('is-visible');
  }, 10);

  window.setTimeout(() => {
    toast.remove();
  }, 1400);
}

function showAddedState(button, name) {
  if (!button) {
    showToast(`${name} added to cart`);
    return;
  }

  const originalHtml = button.innerHTML;
  button.innerHTML = '<span class="added-check">✓ Added</span>';
  button.classList.add('is-added');
  button.disabled = true;

  showToast(`${name} added to cart`);

  window.setTimeout(() => {
    button.innerHTML = originalHtml;
    button.classList.remove('is-added');
    button.disabled = false;
  }, 1200);
}

function addToCartAndGo(name, price, button) {
  const cart = getCart();
  const existing = cart.find((item) => item.name === name);

  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ name, price, qty: 1 });
  }

  saveCart(cart);
  updateCartCount();
  showAddedState(button, name);
}

function removeFromCart(name) {
  const cart = getCart().filter((item) => item.name !== name);
  saveCart(cart);
  updateCartCount();
  renderCartPage();
  renderCheckoutPage();
}

function renderCartPage() {
  const cart = getCart();
  const container = document.getElementById('cart-items');
  const subtotalEl = document.getElementById('cart-subtotal');
  const emptyEl = document.getElementById('empty-cart');
  const summaryEl = document.getElementById('cart-summary');

  if (!container) {
    return;
  }

  if (!cart.length) {
    container.innerHTML = '';
    emptyEl.hidden = false;
    summaryEl.hidden = true;
    subtotalEl.textContent = '$0.00';
    return;
  }

  emptyEl.hidden = true;
  summaryEl.hidden = false;

  const subtotal = cart.reduce((total, item) => {
    const amount = Number(String(item.price).replace(/[^0-9.]/g, ''));
    return total + amount * item.qty;
  }, 0);

  subtotalEl.textContent = formatPrice(subtotal);

  container.innerHTML = cart.map((item) => {
    const amount = Number(String(item.price).replace(/[^0-9.]/g, ''));
    const lineTotal = amount * item.qty;
    return `
      <div class="cart-item">
        <div>
          <div class="cart-item-title">${item.name}</div>
          <div class="cart-item-meta">${item.qty} × ${formatPrice(item.price)}</div>
        </div>
        <div class="cart-item-actions">
          <div class="cart-item-total">${formatPrice(lineTotal)}</div>
          <button class="remove-item-btn" type="button" onclick="removeFromCart('${item.name}')">Remove</button>
        </div>
      </div>
    `;
  }).join('');
}

function renderCheckoutPage() {
  const cart = getCart();
  const list = document.getElementById('checkout-items');
  const subtotalEl = document.getElementById('checkout-subtotal');

  if (!list) {
    return;
  }

  if (!cart.length) {
    list.innerHTML = '<div class="cart-item"><div class="cart-item-title">No beats selected yet.</div></div>';
    subtotalEl.textContent = '$0.00';
    return;
  }

  const subtotal = cart.reduce((total, item) => {
    const amount = Number(String(item.price).replace(/[^0-9.]/g, ''));
    return total + amount * item.qty;
  }, 0);

  subtotalEl.textContent = formatPrice(subtotal);

  list.innerHTML = cart.map((item) => {
    const thumbnail = item.thumbnail || 'IMAGES/885ff2c15bb548919cebba745e9d56f5.jpg';
    return `
      <div class="cart-item">
        <div style="display:flex; align-items:center; gap:12px;">
          <img class="checkout-thumb" src="${thumbnail}" alt="${item.name} artwork">
          <div>
            <div class="cart-item-title">${item.name}</div>
            <div class="cart-item-meta">${item.qty} × ${formatPrice(item.price)}</div>
          </div>
        </div>
        <button class="remove-item-btn" type="button" onclick="removeFromCart('${item.name}')">Remove</button>
      </div>
    `;
  }).join('');
}

function handleCheckoutSubmit(event) {
  event.preventDefault();
  const email = document.getElementById('checkout-email')?.value.trim();
  const messageEl = document.getElementById('checkout-message');

  if (!email) {
    if (messageEl) {
      messageEl.textContent = 'Please add an email so we can send your order updates.';
      messageEl.style.color = '#ff9abb';
    }
    return;
  }

  if (messageEl) {
    messageEl.textContent = `Thanks! Updates will be sent to ${email}.`;
    messageEl.style.color = '#7fffd4';
  }

  localStorage.removeItem('mz3_cart');
  updateCartCount();
  showToast('Thank you!');
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();

  if (document.getElementById('cart-items')) {
    renderCartPage();
  }

  if (document.getElementById('checkout-items')) {
    renderCheckoutPage();
  }

  const checkoutForm = document.getElementById('checkout-form');
  if (checkoutForm) {
    checkoutForm.addEventListener('submit', handleCheckoutSubmit);
  }
});
