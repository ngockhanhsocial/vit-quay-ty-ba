/**
 * Customer-facing logic - Vịt Quay Tỳ Bà
 */

let cart = []; // {dishId, name, price, qty}
let currentCategory = 'all';

function showPage(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.add('hidden'));
  const el = document.getElementById('page-' + pageId);
  if (el) el.classList.remove('hidden');

  document.querySelectorAll('.nav-main a').forEach(a => {
    a.classList.toggle('active', a.dataset.page === pageId);
  });

  if (pageId === 'menu') renderMenu();
  if (pageId === 'order') renderOrderDishes();
  if (pageId === 'contact') renderContact();
}

// Navigation
document.querySelectorAll('[data-page]').forEach(el => {
  el.addEventListener('click', e => {
    e.preventDefault();
    showPage(el.dataset.page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
});

// ===== MENU =====
function renderCategories() {
  const cats = Store.getCategories();
  const container = document.getElementById('category-list');
  if (!container) return;

  let html = `<button class="cat-btn ${currentCategory === 'all' ? 'active' : ''}" data-cat="all">Tất cả</button>`;
  cats.forEach(c => {
    html += `<button class="cat-btn ${currentCategory === c.id ? 'active' : ''}" data-cat="${c.id}">${escapeHtml(c.name)}</button>`;
  });
  container.innerHTML = html;

  container.querySelectorAll('.cat-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentCategory = btn.dataset.cat;
      renderCategories();
      renderMenu();
    });
  });
}

function renderMenu() {
  renderCategories();
  const dishes = Store.getDishes().filter(d => d.available !== false);
  const filtered = currentCategory === 'all'
    ? dishes
    : dishes.filter(d => d.categoryId === currentCategory);

  const grid = document.getElementById('menu-grid');
  if (!grid) return;

  if (filtered.length === 0) {
    grid.innerHTML = `
      <div class="empty-state">
        <p>Chưa có món nào trong nhóm này.<br>Admin vui lòng thêm món trong trang quản trị.</p>
      </div>`;
    return;
  }

  grid.innerHTML = filtered.map(d => `
    <div class="dish-card">
      <div class="dish-img">
        ${d.image
          ? `<img src="${d.image}" alt="${escapeHtml(d.name)}" />`
          : `<img src="images/IMG_9581.jpg" alt="${escapeHtml(d.name)}" style="opacity:0.85" />`}
        ${d.note ? `<span class="dish-badge">${escapeHtml(d.note)}</span>` : ''}
      </div>
      <div class="dish-body">
        <div class="dish-name">${escapeHtml(d.name)}</div>
        <div class="dish-desc">${escapeHtml(d.description || '')}</div>
        <div class="dish-footer">
          <div class="dish-price">${formatMoney(d.price)}</div>
          <button class="btn btn-sm" onclick="addToCart('${d.id}')">+ Thêm</button>
        </div>
      </div>
    </div>
  `).join('');
}

// ===== CART & ORDER =====
function addToCart(dishId) {
  const dish = Store.getDishes().find(d => d.id === dishId);
  if (!dish) return;

  const existing = cart.find(c => c.dishId === dishId);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ dishId, name: dish.name, price: dish.price, qty: 1 });
  }
  renderCart();
  // Switch to order page if on menu
  if (!document.getElementById('page-order').classList.contains('hidden')) {
    // already there
  } else {
    showPage('order');
  }
}

function changeQty(dishId, delta) {
  const item = cart.find(c => c.dishId === dishId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter(c => c.dishId !== dishId);
  }
  renderCart();
}

function renderCart() {
  const list = document.getElementById('cart-list');
  const totalEl = document.getElementById('cart-total');
  if (!list) return;

  if (cart.length === 0) {
    list.innerHTML = '<div style="padding:16px;text-align:center;color:#999">Chưa chọn món</div>';
    totalEl.textContent = 'Tổng: 0đ';
    return;
  }

  let total = 0;
  list.innerHTML = cart.map(item => {
    total += item.price * item.qty;
    return `
      <div class="cart-item">
        <div>
          <strong>${escapeHtml(item.name)}</strong><br>
          <small>${formatMoney(item.price)} × ${item.qty}</small>
        </div>
        <div class="qty-control">
          <button onclick="changeQty('${item.dishId}', -1)">−</button>
          <span>${item.qty}</span>
          <button onclick="changeQty('${item.dishId}', 1)">+</button>
        </div>
      </div>`;
  }).join('');
  totalEl.textContent = 'Tổng: ' + formatMoney(total);
}

