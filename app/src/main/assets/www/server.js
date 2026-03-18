const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/frontend', express.static(path.join(__dirname, 'frontend')));
app.use('/admin', express.static(path.join(__dirname, 'admin')));

// Ensure uploads folder
if (!fs.existsSync('./uploads')) fs.mkdirSync('./uploads', { recursive: true });
if (!fs.existsSync('./data')) fs.mkdirSync('./data', { recursive: true });

// Simple JSON file database (replace with MongoDB/MySQL in production)
const DB = {
  read: (file) => {
    try {
      const p = path.join(__dirname, 'data', file + '.json');
      if (!fs.existsSync(p)) return [];
      return JSON.parse(fs.readFileSync(p, 'utf8'));
    } catch { return []; }
  },
  write: (file, data) => {
    fs.writeFileSync(path.join(__dirname, 'data', file + '.json'), JSON.stringify(data, null, 2));
  }
};

// File upload config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, './uploads'),
  destination: (req, file, cb) => cb(null, path.join(__dirname, 'uploads')),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, Date.now() + '-' + Math.round(Math.random() * 1E9) + ext);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|gif|webp/;
    const ok = allowed.test(path.extname(file.originalname).toLowerCase()) && allowed.test(file.mimetype);
    cb(ok ? null : new Error('Only image files allowed'), ok);
  }
});

// Auth middleware
const adminAuth = (req, res, next) => {
  const token = req.headers['x-admin-token'];
  if (token !== (process.env.ADMIN_TOKEN || 'shopindia-admin-token')) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next();
};

// ============ PRODUCTS API ============
app.get('/api/products', (req, res) => {
  let products = DB.read('products');
  const { category, search, sort, limit = 20, offset = 0 } = req.query;
  
  if (category) products = products.filter(p => p.category === category);
  if (search) products = products.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.category.toLowerCase().includes(search.toLowerCase())
  );
  if (sort === 'price-low') products.sort((a, b) => a.price - b.price);
  if (sort === 'price-high') products.sort((a, b) => b.price - a.price);
  if (sort === 'rating') products.sort((a, b) => b.rating - a.rating);
  if (sort === 'newest') products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  const total = products.length;
  products = products.slice(+offset, +offset + +limit);
  
  res.json({ products, total, offset: +offset, limit: +limit });
});

