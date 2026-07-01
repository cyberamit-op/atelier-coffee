const products = [
  {
    id: 1,
    name: 'Velvet Ember',
    category: 'Signature',
    description: 'Dark cocoa, dried fig, and a silky finish.',
    price: 24,
    popularity: 98,
    rating: 4.9,
    badge: 'New',
    featured: true,
    image: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 2,
    name: 'Golden Hour',
    category: 'Single Origin',
    description: 'Honeyed citrus notes with a bright crema.',
    price: 28,
    popularity: 94,
    rating: 4.8,
    badge: 'Best Seller',
    featured: true,
    image: 'https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 3,
    name: 'Midnight Roast',
    category: 'Espresso',
    description: 'Deep spice and toasted almond in a bold shot.',
    price: 26,
    popularity: 92,
    rating: 4.7,
    badge: 'Limited',
    featured: true,
    image: 'https://images.unsplash.com/photo-1499638673689-79a0b5115d87?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 4,
    name: 'Quiet Morning',
    category: 'Decaf',
    description: 'A mellow, rounded profile for softer mornings.',
    price: 22,
    popularity: 90,
    rating: 4.8,
    badge: 'Soft',
    featured: false,
    image: 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 5,
    name: 'Studio Pour',
    category: 'Brewing Gear',
    description: 'Sculptural dripper designed for calm, precise pours.',
    price: 46,
    popularity: 89,
    rating: 4.9,
    badge: 'Designer',
    featured: false,
    image: 'https://images.unsplash.com/photo-1485808191679-5f86510681a2?auto=format&fit=crop&w=800&q=80'
  },
  {
    id: 6,
    name: 'Afterglow Set',
    category: 'Gift Set',
    description: 'A seasonal pairing of beans and a ceramic spoon.',
    price: 58,
    popularity: 97,
    rating: 5.0,
    badge: 'Giftable',
    featured: false,
    image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=80'
  }
];

const state = {
  search: '',
  category: 'All',
  sort: 'popularity'
};

let cart = JSON.parse(localStorage.getItem('atelier-cart') || '[]');

const productGrid = document.getElementById('productGrid');
const bestSellerGrid = document.getElementById('bestSellerGrid');
const categoryFilters = document.getElementById('categoryFilters');
const searchInput = document.getElementById('searchInput');
const sortSelect = document.getElementById('sortSelect');
const cartToggle = document.getElementById('cartToggle');
const cartPanel = document.getElementById('cartPanel');
const cartBackdrop = document.getElementById('cartBackdrop');
const closeCart = document.getElementById('closeCart');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartSubtotal = document.getElementById('cartSubtotal');
const cartTotal = document.getElementById('cartTotal');
const checkoutButton = document.getElementById('checkoutButton');
const toast = document.getElementById('toast');
const menuToggle = document.getElementById('menuToggle');
const mainNav = document.getElementById('mainNav');
const pageLoader = document.getElementById('pageLoader');
const searchTrigger = document.getElementById('searchTrigger');
const newsletterForm = document.getElementById('newsletterForm');
const formMessage = document.getElementById('formMessage');

function saveCart() {
  localStorage.setItem('atelier-cart', JSON.stringify(cart));
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('active');
  window.clearTimeout(showToast.timeoutId);
  showToast.timeoutId = window.setTimeout(() => toast.classList.remove('active'), 1800);
}

function getFilteredProducts(source) {
  const byCategory = state.category === 'All' ? source : source.filter(product => product.category === state.category);
  const bySearch = byCategory.filter(product => {
    const query = state.search.trim().toLowerCase();
    return !query || `${product.name} ${product.description} ${product.category}`.toLowerCase().includes(query);
  });

  const sorted = [...bySearch].sort((a, b) => {
    if (state.sort === 'price-low') return a.price - b.price;
    if (state.sort === 'price-high') return b.price - a.price;
    return b.popularity - a.popularity;
  });

  return sorted;
}

function renderCategoryFilters() {
  const categories = ['All', ...new Set(products.map(product => product.category))];
  categoryFilters.innerHTML = categories
    .map(category => `
      <button class='chip ${state.category === category ? 'active' : ''}' type='button' data-category='${category}'>
        ${category}
      </button>
    `)
    .join('');
}

function renderProducts() {
  const featured = getFilteredProducts(products.filter(product => product.featured));
  const bestSellers = getFilteredProducts(products.filter(product => product.popularity >= 94));

  productGrid.innerHTML = featured.length
    ? featured.map(product => renderProductCard(product)).join('')
    : '<div class="empty-state">No products match that search yet.</div>';

  bestSellerGrid.innerHTML = bestSellers.length
    ? bestSellers.map(product => renderProductCard(product)).join('')
    : '<div class="empty-state">Nothing to show here yet.</div>';
}

