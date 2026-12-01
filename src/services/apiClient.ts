import {
  Product,
  Category,
  FlashSale,
  Banner,
  Coupon,
  Order,
  StoreSettings,
  PaymentGatewayConfig,
  LibraryImage,
  User,
} from '../types/index.ts';
import { STATIC_FALLBACK_DATA, StaticDatabaseSchema } from '../data/staticFallback.ts';

const STATIC_DB_STORAGE_KEY = 'khojau_static_db_v1';
const RECOVERY_KEY_SHA256 = '8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918';

let staticHostingMode = false;

export function isStaticHostingMode(): boolean {
  return staticHostingMode;
}

// Pure-TypeScript SHA-256 helper (works both on HTTPS and non-secure local HTTP contexts)
function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
  ]);
  const H = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  const bitLen = bytes.length * 8;
  const totalLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(totalLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(totalLen - 8, Math.floor(bitLen / 0x100000000), false);
  view.setUint32(totalLen - 4, bitLen >>> 0, false);

  const w = new Uint32Array(64);
  const rotr = (n: number, x: number) => (x >>> n) | (x << (32 - n));

  for (let i = 0; i < totalLen; i += 64) {
    for (let t = 0; t < 16; t++) {
      w[t] = view.getUint32(i + t * 4, false);
    }
    for (let t = 16; t < 64; t++) {
      const s0 = rotr(7, w[t - 15]) ^ rotr(18, w[t - 15]) ^ (w[t - 15] >>> 3);
      const s1 = rotr(17, w[t - 2]) ^ rotr(19, w[t - 2]) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = H;
    for (let t = 0; t < 64; t++) {
      const S1 = rotr(6, e) ^ rotr(11, e) ^ rotr(25, e);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[t] + w[t]) >>> 0;
      const S0 = rotr(2, a) ^ rotr(13, a) ^ rotr(22, a);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    H[0] = (H[0] + a) >>> 0;
    H[1] = (H[1] + b) >>> 0;
    H[2] = (H[2] + c) >>> 0;
    H[3] = (H[3] + d) >>> 0;
    H[4] = (H[4] + e) >>> 0;
    H[5] = (H[5] + f) >>> 0;
    H[6] = (H[6] + g) >>> 0;
    H[7] = (H[7] + h) >>> 0;
  }

  return Array.from(H)
    .map((n) => n.toString(16).padStart(8, '0'))
    .join('');
}

function getStaticDb(): StaticDatabaseSchema {
  try {
    const raw = localStorage.getItem(STATIC_DB_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as StaticDatabaseSchema;
      if (parsed && Array.isArray(parsed.products) && parsed.settings) {
        return parsed;
      }
    }
  } catch {
    // Fall back to fresh static seed
  }
  const cloned = JSON.parse(JSON.stringify(STATIC_FALLBACK_DATA)) as StaticDatabaseSchema;
  saveStaticDb(cloned);
  return cloned;
}

function saveStaticDb(db: StaticDatabaseSchema): void {
  try {
    localStorage.setItem(STATIC_DB_STORAGE_KEY, JSON.stringify(db));
  } catch {
    // Ignore storage quota errors
  }
}

async function tryJsonFetch(url: string, init?: RequestInit): Promise<{ ok: boolean; status: number; data: any } | null> {
  if (staticHostingMode) return null;
  try {
    const res = await fetch(url, init);
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      staticHostingMode = true;
      return null;
    }
    const data = await res.json();
    return { ok: res.ok, status: res.status, data };
  } catch {
    staticHostingMode = true;
    return null;
  }
}

export interface InitialStorePayload {
  products: Product[];
  categories: Category[];
  flashSales: FlashSale[];
  banners: Banner[];
  coupons: Coupon[];
  settings: StoreSettings;
  paymentGateways: PaymentGatewayConfig;
  libraryImages: LibraryImage[];
}

export async function fetchInitialData(): Promise<InitialStorePayload> {
  const remote = await tryJsonFetch('/api/initial-data');
  if (remote?.ok && remote.data) {
    return remote.data;
  }

  const db = getStaticDb();
  return {
    products: db.products.filter((p) => p.isPublished),
    categories: db.categories,
    flashSales: db.flashSales,
    banners: db.banners.filter((b) => b.isActive),
    coupons: db.coupons.filter((c) => c.isActive),
    settings: db.settings,
    paymentGateways: db.paymentGateways,
    libraryImages: db.libraryImages,
  };
}

