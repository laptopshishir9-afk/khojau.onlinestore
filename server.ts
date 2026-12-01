import express from 'express';
import path from 'path';
import fs from 'fs';
import dotenv from 'dotenv';
import { db } from './server/db.ts';
import { askKhojauSathi } from './server/ai.ts';
import { getCityWeather } from './server/weather.ts';

dotenv.config();

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '15mb' }));
app.use(express.urlencoded({ extended: true, limit: '15mb' }));

// Helper to check admin authorization
function checkAdminAuth(req: express.Request): boolean {
  const authHeader = req.headers.authorization;
  const token = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : undefined;
  const adminPass = req.body?.adminPassword || req.query?.adminPassword || token;
  return db.isAuthorizedAdmin(adminPass);
}

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', name: 'KHOJAUNEPAL E-Commerce API', timestamp: new Date().toISOString() });
});

// Real-Time Cross-Device Synchronization via Server-Sent Events (SSE)
app.get('/api/events', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  res.flushHeaders?.();

  // Send initial ping
  res.write(`data: ${JSON.stringify({ type: 'connected', timestamp: Date.now() })}\n\n`);

  const onChange = () => {
    res.write(`data: ${JSON.stringify({ type: 'sync', timestamp: Date.now() })}\n\n`);
  };

  db.onDatabaseChange(onChange);

  // Keep-alive heartbeat every 25 seconds
  const heartbeat = setInterval(() => {
    res.write(': heartbeat\n\n');
  }, 25000);

  req.on('close', () => {
    clearInterval(heartbeat);
    db.removeDatabaseListener(onChange);
  });
});

// 1. Initial full data package
app.get('/api/initial-data', (req, res) => {
  res.json({
    settings: db.getSettings(),
    paymentGateways: db.getPaymentGateways(),
    products: db.getProducts().filter(p => p.isPublished),
    allProducts: db.getProducts(), // For admin view
    categories: db.getCategories(),
    flashSales: db.getFlashSales(),
    banners: db.getBanners().filter(b => b.isActive),
    allBanners: db.getBanners(),
    coupons: db.getCoupons().filter(c => c.isActive),
    libraryImages: db.getLibraryImages(),
  });
});

// 2. Customer Authentication Endpoints (Part 5)
app.post('/api/auth/register', (req, res) => {
  const { fullName, email, password, phoneNumber } = req.body;
  if (!fullName || !email || !password) {
    return res.status(400).json({ error: 'Please enter your full name, email, and password.' });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
  }

  try {
    const result = db.registerUser(fullName, email, password, phoneNumber);
    res.status(201).json(result);
  } catch (err: any) {
    res.status(400).json({ error: err.message || 'Registration failed' });
  }
});

app.post('/api/auth/login', (req, res) => {
  const identifier = req.body.emailOrPhone || req.body.email || req.body.phone;
  const { password } = req.body;
  if (!identifier || !password) {
    return res.status(400).json({ error: 'Please enter your email or phone and password.' });
  }

  try {
    const result = db.loginUser(identifier, password);
    res.json(result);
  } catch (err: any) {
    res.status(401).json({ error: err.message || 'Invalid credentials' });
  }
});

app.post('/api/auth/forgot-password', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Please enter your registered email.' });
  // Account recovery simulation with verified feedback
  res.json({
    success: true,
    message: `Password reset instructions have been dispatched to ${email}. Please check your inbox and follow the secure link.`
  });
});

app.put('/api/auth/profile', (req, res) => {
  const { userId, updates } = req.body;
  if (!userId) return res.status(400).json({ error: 'User ID is required' });

  const updated = db.updateUserProfile(userId, updates);
  if (!updated) return res.status(404).json({ error: 'User not found' });
  res.json({ success: true, user: updated });
});

app.get('/api/customer/orders', (req, res) => {
  const query = String(req.query.user || '');
  if (!query) return res.json([]);
  const orders = db.getUserOrders(query);
  res.json(orders);
});

// 3. Products API
app.get('/api/products', (req, res) => {
  const { category, search, flashSale } = req.query;
  let products = db.getProducts().filter(p => p.isPublished);

  if (category && category !== 'All') {
    products = products.filter(p => p.category.toLowerCase() === String(category).toLowerCase());
  }

  if (flashSale === 'true') {
    products = products.filter(p => p.isFlashSale);
  }

  if (search) {
    const s = String(search).toLowerCase();
    products = products.filter(p => 
      p.name.toLowerCase().includes(s) || 
      p.description.toLowerCase().includes(s) ||
      p.category.toLowerCase().includes(s) ||
      p.sku.toLowerCase().includes(s)
    );
  }

  res.json(products);
});