function renderOrderDishes() {
  const dishes = Store.getDishes().filter(d => d.available !== false);
  const container = document.getElementById('order-dish-select');
  if (!container) return;

  if (dishes.length === 0) {
    container.innerHTML = '<p style="color:#888;font-size:14px">Chưa có món. Vui lòng liên hệ quán hoặc đợi admin cập nhật thực đơn.</p>';
    return;
  }

  container.innerHTML = dishes.map(d => `
    <div class="cart-item" style="cursor:pointer" onclick="addToCart('${d.id}')">
      <div>
        <strong>${escapeHtml(d.name)}</strong>
        <span style="color:var(--primary);font-weight:700;margin-left:8px">${formatMoney(d.price)}</span>
      </div>
      <button class="btn btn-sm">+ Thêm</button>
    </div>
  `).join('');
  renderCart();
}

document.getElementById('btn-submit-order')?.addEventListener('click', () => {
  const name = document.getElementById('order-name').value.trim();
  const phone = document.getElementById('order-phone').value.trim();
  const address = document.getElementById('order-address').value.trim();
  const note = document.getElementById('order-note').value.trim();
  const alertEl = document.getElementById('order-alert');

  if (!name || !phone) {
    alertEl.innerHTML = '<div class="alert alert-error">Vui lòng nhập họ tên và số điện thoại.</div>';
    return;
  }
  if (cart.length === 0) {
    alertEl.innerHTML = '<div class="alert alert-error">Vui lòng chọn ít nhất 1 món.</div>';
    return;
  }

  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  const order = Store.addOrder({
    customerName: name,
    phone,
    address,
    note,
    items: cart.map(c => ({ ...c })),
    total
  });

  // Clear form
  cart = [];
  document.getElementById('order-name').value = '';
  document.getElementById('order-phone').value = '';
  document.getElementById('order-address').value = '';
  document.getElementById('order-note').value = '';
  renderCart();

  alertEl.innerHTML = `
    <div class="alert alert-success">
      ✅ Đã gửi đơn hàng thành công!<br>
      Mã đơn: <strong>${order.id}</strong><br>
      Quán sẽ liên hệ xác nhận sớm. Cảm ơn bạn!
    </div>`;
});

// ===== CONTACT =====
function renderContact() {
  const s = Store.getSettings();
  document.getElementById('info-address').textContent = '📍 ' + s.address;
  document.getElementById('info-phone').innerHTML = `📞 <a href="tel:${s.phone}">${s.phone.replace(/(\d{4})(\d{3})(\d{3})/, '$1 $2 $3')}</a>`;

  const cards = document.getElementById('contact-cards');
  const zaloLink = s.zalo ? `https://zalo.me/${s.zalo.replace(/\s/g, '')}` : `https://zalo.me/${s.phone}`;
  const tgLink = s.telegram ? (s.telegram.startsWith('http') ? s.telegram : `https://t.me/${s.telegram.replace('@', '')}`) : '#';
  const fbLink = s.facebook ? (s.facebook.startsWith('http') ? s.facebook : `https://m.me/${s.facebook}`) : '#';

  cards.innerHTML = `
    <a href="${zaloLink}" target="_blank" class="contact-card">
      <div class="contact-icon zalo">Z</div>
      <strong>Zalo</strong>
      <p style="font-size:13px;color:#666;margin-top:4px">Chat & đặt hàng</p>
    </a>
    <a href="${tgLink}" target="_blank" class="contact-card" ${!s.telegram ? 'onclick="alert(\'Admin chưa cấu hình Telegram\');return false;"' : ''}>
      <div class="contact-icon telegram">T</div>
      <strong>Telegram</strong>
      <p style="font-size:13px;color:#666;margin-top:4px">Nhắn tin nhanh</p>
    </a>
    <a href="${fbLink}" target="_blank" class="contact-card" ${!s.facebook ? 'onclick="alert(\'Admin chưa cấu hình Facebook\');return false;"' : ''}>
      <div class="contact-icon facebook">f</div>
      <strong>Messenger</strong>
      <p style="font-size:13px;color:#666;margin-top:4px">Facebook Messenger</p>
    </a>
    <a href="tel:${s.phone}" class="contact-card">
      <div class="contact-icon phone">📞</div>
      <strong>Gọi điện</strong>
      <p style="font-size:13px;color:#666;margin-top:4px">${s.phone}</p>
    </a>
  `;
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Listen for data changes from admin (same origin / other tabs)
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEYS.DISHES || e.key === STORAGE_KEYS.CATEGORIES) {
    if (!document.getElementById('page-menu').classList.contains('hidden')) renderMenu();
    if (!document.getElementById('page-order').classList.contains('hidden')) renderOrderDishes();
  }
});

// Initial
showPage('home');
renderContact();