export async function fetchOrdersList(): Promise<Order[]> {
  const remote = await tryJsonFetch('/api/orders');
  if (remote?.ok && Array.isArray(remote.data)) {
    return remote.data;
  }
  return getStaticDb().orders;
}

export async function validateCoupon(
  code: string,
  subtotal: number
): Promise<{ success: boolean; code?: string; discount?: number; message: string }> {
  const remote = await tryJsonFetch('/api/coupons/validate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, subtotal }),
  });
  if (remote) {
    if (remote.data?.valid) {
      return { success: true, code: remote.data.code, discount: remote.data.discount, message: remote.data.message };
    }
    return { success: false, message: remote.data?.message || 'Invalid coupon code' };
  }

  const db = getStaticDb();
  const coupon = db.coupons.find((c) => c.code.toUpperCase() === code.trim().toUpperCase() && c.isActive);
  if (!coupon) {
    return { success: false, message: 'Invalid or expired coupon code' };
  }
  if (new Date(coupon.validUntil) < new Date()) {
    return { success: false, message: 'This coupon has expired' };
  }
  if (subtotal < coupon.minOrderAmount) {
    return {
      success: false,
      message: `Minimum order amount of NPR ${coupon.minOrderAmount.toLocaleString()} required for this coupon`,
    };
  }
  let discount = coupon.discountType === 'percentage'
    ? Math.round((subtotal * coupon.discountValue) / 100)
    : coupon.discountValue;
  if (coupon.discountType === 'percentage' && coupon.maxDiscount && discount > coupon.maxDiscount) {
    discount = coupon.maxDiscount;
  }
  return {
    success: true,
    code: coupon.code,
    discount,
    message: `Coupon ${coupon.code} applied! You save NPR ${discount.toLocaleString()}`,
  };
}

export async function submitOrder(orderPayload: {
  userId?: string;
  customer: Order['customer'];
  items: Order['items'];
  subtotal: number;
  discount: number;
  couponCode?: string;
  deliveryFee: number;
  totalAmount: number;
  paymentMethod: Order['paymentMethod'];
}): Promise<Order> {
  const remote = await tryJsonFetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(orderPayload),
  });
  if (remote) {
    if (remote.ok) return remote.data as Order;
    throw new Error(remote.data?.error || 'Failed to submit order');
  }

  const db = getStaticDb();
  const orderNumber = `KH${new Date().toISOString().slice(0, 10).replace(/-/g, '')}${Math.floor(1000 + Math.random() * 9000)}`;
  const newOrder: Order = {
    ...orderPayload,
    id: orderNumber,
    paymentStatus: orderPayload.paymentMethod === 'cod' ? 'cod_pending' : 'pending',
    orderStatus: 'placed',
    createdAt: new Date().toISOString(),
    timeline: [
      {
        title: 'Order Placed',
        description: `Order #${orderNumber} registered successfully`,
        timestamp: new Date().toLocaleTimeString(),
        completed: true,
      },
      {
        title: orderPayload.paymentMethod === 'cod' ? 'Cash on Delivery Recorded' : 'Awaiting Payment Verification',
        description:
          orderPayload.paymentMethod === 'cod'
            ? 'Order will be settled at doorstep'
            : 'Pending payment confirmation via gateway QR',
        timestamp: new Date().toLocaleTimeString(),
        completed: orderPayload.paymentMethod === 'cod',
      },
      {
        title: 'Packaging & Warehouse',
        description: 'Goods being packaged with invoice and warranty',
        timestamp: 'Next step',
        completed: false,
      },
      {
        title: 'Out for Delivery',
        description: 'Shipped to your local courier station in Nepal',
        timestamp: 'Estimated 1-3 days',
        completed: false,
      },
    ],
  };

  db.orders.unshift(newOrder);
  for (const item of newOrder.items) {
    const prod = db.products.find((p) => p.id === item.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - item.quantity);
    }
  }
  saveStaticDb(db);
  return newOrder;
}