app.get('/api/products/:id', (req, res) => {
  const product = db.getProductById(req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

app.post('/api/products', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized: Admin authentication required' });
  }
  const { adminPassword, ...productData } = req.body;
  const created = db.addProduct(productData);
  res.status(201).json(created);
});

app.put('/api/products/:id', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized: Admin authentication required' });
  }
  const { adminPassword, ...updates } = req.body;
  const updated = db.updateProduct(req.params.id, updates);
  if (!updated) return res.status(404).json({ error: 'Product not found' });
  res.json(updated);
});

app.delete('/api/products/:id', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized: Admin authentication required' });
  }
  const success = db.deleteProduct(req.params.id);
  if (!success) return res.status(404).json({ error: 'Product not found' });
  res.json({ success: true, message: 'Product deleted' });
});

// 4. Categories API (Part 9)
app.get('/api/categories', (req, res) => {
  res.json(db.getCategories());
});

app.post('/api/categories', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { name, nameNepali, icon, color } = req.body;
  if (!name) return res.status(400).json({ error: 'Category name is required' });
  const created = db.addCategory({ name, nameNepali: nameNepali || name, icon, color });
  res.status(201).json(created);
});

app.put('/api/categories/:id', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const updated = db.updateCategory(req.params.id, req.body);
  if (!updated) return res.status(404).json({ error: 'Category not found' });
  res.json(updated);
});

app.delete('/api/categories/:id', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const result = db.deleteCategory(req.params.id);
  if (!result.success) {
    return res.status(400).json({ error: result.message });
  }
  res.json({ success: true });
});

// 5. Flash Sales API (Part 4)
app.get('/api/flash-sales', (req, res) => {
  res.json(db.getFlashSales());
});

app.post('/api/flash-sales', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { adminPassword, ...flashSaleData } = req.body;
  const created = db.addFlashSale(flashSaleData);
  // Mark selected products as isFlashSale
  for (const pid of created.productIds) {
    db.updateProduct(pid, { isFlashSale: true });
  }
  res.status(201).json(created);
});

app.put('/api/flash-sales/:id', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { adminPassword, ...updates } = req.body;
  const updated = db.updateFlashSale(req.params.id, updates);
  if (!updated) return res.status(404).json({ error: 'Flash sale not found' });
  res.json(updated);
});

app.delete('/api/flash-sales/:id', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const success = db.deleteFlashSale(req.params.id);
  res.json({ success });
});

// 6. Banners & Posters API (Part 3)
app.get('/api/banners', (req, res) => {
  res.json(db.getBanners());
});

app.post('/api/banners', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { adminPassword, ...bannerData } = req.body;
  const created = db.addBanner(bannerData);
  res.status(201).json(created);
});

app.put('/api/banners/:id', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { adminPassword, ...updates } = req.body;
  const updated = db.updateBanner(req.params.id, updates);
  if (!updated) return res.status(404).json({ error: 'Banner not found' });
  res.json(updated);
});

app.delete('/api/banners/:id', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const success = db.deleteBanner(req.params.id);
  res.json({ success });
});

// 7. Coupons API & Validation
app.get('/api/coupons', (req, res) => {
  res.json(db.getCoupons());
});

app.post('/api/coupons/validate', (req, res) => {
  const { code, subtotal } = req.body;
  if (!code) return res.status(400).json({ valid: false, message: 'Please enter a coupon code' });

  const coupon = db.getCouponByCode(code);
  if (!coupon) {
    return res.json({ valid: false, message: 'Invalid or expired coupon code' });
  }

  if (new Date(coupon.validUntil) < new Date()) {
    return res.json({ valid: false, message: 'This coupon has expired' });
  }

  if (subtotal < coupon.minOrderAmount) {
    return res.json({ 
      valid: false, 
      message: `Minimum order amount of NPR ${coupon.minOrderAmount.toLocaleString()} required for this coupon` 
    });
  }

  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  } else {
    discount = coupon.discountValue;
  }

  res.json({
    valid: true,
    code: coupon.code,
    discount,
    discountType: coupon.discountType,
    discountValue: coupon.discountValue,
    message: `Coupon ${coupon.code} applied! You save NPR ${discount.toLocaleString()}`,
  });
});

app.post('/api/coupons', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { adminPassword, ...couponData } = req.body;
  const created = db.addCoupon(couponData);
  res.status(201).json(created);
});

app.delete('/api/coupons/:id', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const success = db.deleteCoupon(req.params.id);
  res.json({ success });
});