function renderProductCard(product) {
  return `
    <article class='product-card'>
      <div class='product-media'>
        <img src='${product.image}' alt='${product.name}' />
        <span class='product-badge'>${product.badge}</span>
      </div>
      <div class='product-content'>
        <div class='product-meta'>
          <span>${product.category}</span>
          <span>★ ${product.rating}</span>
        </div>
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <div class='product-footer'>
          <strong>$${product.price.toFixed(2)}</strong>
          <button class='button small button-primary add-to-cart' type='button' data-id='${product.id}'>Add</button>
        </div>
      </div>
    </article>
  `;
}

function renderCart() {
  if (!cart.length) {
    cartItems.innerHTML = '<div class="empty-state">Your bag is currently empty. Start with one of our signature roasts.</div>';
    cartSubtotal.textContent = '$0.00';
    cartTotal.textContent = '$0.00';
    cartCount.textContent = '0';
    return;
  }

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  cartItems.innerHTML = cart.map(item => `
    <div class='cart-item'>
      <img src='${item.image}' alt='${item.name}' />
      <div>
        <h4>${item.name}</h4>
        <p>$${item.price.toFixed(2)} each</p>
        <div class='quantity-controls'>
          <button type='button' data-action='decrease' data-id='${item.id}'>−</button>
          <span>${item.quantity}</span>
          <button type='button' data-action='increase' data-id='${item.id}'>+</button>
        </div>
      </div>
      <div>
        <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
        <div style='margin-top: 8px;'><button class='pill-button' type='button' data-action='remove' data-id='${item.id}'>Remove</button></div>
      </div>
    </div>
  `).join('');

  cartSubtotal.textContent = `$${subtotal.toFixed(2)}`;
  cartTotal.textContent = `$${subtotal.toFixed(2)}`;
  const itemCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = itemCount;
}

function addToCart(productId) {
  const product = products.find(item => item.id === productId);
  if (!product) return;

  const existingItem = cart.find(item => item.id === productId);
  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();
  renderCart();
  showToast(`${product.name} added to bag`);
}

function updateCartItem(productId, action) {
  const item = cart.find(entry => entry.id === productId);
  if (!item) return;

  if (action === 'increase') {
    item.quantity += 1;
  } else if (action === 'decrease') {
    item.quantity -= 1;
  } else if (action === 'remove') {
    cart = cart.filter(entry => entry.id !== productId);
  }

  if (item && item.quantity <= 0) {
    cart = cart.filter(entry => entry.id !== productId);
  }

  saveCart();
  renderCart();
}

function openCart() {
  cartPanel.classList.add('active');
  cartBackdrop.classList.add('active');
  cartPanel.setAttribute('aria-hidden', 'false');
}

function closeCartPanel() {
  cartPanel.classList.remove('active');
  cartBackdrop.classList.remove('active');
  cartPanel.setAttribute('aria-hidden', 'true');
}

function initReveal() {
  const elements = document.querySelectorAll('.reveal');
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.14 });

  elements.forEach(element => observer.observe(element));
}

searchInput.addEventListener('input', event => {
  state.search = event.target.value;
  renderProducts();
});

sortSelect.addEventListener('change', event => {
  state.sort = event.target.value;
  renderProducts();
});

categoryFilters.addEventListener('click', event => {
  const button = event.target.closest('button[data-category]');
  if (!button) return;
  state.category = button.dataset.category;
  renderCategoryFilters();
  renderProducts();
});

productGrid.addEventListener('click', event => {
  const button = event.target.closest('.add-to-cart');
  if (!button) return;
  addToCart(Number(button.dataset.id));
});

bestSellerGrid.addEventListener('click', event => {
  const button = event.target.closest('.add-to-cart');
  if (!button) return;
  addToCart(Number(button.dataset.id));
});

cartItems.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  updateCartItem(Number(button.dataset.id), button.dataset.action);
});

cartToggle.addEventListener('click', openCart);
closeCart.addEventListener('click', closeCartPanel);
cartBackdrop.addEventListener('click', closeCartPanel);

menuToggle.addEventListener('click', () => {
  mainNav.classList.toggle('mobile-open');
});

searchTrigger.addEventListener('click', () => {
  searchInput.focus();
  searchInput.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

checkoutButton.addEventListener('click', () => {
  if (!cart.length) {
    showToast('Your bag is empty.');
    return;
  }
  cart = [];
  saveCart();
  renderCart();
  closeCartPanel();
  showToast('Order confirmed. Your coffee is on the way.');
});

newsletterForm.addEventListener('submit', event => {
  event.preventDefault();
  formMessage.textContent = 'You are on the list — expect first access to our next release.';
  newsletterForm.reset();
});

window.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeCartPanel();
});

window.addEventListener('load', () => {
  window.setTimeout(() => pageLoader.classList.add('is-hidden'), 700);
  renderCategoryFilters();
  renderProducts();
  renderCart();
  initReveal();
});

renderCategoryFilters();
renderProducts();
renderCart();
initReveal();