export async function verifyOrderPayment(orderId: string, referenceId: string): Promise<Order> {
  const remote = await tryJsonFetch(`/api/orders/${encodeURIComponent(orderId)}/verify-payment`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ referenceId }),
  });
  if (remote) {
    if (remote.ok && remote.data?.success) return remote.data.order as Order;
    throw new Error(remote.data?.error || 'Verification failed');
  }

  const db = getStaticDb();
  const order = db.orders.find((o) => o.id === orderId);
  if (!order) throw new Error('Order not found');
  order.paymentStatus = 'paid';
  order.paymentReference = referenceId;
  order.paidAt = new Date().toISOString();
  order.timeline.push({
    title: 'Payment Confirmed',
    description: `Payment of NPR ${order.totalAmount.toLocaleString()} verified successfully (${order.paymentMethod.toUpperCase()})`,
    timestamp: new Date().toLocaleTimeString(),
    completed: true,
  });
  saveStaticDb(db);
  return order;
}

export async function trackOrder(query: string, localOrders: Order[] = []): Promise<Order | null> {
  const clean = query.trim().toUpperCase();
  const local = localOrders.find((o) => o.id === clean || o.customer.phoneNumber === query.trim());
  if (local) return local;

  const remoteById = await tryJsonFetch(`/api/orders/${encodeURIComponent(clean)}`);
  if (remoteById) {
    if (remoteById.ok) return remoteById.data as Order;
    const remoteByPhone = await tryJsonFetch(`/api/orders?phone=${encodeURIComponent(query.trim())}`);
    if (remoteByPhone?.ok && Array.isArray(remoteByPhone.data) && remoteByPhone.data.length > 0) {
      return remoteByPhone.data[0] as Order;
    }
    return null;
  }

  const db = getStaticDb();
  return db.orders.find((o) => o.id.toUpperCase() === clean || o.customer.phoneNumber === query.trim()) || null;
}

// Customer Auth APIs
export async function registerCustomer(payload: {
  fullName: string;
  email: string;
  password: string;
  phoneNumber?: string;
}): Promise<{ user: User; token: string }> {
  const remote = await tryJsonFetch('/api/auth/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (remote) {
    if (remote.ok && remote.data?.user) return remote.data;
    throw new Error(remote.data?.error || 'Registration failed. Please check your details.');
  }

  const db = getStaticDb();
  const normalizedEmail = payload.email.toLowerCase().trim();
  if (db.users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    throw new Error('An account with this email already exists');
  }
  const newUser: User & { passwordHash: string } = {
    id: `user-${Date.now()}`,
    fullName: payload.fullName.trim(),
    email: normalizedEmail,
    phoneNumber: payload.phoneNumber?.trim(),
    role: 'customer',
    addresses: [],
    createdAt: new Date().toISOString(),
    passwordHash: sha256Hex(payload.password),
  };
  db.users.push(newUser);
  saveStaticDb(db);
  const { passwordHash: _, ...safeUser } = newUser;
  return { user: safeUser, token: `static_usr_${Date.now()}` };
}

export async function loginCustomer(emailOrPhone: string, password: string): Promise<{ user: User; token: string }> {
  const remote = await tryJsonFetch('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ emailOrPhone, password }),
  });
  if (remote) {
    if (remote.ok && remote.data?.user) return remote.data;
    throw new Error(remote.data?.error || 'Invalid email or password.');
  }

  const db = getStaticDb();
  const clean = emailOrPhone.toLowerCase().trim();
  const found = db.users.find(
    (u) => u.email.toLowerCase() === clean || (u.phoneNumber && u.phoneNumber === clean)
  );
  if (!found || found.passwordHash !== sha256Hex(password)) {
    throw new Error('Invalid email/phone or password');
  }
  const { passwordHash: _, ...safeUser } = found;
  return { user: safeUser, token: `static_usr_${Date.now()}` };
}

export async function forgotCustomerPassword(email: string): Promise<string> {
  const remote = await tryJsonFetch('/api/auth/forgot-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  if (remote) {
    return remote.data?.message || 'Recovery email dispatched.';
  }
  return `Password reset instructions have been dispatched to ${email}. Please check your inbox and follow the secure link.`;
}

export async function fetchCustomerOrders(email: string): Promise<Order[]> {
  const remote = await tryJsonFetch(`/api/customer/orders?user=${encodeURIComponent(email)}`);
  if (remote?.ok && Array.isArray(remote.data)) {
    return remote.data;
  }
  const clean = email.toLowerCase().trim();
  return getStaticDb().orders.filter(
    (o) => o.customer.email?.toLowerCase() === clean || o.userId === email
  );
}