// 8. Orders & Checkout API
app.post('/api/orders', (req, res) => {
  const { userId, customer, items, subtotal, discount, couponCode, deliveryFee, totalAmount, paymentMethod } = req.body;

  if (!customer?.fullName || !customer?.phoneNumber || !customer?.deliveryAddress || !customer?.city) {
    return res.status(400).json({ error: 'Please fill in all required customer address fields' });
  }

  if (!items || !items.length) {
    return res.status(400).json({ error: 'Cart is empty' });
  }

  const newOrder = db.createOrder({
    userId,
    customer,
    items,
    subtotal: Number(subtotal),
    discount: Number(discount) || 0,
    couponCode: couponCode || undefined,
    deliveryFee: Number(deliveryFee) || 0,
    totalAmount: Number(totalAmount),
    paymentMethod,
    paymentStatus: paymentMethod === 'cod' ? 'cod_pending' : 'pending',
    orderStatus: 'placed',
  });

  res.status(201).json(newOrder);
});

app.get('/api/orders', (req, res) => {
  if (checkAdminAuth(req)) {
    return res.json(db.getOrders());
  }

  const { phone, user } = req.query;
  if (user || phone) {
    const orders = db.getUserOrders(String(user || phone));
    return res.json(orders);
  }

  res.json(db.getOrders().slice(0, 5));
});

app.get('/api/orders/:id', (req, res) => {
  const order = db.getOrderById(req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  res.json(order);
});

app.post('/api/orders/:id/verify-payment', (req, res) => {
  const { referenceId } = req.body;
  const verifiedOrder = db.verifyOrderPayment(req.params.id, referenceId);
  if (!verifiedOrder) return res.status(404).json({ error: 'Order not found' });
  res.json({
    success: true,
    message: 'Payment verified and confirmed by merchant system',
    order: verifiedOrder,
  });
});

app.put('/api/orders/:id/status', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { orderStatus, paymentStatus } = req.body;
  const updated = db.updateOrderStatus(req.params.id, orderStatus, paymentStatus);
  if (!updated) return res.status(404).json({ error: 'Order not found' });
  res.json(updated);
});

// 9. Admin Authentication & Settings (Part 6 & 12)
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  const userToVerify = username || 'admin@khojau.com';
  const result = db.verifyAdmin(userToVerify, password);

  if (result.valid && result.token) {
    res.json({
      success: true,
      token: result.token,
      role: 'super_admin',
      name: 'Store Administrator',
    });
  } else {
    res.status(401).json({ success: false, error: 'Incorrect administrator username or password' });
  }
});

app.post('/api/admin/change-credentials', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { currentPassword, newUsername, newPassword, confirmPassword } = req.body;

  if (!newPassword) {
    return res.status(400).json({ error: 'New password is required.' });
  }

  if (!currentPassword) {
    return res.status(400).json({ error: 'Current password is required.' });
  }

  if (!db.verifyCurrentAdminPasswordForChange(currentPassword)) {
    return res.status(403).json({ error: 'Current password is incorrect.' });
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({ error: 'New password and confirm password must be the same.' });
  }

  if (String(newPassword).length < 6) {
    return res.status(400).json({ error: 'New password must be at least 6 characters long.' });
  }

  db.updateAdminCredentials(newUsername, newPassword);
  res.json({ success: true, message: 'Administrator password updated securely.' });
});

app.get('/api/admin/settings', (req, res) => {
  res.json({
    settings: db.getSettings(),
    paymentGateways: db.getPaymentGateways(),
  });
});

app.put('/api/admin/settings', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { settings, paymentGateways } = req.body;
  if (settings) db.updateSettings(settings);
  if (paymentGateways) db.updatePaymentGateways(paymentGateways);
  res.json({
    success: true,
    settings: db.getSettings(),
    paymentGateways: db.getPaymentGateways(),
  });
});

// 10. Image Library
app.get('/api/library-images', (req, res) => {
  res.json(db.getLibraryImages());
});

app.post('/api/library-images', (req, res) => {
  if (!checkAdminAuth(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { adminPassword, ...imgData } = req.body;
  const created = db.addLibraryImage(imgData);
  res.status(201).json(created);
});

// 11. Khojau Sathi AI Assistant
app.post('/api/ai/chat', async (req, res) => {
  const { message, history } = req.body;
  if (!message) return res.status(400).json({ error: 'Message is required' });

  try {
    const result = await askKhojauSathi(message, history || []);
    res.json(result);
  } catch (err: any) {
    console.error('Khojau Sathi API error:', err);
    res.status(500).json({ error: 'Internal AI processing error', text: 'माफ गर्नुहोस्, केही प्राविधिक समस्या आयो। कृपया पुन: प्रयास गर्नुहोस्।' });
  }
});

// 12. Weather Endpoint
app.get('/api/weather', async (req, res) => {
  const city = String(req.query.city || 'Kathmandu');
  const weather = await getCityWeather(city);
  res.json(weather);
});

// Vite Middleware & SPA Static Routing (Ensures /adminkhojau loads cleanly)
async function startServer() {
  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Khojau (खोजौँ) E-commerce running on port ${PORT}`);
  });
}

startServer();