app.get('/api/products/:id', (req, res) => {
  const products = DB.read('products');
  const product = products.find(p => p.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
});

app.post('/api/admin/products', adminAuth, upload.single('image'), (req, res) => {
  const products = DB.read('products');
  const product = {
    id: 'PROD-' + Date.now(),
    ...JSON.parse(req.body.data || '{}'),
    img: req.file ? `/uploads/${req.file.filename}` : req.body.imgUrl,
    createdAt: new Date().toISOString()
  };
  products.push(product);
  DB.write('products', products);
  res.json({ success: true, product });
});

app.put('/api/admin/products/:id', adminAuth, (req, res) => {
  const products = DB.read('products');
  const idx = products.findIndex(p => p.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  products[idx] = { ...products[idx], ...req.body, updatedAt: new Date().toISOString() };
  DB.write('products', products);
  res.json({ success: true, product: products[idx] });
});

app.delete('/api/admin/products/:id', adminAuth, (req, res) => {
  let products = DB.read('products');
  products = products.filter(p => p.id !== req.params.id);
  DB.write('products', products);
  res.json({ success: true });
});

// ============ ORDERS API ============
app.post('/api/orders', upload.single('screenshot'), (req, res) => {
  try {
    const orderData = JSON.parse(req.body.orderData || '{}');
    const orders = DB.read('orders');
    
    // Generate order ID
    const orderId = 'SI-' + String(orders.length + 1).padStart(6, '0');
    
    const order = {
      id: orderId,
      ...orderData,
      screenshot: req.file ? `/uploads/${req.file.filename}` : null,
      status: 'Payment Verification Pending',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };
    
    orders.push(order);
    DB.write('orders', orders);
    
    // WhatsApp notification (use WhatsApp Business API in production)
    console.log(`📦 New Order: ${orderId} from ${orderData.name} - ₹${orderData.total}`);
    
    res.json({ success: true, orderId, order });
  } catch (err) {
    res.status(400).json({ error: 'Invalid order data', details: err.message });
  }
});

app.get('/api/orders/track', (req, res) => {
  const { orderId, phone } = req.query;
  if (!orderId || !phone) return res.status(400).json({ error: 'Order ID and phone required' });
  
  const orders = DB.read('orders');
  const order = orders.find(o => o.id === orderId && o.phone === phone);
  
  if (!order) return res.status(404).json({ error: 'Order not found' });
  
  // Return safe subset (no screenshot URL)
  const { screenshot, ...safeOrder } = order;
  res.json(safeOrder);
});

app.get('/api/admin/orders', adminAuth, (req, res) => {
  const orders = DB.read('orders');
  const { status, search, limit = 50, offset = 0 } = req.query;
  
  let filtered = orders;
  if (status) filtered = filtered.filter(o => o.status === status);
  if (search) filtered = filtered.filter(o => 
    o.id.includes(search) || o.name?.toLowerCase().includes(search.toLowerCase()) || o.phone?.includes(search)
  );
  
  filtered = filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const total = filtered.length;
  filtered = filtered.slice(+offset, +offset + +limit);
  
  res.json({ orders: filtered, total });
});

app.put('/api/admin/orders/:id', adminAuth, (req, res) => {
  const orders = DB.read('orders');
  const idx = orders.findIndex(o => o.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Order not found' });
  
  orders[idx] = { ...orders[idx], ...req.body, updatedAt: new Date().toISOString() };
  DB.write('orders', orders);
  
  console.log(`📝 Order ${req.params.id} updated to: ${req.body.status}`);
  
  res.json({ success: true, order: orders[idx] });
});

// ============ ANALYTICS ============
app.get('/api/admin/analytics', adminAuth, (req, res) => {
  const orders = DB.read('orders');
  const products = DB.read('products');
  
  const stats = {
    totalOrders: orders.length,
    totalRevenue: orders.reduce((s, o) => s + (o.total || 0), 0),
    pendingOrders: orders.filter(o => o.status.includes('Pending')).length,
    confirmedOrders: orders.filter(o => o.status === 'Confirmed').length,
    shippedOrders: orders.filter(o => o.status === 'Shipped').length,
    deliveredOrders: orders.filter(o => o.status === 'Delivered').length,
    totalProducts: products.length,
    statusBreakdown: {},
    recentOrders: orders.slice(-5).reverse()
  };
  
  orders.forEach(o => {
    stats.statusBreakdown[o.status] = (stats.statusBreakdown[o.status] || 0) + 1;
  });
  
  res.json(stats);
});

// ============ ADMIN AUTH ============
app.post('/api/admin/login', (req, res) => {
  const { username, password } = req.body;
  const adminUser = process.env.ADMIN_USER || 'admin';
  const adminPass = process.env.ADMIN_PASS || 'shopindia123';
  
  if (username === adminUser && password === adminPass) {
    res.json({ 
      success: true, 
      token: process.env.ADMIN_TOKEN || 'shopindia-admin-token',
      message: 'Login successful'
    });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// ============ REVIEWS API ============
app.get('/api/reviews/:productId', (req, res) => {
  const reviews = DB.read('reviews');
  res.json(reviews.filter(r => r.productId === req.params.productId));
});

app.post('/api/reviews', (req, res) => {
  const reviews = DB.read('reviews');
  const review = {
    id: 'REV-' + Date.now(),
    ...req.body,
    createdAt: new Date().toISOString(),
    approved: false
  };
  reviews.push(review);
  DB.write('reviews', reviews);
  res.json({ success: true, review });
});

app.put('/api/admin/reviews/:id', adminAuth, (req, res) => {
  const reviews = DB.read('reviews');
  const idx = reviews.findIndex(r => r.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });
  reviews[idx] = { ...reviews[idx], ...req.body };
  DB.write('reviews', reviews);
  res.json({ success: true });
});

// ============ CATEGORIES API ============
app.get('/api/categories', (req, res) => {
  const categories = [
    {id:1,name:'Trending',icon:'🔥'},
    {id:2,name:'Kurti Saree and Lehanga',icon:'👗'},
    {id:3,name:'Women Western',icon:'👚'},
    {id:4,name:'Lingerie',icon:'💝'},
    {id:5,name:'Men',icon:'👔'},
    {id:6,name:'Kids and Toys',icon:'🧒'},
    {id:7,name:'Home and Kitchen',icon:'🏠'},
    {id:8,name:'Beauty and Health',icon:'💄'},
    {id:9,name:'Jewellery and Accessories',icon:'💍'},
    {id:10,name:'Bags and Footwear',icon:'👜'},
    {id:11,name:'Electronics',icon:'📱'},
    {id:12,name:'Sports and Fitness',icon:'⚽'},
    {id:13,name:'Car and Motorbike',icon:'🚗'},
    {id:14,name:'Office and Supplies',icon:'📁'},
    {id:15,name:'Grocery',icon:'🥬'},
    {id:16,name:'Books',icon:'📚'},
    {id:17,name:'Pet Supplies',icon:'🐾'},
    {id:18,name:'Musical Instruments',icon:'🎸'},
  ];
  res.json(categories);
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), name: 'ShopIndia API' });
});

// Root redirect
app.get('/', (req, res) => {
  res.redirect('/frontend/index.html');
});

app.listen(PORT, () => {
  console.log(`✅ ShopIndia Backend running on http://localhost:${PORT}`);
  console.log(`🌐 Frontend: http://localhost:${PORT}/frontend/index.html`);
  console.log(`🔧 Admin: http://localhost:${PORT}/admin/index.html`);
  console.log(`📡 API: http://localhost:${PORT}/api/health`);
});

module.exports = app;