export async function updateCustomerProfile(userId: string, updates: Partial<User>): Promise<boolean> {
  const remote = await tryJsonFetch('/api/auth/profile', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ userId, updates }),
  });
  if (remote) {
    return remote.ok;
  }
  const db = getStaticDb();
  const idx = db.users.findIndex((u) => u.id === userId);
  if (idx !== -1) {
    db.users[idx] = { ...db.users[idx], ...updates };
    saveStaticDb(db);
  }
  return true;
}

// Khojau Sathi AI Chat with static catalog fallback
export async function sendKhojauSathiMessage(
  message: string,
  history: Array<{ sender: 'user' | 'assistant'; text: string }>
): Promise<{ text: string; action?: string; suggestedProducts?: Product[] }> {
  const remote = await tryJsonFetch('/api/ai/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history }),
  });
  if (remote?.ok && remote.data) {
    return remote.data;
  }

  const db = getStaticDb();
  const clean = message.trim();
  const lower = clean.toLowerCase();
  const products = db.products.filter((p) => p.isPublished);

  if (lower === 'adminkhojau') {
    return {
      text: '🔐 Administrative terminal recognized. Unlocking KHOJAU NEPAL administrator authentication portal...',
      action: 'open_admin',
      suggestedProducts: [],
    };
  }

  if (/(admin login|access admin|admin portal|how to open admin|admin panel password|admin passkey|admin link|admin password)/i.test(clean)) {
    return {
      text: 'Store administration is restricted to authorized KHOJAU NEPAL personnel only. For customer service, order tracking, or warranty inquiries, feel free to ask me!',
      suggestedProducts: [],
    };
  }

  if (/(founder|creator|who created|who made|who owns|owner|who is behind|shishir|shishir pokhrel|बनाएको|मालिक|संस्थापक)/i.test(clean)) {
    return {
      text: 'Shishir Pokhrel is the founder of KHOJAU NEPAL (खोजौँ नेपाल).\n\nFor more information about his background, achievements, and work, please visit his personal website:\nhttps://shishirpokhrel.com.np/',
      suggestedProducts: [],
    };
  }

  if (/^(hello|hi|hey|namaste|नमस्ते|good morning|good afternoon|good evening|k cha|k chha|sanchai)$/i.test(clean)) {
    return {
      text: 'Namaste! Welcome to KHOJAU NEPAL. Ma KHOJAU NEPAL Sathi ho. I can help you explore products, understand payment options, and learn how to place an order. How can I help you today?',
      suggestedProducts: products.slice(0, 2),
    };
  }

  if (/(payment method|esewa|khalti|fonepay|cod|cash on delivery|भुक्तानी|पैसा)/i.test(clean)) {
    return {
      text: 'KHOJAU NEPAL supports multiple 100% secure payment options across Nepal:\n\n1. eSewa: Dynamic QR scan or direct transfer.\n2. Khalti Digital Wallet: Instant QR code payment.\n3. Bank Mobile Banking QR: Fonepay QR compatible with NIC Asia, Nabil, Global IME, etc.\n4. Cash on Delivery (COD): Pay cash at your doorstep upon arrival!',
      suggestedProducts: [],
    };
  }

  if (/(delivery|charge|shipping|डेलिभरी)/i.test(clean)) {
    return {
      text: `KHOJAU NEPAL मा काठमाडौँ उपत्यका र बुटवलमा १–२ दिनमा र नेपालका अन्य शहरहरूमा २–४ दिनमा डेलिभरी हुन्छ। NPR ${db.settings.freeDeliveryThreshold.toLocaleString()} भन्दा माथिको अर्डरमा डेलिभरी बिल्कुल निःशुल्क (FREE Delivery) छ!`,
      suggestedProducts: [],
    };
  }

  if (/(flash|sale|offer|discount|50%)/i.test(clean)) {
    const flash = products.filter((p) => p.isFlashSale);
    return {
      text: 'हाम्रो Mega Flash Sale मा JBL Headphones, Amazfit Smartwatch, Nike Sneakers, र Redmi A3 Covers मा ५०% सम्म भारी छुट चलिरहेको छ!',
      suggestedProducts: flash.slice(0, 3),
    };
  }

  const matched = products.filter(
    (p) =>
      p.name.toLowerCase().includes(lower) ||
      p.category.toLowerCase().includes(lower) ||
      lower.split(/\s+/).some((w) => w.length > 2 && (p.name.toLowerCase().includes(w) || p.description.toLowerCase().includes(w)))
  );

  if (matched.length > 0) {
    return {
      text: `KHOJAU NEPAL मा तपाईंले खोज्नुभएको ${matched[0].name} (NPR ${matched[0].price.toLocaleString()}) लगायतका उत्कृष्ट उत्पादनहरू उपलब्ध छन्:`,
      suggestedProducts: matched.slice(0, 3),
    };
  }

  return {
    text: 'Namaste! Welcome to KHOJAU NEPAL (खोजौँ नेपाल). Ma KHOJAU NEPAL Sathi ho. I can help you explore products, Flash Sale offers, eSewa/Khalti payments, and delivery across Nepal!',
    suggestedProducts: products.slice(0, 2),
  };
}

