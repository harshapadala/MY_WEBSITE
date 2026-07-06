const products = [
  {
    id: 1,
    name: 'D handle',
    category: 'Office',
    price: 11000,
    description: 'Ergonomic mesh back, adjustable armrests, lumbar support for daily work comfort.',
    image: 'images/image_3.jpeg'
  },
  {
    id: 2,
    name: 'D handle gold coating',
    category: 'Beauty Parlor',
    price: 11000,
    description: 'Heavy-duty hydraulic lift, premium vinyl, stylish and easy to clean.',
    image: 'images/image_4.jpeg'
  },
  {
    id: 3,
    name: 'Galaxy handle',
    category: 'Massage',
    price: 11000,
    description: 'Multi-zone heat therapy, swivel recline, premium padding for spa-style relaxation.',
    image: 'images/image_5.jpeg'
  },
  {
    id: 4,
    name: 'Mini maharaja',
    category: 'Office',
    price: 11000,
    description: 'Leather finish, high back, tilt control, built-in headrest, very comfortable.',
    image: 'images/image_6.jpeg'
  },
  {
    id: 5,
    name: 'Facial bed woden',
    category: 'Beauty Parlor',
    price: 11000,
    description: 'Adjustable height, soft cushions, detachable basin support for premium beauty salons.',
    image: 'images/image_7.jpeg'
  }
];

const cart = new Map();

const productGrid = document.getElementById('product-grid');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const checkoutBtn = document.getElementById('checkout-btn');

function formatPrice(amount) {
  return amount.toLocaleString('en-IN');
}

function renderProducts() {
  productGrid.innerHTML = products.map((product) => {
    return `
      <article class="card">
        <img loading="lazy" src="${product.image}" alt="${product.name}" />
        <h3>${product.name}</h3>
        <p>${product.description}</p>
        <p class="price">₹${formatPrice(product.price)} </p>
        <div class="card-actions">
          <button class="btn btn-primary" data-action="add" data-id="${product.id}">Add to Cart</button>
          <button class="btn btn-secondary" data-action="quote" data-id="${product.id}">Request Quote</button>
        </div>
      </article>
    `;
  }).join('');
}

function renderCart() {
  const items = Array.from(cart.values());
  if (!items.length) {
    cartItems.innerHTML = '<li class="cart-item">Your cart is empty</li>';
    cartTotal.textContent = '0';
    return;
  }

  let total = 0;
  cartItems.innerHTML = items.map((item) => {
    const sub = item.price * item.quantity;
    total += sub;
    return `
      <li class="cart-item">
        <div>
          <h5>${item.name}</h5>
          <small>₹${formatPrice(item.price)} × ${item.quantity} = ₹${formatPrice(sub)}</small>
        </div>
        <div class="cart-actions">
          <button class="btn btn-secondary" data-action="decrease" data-id="${item.id}">-</button>
          <button class="btn btn-secondary" data-action="increase" data-id="${item.id}">+</button>
          <button class="btn btn-danger" data-action="remove" data-id="${item.id}">Remove</button>
        </div>
      </li>
    `;
  }).join('');

  cartTotal.textContent = formatPrice(total);
}

function addProductToCart(productId) {
  const product = products.find((p) => p.id === Number(productId));
  if (!product) return;

  const existing = cart.get(productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.set(productId, { ...product, quantity: 1 });
  }

  renderCart();
}

function changeCartItemQty(productId, delta) {
  if (!cart.has(productId)) return;
  const item = cart.get(productId);
  item.quantity += delta;
  if (item.quantity <= 0) {
    cart.delete(productId);
  } else {
    cart.set(productId, item);
  }
  renderCart();
}

productGrid.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === 'add') {
    addProductToCart(id);
  } else if (action === 'quote') {
    document.getElementById('quote-message').value = `I am interested in ${products.find((p) => p.id === Number(id)).name}. Please share bulk quote.`;
    document.getElementById('quote-form').scrollIntoView({ behavior: 'smooth' });
  }
});

cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button) return;
  const action = button.dataset.action;
  const id = button.dataset.id;

  if (action === 'increase') {
    changeCartItemQty(id, 1);
  } else if (action === 'decrease') {
    changeCartItemQty(id, -1);
  } else if (action === 'remove') {
    cart.delete(id);
    renderCart();
  }
});

checkoutBtn.addEventListener('click', () => {
  if (!cart.size) {
    alert('Your cart is empty. Please add products to checkout.');
    return;
  }
  document.getElementById('checkout-form').style.display = 'block';
  checkoutBtn.style.display = 'none';
});

const checkoutForm = document.getElementById('checkout-form');
const checkoutSuccess = document.getElementById('checkout-success');

checkoutForm.addEventListener('submit', async (event) => {
  event.preventDefault();

  const formData = new FormData(checkoutForm);
  const data = Object.fromEntries(formData);
  data.cart = Array.from(cart.values());
  data.total = document.getElementById('cart-total').textContent;

  try {
    const response = await fetch('/api/checkout', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(data),
    });

    const result = await response.json();

    if (response.ok) {
      checkoutSuccess.hidden = false;
      checkoutForm.reset();
      checkoutForm.style.display = 'none';
      checkoutBtn.style.display = 'inline-block';
      cart.clear();
      renderCart();
      setTimeout(() => {
        checkoutSuccess.hidden = true;
      }, 5000);
    } else {
      alert('Error: ' + result.error);
    }
  } catch (error) {
    console.error('Error submitting order:', error);
    alert('There was an error submitting the order. Please try again.');
  }
});

function postForm(formId, successId, endpoint) {
  const form = document.getElementById(formId);
  const successMessage = document.getElementById(successId);

  form.addEventListener('submit', async (event) => {
    event.preventDefault();

    const formData = new FormData(form);
    const data = Object.fromEntries(formData);

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      });

      const result = await response.json();

      if (response.ok) {
        successMessage.hidden = false;
        form.reset();
        setTimeout(() => {
          successMessage.hidden = true;
        }, 5000);
      } else {
        alert('Error: ' + result.error);
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      alert('There was an error submitting the form. Please try again.');
    }
  });
}

postForm('contact-form', 'contact-success', 'https://my-website-backend-yf8o.onrender.com/api/contact');
postForm('quote-form', 'quote-success', '/api/quote');

renderProducts();
renderCart();
