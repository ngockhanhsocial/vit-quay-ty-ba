/**
 * Vịt Quay Tỳ Bà - Shared Data Store (localStorage)
 * Không có dữ liệu mẫu. Admin tự thêm món & danh mục.
 */

const STORAGE_KEYS = {
  CATEGORIES: 'vqt_categories',
  DISHES: 'vqt_dishes',
  ORDERS: 'vqt_orders',
  SETTINGS: 'vqt_settings',
  ADMIN_AUTH: 'vqt_admin_auth'
};

// Default settings (có thể chỉnh trong admin)
const DEFAULT_SETTINGS = {
  shopName: 'Vịt Quay Tỳ Bà',
  address: 'Phố Kếu, Xã Xuân Lãng, Tỉnh Phú Thọ',
  phone: '0962321683',
  zalo: '0962321683',
  telegram: '',          // username hoặc chat_id
  facebook: '',          // page username hoặc m.me link
  telegramBotToken: '',  // optional for webhook later
  adminPassword: 'tyba2024', // ĐỔI MẬT KHẨU NGAY khi triển khai
  currency: 'VND'
};

function load(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function save(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
  // Trigger storage event for other tabs
  window.dispatchEvent(new StorageEvent('storage', { key, newValue: JSON.stringify(value) }));
}

const Store = {
  // ===== SETTINGS =====
  getSettings() {
    return { ...DEFAULT_SETTINGS, ...load(STORAGE_KEYS.SETTINGS, {}) };
  },
  saveSettings(data) {
    const current = this.getSettings();
    save(STORAGE_KEYS.SETTINGS, { ...current, ...data });
  },

  // ===== CATEGORIES =====
  getCategories() {
    return load(STORAGE_KEYS.CATEGORIES, []);
  },
  saveCategories(list) {
    save(STORAGE_KEYS.CATEGORIES, list);
  },
  addCategory(name) {
    const list = this.getCategories();
    const id = 'cat_' + Date.now();
    list.push({ id, name: name.trim(), order: list.length });
    this.saveCategories(list);
    return id;
  },
  updateCategory(id, name) {
    const list = this.getCategories().map(c => c.id === id ? { ...c, name: name.trim() } : c);
    this.saveCategories(list);
  },
  deleteCategory(id) {
    this.saveCategories(this.getCategories().filter(c => c.id !== id));
    // Move dishes of this cat to uncategorized
    const dishes = this.getDishes().map(d => d.categoryId === id ? { ...d, categoryId: null } : d);
    this.saveDishes(dishes);
  },

  // ===== DISHES =====
  getDishes() {
    return load(STORAGE_KEYS.DISHES, []);
  },
  saveDishes(list) {
    save(STORAGE_KEYS.DISHES, list);
  },
  addDish(dish) {
    const list = this.getDishes();
    const id = 'dish_' + Date.now();
    list.push({
      id,
      name: dish.name.trim(),
      price: Number(dish.price) || 0,
      description: (dish.description || '').trim(),
      note: (dish.note || '').trim(),
      categoryId: dish.categoryId || null,
      image: dish.image || '', // base64 or url
      available: dish.available !== false,
      createdAt: new Date().toISOString()
    });
    this.saveDishes(list);
    return id;
  },
  updateDish(id, data) {
    const list = this.getDishes().map(d => {
      if (d.id !== id) return d;
      return {
        ...d,
        name: data.name !== undefined ? data.name.trim() : d.name,
        price: data.price !== undefined ? Number(data.price) : d.price,
        description: data.description !== undefined ? data.description.trim() : d.description,
        note: data.note !== undefined ? data.note.trim() : d.note,
        categoryId: data.categoryId !== undefined ? data.categoryId : d.categoryId,
        image: data.image !== undefined ? data.image : d.image,
        available: data.available !== undefined ? data.available : d.available
      };
    });
    this.saveDishes(list);
  },
  deleteDish(id) {
    this.saveDishes(this.getDishes().filter(d => d.id !== id));
  },

  // ===== ORDERS =====
  getOrders() {
    return load(STORAGE_KEYS.ORDERS, []).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  },
  saveOrders(list) {
    save(STORAGE_KEYS.ORDERS, list);
  },
  addOrder(order) {
    const list = this.getOrders();
    const id = 'ord_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);
    const newOrder = {
      id,
      customerName: order.customerName.trim(),
      phone: order.phone.trim(),
      address: (order.address || '').trim(),
      note: (order.note || '').trim(),
      items: order.items, // [{dishId, name, price, qty}]
      total: order.total,
      status: 'new', // new | processing | done | cancelled
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    list.unshift(newOrder);
    this.saveOrders(list);
    return newOrder;
  },
  updateOrderStatus(id, status) {
    const list = this.getOrders().map(o => {
      if (o.id !== id) return o;
      return { ...o, status, updatedAt: new Date().toISOString() };
    });
    this.saveOrders(list);
  },
  deleteOrder(id) {
    this.saveOrders(this.getOrders().filter(o => o.id !== id));
  },

  // ===== AUTH =====
  isAdminLoggedIn() {
    return sessionStorage.getItem(STORAGE_KEYS.ADMIN_AUTH) === '1';
  },
  loginAdmin(password) {
    const settings = this.getSettings();
    if (password === settings.adminPassword) {
      sessionStorage.setItem(STORAGE_KEYS.ADMIN_AUTH, '1');
      return true;
    }
    return false;
  },
  logoutAdmin() {
    sessionStorage.removeItem(STORAGE_KEYS.ADMIN_AUTH);
  },
  changeAdminPassword(oldPass, newPass) {
    const settings = this.getSettings();
    if (oldPass !== settings.adminPassword) return false;
    this.saveSettings({ adminPassword: newPass });
    return true;
  }
};

// Format tiền VND
function formatMoney(n) {
  return new Intl.NumberFormat('vi-VN').format(n) + 'đ';
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleString('vi-VN', {
    day: '2-digit', month: '2-digit', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
}