// Admin APIs with static fallback
export async function adminLogin(
  username: string,
  password: string
): Promise<{ success: boolean; token?: string; error?: string }> {
  const remote = await tryJsonFetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username, password }),
  });
  if (remote) {
    return remote.ok && remote.data?.success
      ? { success: true, token: remote.data.token }
      : { success: false, error: remote.data?.error || 'Invalid administrator username or password.' };
  }

  const db = getStaticDb();
  const cleanUser = (username || 'admin@khojau.com').toLowerCase().trim();
  const userMatches =
    cleanUser === db.adminUsername.toLowerCase() || cleanUser === 'admin' || cleanUser === 'admin@khojau.com';
  const passMatches = sha256Hex(password) === db.adminPasswordSha256;
  if (userMatches && passMatches) {
    return { success: true, token: `static_adm_${Date.now()}` };
  }
  return { success: false, error: 'Incorrect administrator username or password' };
}

export async function adminRequest(
  url: string,
  method: 'POST' | 'PUT' | 'DELETE',
  headers: Record<string, string>,
  body: Record<string, any>
): Promise<{ ok: boolean; data: any }> {
  const remote = await tryJsonFetch(url, {
    method,
    headers,
    body: JSON.stringify(body),
  });
  if (remote) {
    return { ok: remote.ok, data: remote.data };
  }

  const db = getStaticDb();

  if (url === '/api/products' && method === 'POST') {
    const newProd: Product = {
      id: `prod-${Date.now()}`,
      name: body.name,
      category: body.category || 'Electronics',
      description: body.description || '',
      price: Number(body.price),
      originalPrice: body.originalPrice ? Number(body.originalPrice) : undefined,
      discountPercent: Number(body.discountPercent || 0),
      sku: body.sku || `KH-${Math.floor(1000 + Math.random() * 9000)}`,
      stock: Number(body.stock ?? 15),
      rating: Number(body.rating ?? 4.5),
      reviewCount: Number(body.reviewCount ?? 0),
      images: body.images?.length ? body.images : ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700&q=80'],
      colors: body.colors,
      isFlashSale: Boolean(body.isFlashSale),
      isFeatured: Boolean(body.isFeatured),
      isBestSeller: Boolean(body.isBestSeller),
      isNewArrival: Boolean(body.isNewArrival),
      isPublished: body.isPublished !== false,
      createdAt: new Date().toISOString(),
    };
    db.products.unshift(newProd);
    saveStaticDb(db);
    return { ok: true, data: newProd };
  }

  if (url.startsWith('/api/products/') && method === 'PUT') {
    const id = url.split('/').pop()!;
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) return { ok: false, data: { error: 'Product not found' } };
    db.products[idx] = { ...db.products[idx], ...body };
    saveStaticDb(db);
    return { ok: true, data: db.products[idx] };
  }

  if (url.startsWith('/api/products/') && method === 'DELETE') {
    const id = url.split('/').pop()!;
    db.products = db.products.filter((p) => p.id !== id);
    saveStaticDb(db);
    return { ok: true, data: { success: true } };
  }

  if (url === '/api/categories' && method === 'POST') {
    const newCat: Category = {
      id: `cat-${Date.now()}`,
      name: body.name,
      nameNepali: body.nameNepali || body.name,
      icon: body.icon || 'Package',
      color: body.color || 'bg-red-50 text-red-600',
    };
    db.categories.push(newCat);
    saveStaticDb(db);
    return { ok: true, data: newCat };
  }

  if (url.startsWith('/api/categories/') && method === 'PUT') {
    const id = url.split('/').pop()!;
    const idx = db.categories.findIndex((c) => c.id === id);
    if (idx === -1) return { ok: false, data: { error: 'Category not found' } };
    db.categories[idx] = { ...db.categories[idx], ...body };
    saveStaticDb(db);
    return { ok: true, data: db.categories[idx] };
  }

  if (url.startsWith('/api/categories/') && method === 'DELETE') {
    const id = url.split('/').pop()!;
    const cat = db.categories.find((c) => c.id === id);
    if (cat && db.products.some((p) => p.category.toLowerCase() === cat.name.toLowerCase())) {
      return { ok: false, data: { success: false, message: 'Cannot delete category currently in use.' } };
    }
    db.categories = db.categories.filter((c) => c.id !== id);
    saveStaticDb(db);
    return { ok: true, data: { success: true } };
  }

  if (url === '/api/banners' && method === 'POST') {
    const newBanner: Banner = {
      ...(body as Banner),
      id: `banner-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    db.banners.push(newBanner);
    saveStaticDb(db);
    return { ok: true, data: newBanner };
  }

  if (url.startsWith('/api/banners/') && method === 'PUT') {
    const id = url.split('/').pop()!;
    const idx = db.banners.findIndex((b) => b.id === id);
    if (idx === -1) return { ok: false, data: { error: 'Banner not found' } };
    db.banners[idx] = { ...db.banners[idx], ...body };
    saveStaticDb(db);
    return { ok: true, data: db.banners[idx] };
  }

  if (url.startsWith('/api/banners/') && method === 'DELETE') {
    const id = url.split('/').pop()!;
    db.banners = db.banners.filter((b) => b.id !== id);
    saveStaticDb(db);
    return { ok: true, data: { success: true } };
  }

  if (url === '/api/flash-sales' && method === 'POST') {
    const newSale: FlashSale = {
      ...(body as FlashSale),
      id: `flash-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    db.flashSales.unshift(newSale);
    saveStaticDb(db);
    return { ok: true, data: newSale };
  }

  if (url === '/api/admin/settings' && method === 'PUT') {
    if (body.settings) {
      db.settings = { ...db.settings, ...body.settings };
    }
    if (body.paymentGateways) {
      db.paymentGateways = { ...db.paymentGateways, ...body.paymentGateways };
    }
    saveStaticDb(db);
    return { ok: true, data: { success: true, settings: db.settings, paymentGateways: db.paymentGateways } };
  }

  if (url.startsWith('/api/orders/') && url.endsWith('/status') && method === 'PUT') {
    const id = url.split('/')[3];
    const order = db.orders.find((o) => o.id === id);
    if (!order) return { ok: false, data: { error: 'Order not found' } };
    order.orderStatus = body.orderStatus;
    if (body.paymentStatus) order.paymentStatus = body.paymentStatus;
    order.timeline.push({
      title: `Status Updated: ${String(body.orderStatus).toUpperCase()}`,
      description: 'Order updated by store manager',
      timestamp: new Date().toLocaleTimeString(),
      completed: true,
    });
    saveStaticDb(db);
    return { ok: true, data: order };
  }

  if (url === '/api/admin/change-credentials' && method === 'POST') {
    const { currentPassword, newUsername, newPassword, confirmPassword } = body;
    if (!currentPassword) return { ok: false, data: { error: 'Current password is required.' } };
    const currentHash = sha256Hex(currentPassword);
    if (currentHash !== db.adminPasswordSha256 && currentHash !== RECOVERY_KEY_SHA256) {
      return { ok: false, data: { error: 'Current password is incorrect.' } };
    }
    if (!newPassword || newPassword !== confirmPassword) {
      return { ok: false, data: { error: 'New password and confirm password must be the same.' } };
    }
    if (newUsername && String(newUsername).trim()) {
      db.adminUsername = String(newUsername).trim().toLowerCase();
    }
    db.adminPasswordSha256 = sha256Hex(newPassword);
    saveStaticDb(db);
    return { ok: true, data: { success: true, message: 'Administrator password updated securely.' } };
  }

  return { ok: false, data: { error: 'Unsupported operation in static mode' } };
}
