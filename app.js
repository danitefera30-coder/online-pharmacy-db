const API = '/api';
let medicines = [];
let cart = [];
let token = localStorage.getItem('pharmacy_token');
let currentUser = JSON.parse(localStorage.getItem('pharmacy_user') || 'null');

const $ = (id) => document.getElementById(id);
const money = (amount) => `Br ${Number(amount).toFixed(2)}`;
const headers = () => ({ 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) });

async function api(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: { ...headers(), ...(options.headers || {}) }
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || 'Something went wrong.');
  return data;
}

function toast(message) {
  const el = $('toast'); el.textContent = message; el.classList.add('show');
  clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove('show'), 2600);
}

function showModal(html) {
  $('modalContent').innerHTML = html;
  $('modalOverlay').classList.remove('hidden');
}
function closeModal() { $('modalOverlay').classList.add('hidden'); }

function updateUserUI() {
  $('loginBtn').classList.toggle('hidden', !!currentUser);
  $('userBadge').classList.toggle('hidden', !currentUser);
  $('userBadge').textContent = currentUser ? `Hi, ${currentUser.full_name || currentUser.name}` : '';
}

function renderMedicines() {
  const search = $('searchInput').value.toLowerCase().trim();
  const category = $('categorySelect').value;
  const list = medicines.filter(m =>
    (!category || m.category === category) &&
    (!search || `${m.name} ${m.generic_name || ''} ${m.category}`.toLowerCase().includes(search))
  );
  $('catalogCount').textContent = `${list.length} medicines shown`;
  $('medicineGrid').innerHTML = list.length ? list.map(m => `
    <article class="medicine-card">
      <div class="medicine-visual">${m.requires_prescription ? '⚕' : '✚'}</div>
      <span class="pill-tag">${escapeHtml(m.category)}</span>
      <h3>${escapeHtml(m.name)}</h3>
      <p>${escapeHtml(m.generic_name || m.description || 'Quality healthcare product')}</p>
      <div class="medicine-bottom"><span class="price">${money(m.price_etb)} <small>ETB</small></span>
      <button class="add-btn" data-add="${m.product_id}" ${m.stock_quantity < 1 || m.requires_prescription ? 'disabled' : ''}>
        ${m.requires_prescription ? 'Prescription' : m.stock_quantity < 1 ? 'Out of stock' : '+ Add'}
      </button></div>
      <div class="stock">${m.stock_quantity > 0 ? `${m.stock_quantity} available` : 'Currently unavailable'}</div>
    </article>`).join('') : '<div class="loading">No medicines match your search.</div>';
  document.querySelectorAll('[data-add]').forEach(btn => btn.addEventListener('click', () => addToCart(Number(btn.dataset.add))));
}

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
}

async function loadCatalog() {
  try {
    medicines = await api('/products');
    const categories = [...new Set(medicines.map(m => m.category))].sort();
    $('categorySelect').innerHTML = '<option value="">All categories</option>' + categories.map(c => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join('');
    renderMedicines();
  } catch (err) {
    $('medicineGrid').innerHTML = `<div class="loading">${escapeHtml(err.message)}<br><br>Check that the backend and MySQL database are running.</div>`;
    $('catalogCount').textContent = 'Catalog unavailable';
  }
}

function addToCart(id) {
  const product = medicines.find(m => m.product_id === id);
  if (!product || product.requires_prescription) return;
  const found = cart.find(item => item.product_id === id);
  if (found) {
    if (found.quantity >= product.stock_quantity) return toast('You have added all available stock.');
    found.quantity++;
  } else cart.push({ product_id: id, name: product.name, price_etb: product.price_etb, quantity: 1 });
  updateCartCount(); toast(`${product.name} added to cart.`);
}

function updateCartCount() {
  $('cartCount').textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
}

function openCart() {
  const total = cart.reduce((sum, item) => sum + item.price_etb * item.quantity, 0);
  showModal(`<span class="eyebrow">YOUR BASKET</span><h2>Shopping cart</h2><p class="modal-sub">Review your selected items before checkout.</p>
    ${cart.length ? cart.map((item, i) => `<div class="cart-row"><div><b>${escapeHtml(item.name)}</b><small>${money(item.price_etb)} each</small></div><div class="qty-controls"><button data-dec="${i}">−</button><b>${item.quantity}</b><button data-inc="${i}">+</button><button data-remove="${i}" aria-label="Remove">×</button></div></div>`).join('') : '<div class="empty">Your cart is empty. Explore the medicine catalog to add items.</div>'}
    <div class="total-line"><span>Total</span><span>${money(total)} ETB</span></div>
    ${cart.length ? `<button class="form-btn" id="checkoutBtn">Continue to checkout</button>` : ''}`);
  document.querySelectorAll('[data-dec]').forEach(b => b.onclick = () => { const i=+b.dataset.dec; cart[i].quantity--; if(!cart[i].quantity) cart.splice(i,1); openCart(); updateCartCount(); });
  document.querySelectorAll('[data-inc]').forEach(b => b.onclick = () => { const i=+b.dataset.inc; const p=medicines.find(m=>m.product_id===cart[i].product_id); if(cart[i].quantity<p.stock_quantity) cart[i].quantity++; else toast('No more stock available.'); openCart(); updateCartCount(); });
  document.querySelectorAll('[data-remove]').forEach(b => b.onclick = () => { cart.splice(+b.dataset.remove,1); openCart(); updateCartCount(); });
  if ($('checkoutBtn')) $('checkoutBtn').onclick = openCheckout;
}

function openLogin(register = false) {
  showModal(`<span class="eyebrow">WELCOME TO HARAMAYACARE</span><h2>${register ? 'Create your account' : 'Welcome back'}</h2>
    <p class="modal-sub">${register ? 'Join us for a simpler pharmacy experience.' : 'Sign in to manage your orders.'}</p>
    <form id="authForm">
      ${register ? '<div class="field"><label>Full name</label><input name="full_name" required placeholder="Your full name"></div>' : ''}
      <div class="field"><label>Email address</label><input name="email" type="email" required placeholder="you@example.com"></div>
      ${register ? '<div class="field"><label>Phone number</label><input name="phone" placeholder="+251..."></div>' : ''}
      <div class="field"><label>Password</label><input name="password" type="password" minlength="8" required placeholder="At least 8 characters"></div>
      <button class="form-btn">${register ? 'Create account' : 'Sign in securely'}</button>
    </form>
    <div class="switch-line">${register ? 'Already have an account?' : 'New to HaramayaCare?'} <button class="link-btn" id="switchAuth">${register ? 'Sign in' : 'Create account'}</button></div>`);
  $('switchAuth').onclick = () => openLogin(!register);
  $('authForm').onsubmit = async (event) => {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const result = await api(`/auth/${register ? 'register' : 'login'}`, { method: 'POST', body: JSON.stringify(body) });
      token = result.token; currentUser = result.user;
      localStorage.setItem('pharmacy_token', token); localStorage.setItem('pharmacy_user', JSON.stringify(currentUser));
      updateUserUI(); closeModal(); toast(result.message);
    } catch (err) { toast(err.message); }
  };
}

function openCheckout() {
  if (!currentUser) return openLogin();
  if (!cart.length) return toast('Your cart is empty.');
  showModal(`<span class="eyebrow">ALMOST THERE</span><h2>Delivery details</h2><p class="modal-sub">Enter where and how the pharmacy can reach you.</p>
    <form id="checkoutForm">
      <div class="field"><label>Delivery address</label><textarea name="delivery_address" required placeholder="Town, area, house or landmark"></textarea></div>
      <div class="field"><label>Phone number</label><input name="phone" required placeholder="+251..."></div>
      <div class="field"><label>Order note (optional)</label><input name="notes" placeholder="Any delivery instructions"></div>
      <button class="form-btn">Place order · ${money(cart.reduce((s,i)=>s+i.price_etb*i.quantity,0))} ETB</button>
    </form>`);
  $('checkoutForm').onsubmit = async (event) => {
    event.preventDefault();
    const details = Object.fromEntries(new FormData(event.currentTarget).entries());
    try {
      const result = await api('/orders', { method: 'POST', body: JSON.stringify({ ...details, items: cart.map(i => ({ product_id: i.product_id, quantity: i.quantity })) }) });
      cart = []; updateCartCount(); closeModal(); await loadCatalog();
      toast(`Order #${result.order_id} placed successfully.`);
    } catch (err) { toast(err.message); }
  };
}

async function showOrders() {
  if (!currentUser) return openLogin();
  try {
    const orders = await api('/orders/my');
    showModal(`<span class="eyebrow">YOUR ACCOUNT</span><h2>My orders</h2><p class="modal-sub">Your recent pharmacy orders.</p>
      ${orders.length ? orders.map(o => `<div class="order-row"><div><b>Order #${o.order_id}</b><small>${new Date(o.created_at).toLocaleString()} · ${escapeHtml(o.delivery_address)}</small></div><div style="text-align:right"><b>${money(o.total_amount_etb)}</b><small>${escapeHtml(o.status)}</small></div></div>`).join('') : '<div class="empty">You have not placed any orders yet.</div>'}
      <button class="form-btn" id="logoutBtn" style="background:#edf5f1;color:#176d59">Sign out</button>`);
    $('logoutBtn').onclick = () => {
      token = null; currentUser = null;
      localStorage.removeItem('pharmacy_token'); localStorage.removeItem('pharmacy_user');
      updateUserUI(); closeModal(); toast('You have signed out.');
    };
  } catch (err) { toast(err.message); }
}

$('loginBtn').onclick = () => openLogin(false);
$('cartBtn').onclick = openCart;
$('ordersBtn').onclick = showOrders;
$('closeModal').onclick = closeModal;
$('modalOverlay').addEventListener('click', e => { if (e.target === $('modalOverlay')) closeModal(); });
$('searchInput').addEventListener('input', renderMedicines);
$('categorySelect').addEventListener('change', renderMedicines);
updateUserUI(); updateCartCount(); loadCatalog();
