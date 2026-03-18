# 🛍️ ShopIndia - Complete Ecommerce Platform

A full-stack mobile-first ecommerce platform for dropshipping/reseller businesses in India.

---

## 🚀 Quick Start

### Option 1: Static Frontend (No Backend Needed)
Just open `frontend/index.html` in a browser — fully functional with localStorage!

### Option 2: Full Stack (Recommended)

```bash
cd backend
npm install
cp .env.example .env
node server.js
```

Visit:
- 🌐 **Store**: http://localhost:3001/frontend/index.html
- 🔧 **Admin**: http://localhost:3001/admin/index.html
- 📡 **API**: http://localhost:3001/api/health

---

## 🗂️ Project Structure

```
shopindia/
├── frontend/
│   ├── index.html        ← Complete PWA Store (all pages in one file)
│   └── manifest.json     ← PWA manifest
├── admin/
│   └── index.html        ← Admin Dashboard
├── backend/
│   ├── server.js         ← Express API server
│   ├── package.json
│   ├── .env.example      ← Environment config template
│   ├── data/             ← JSON file storage (auto-created)
│   └── uploads/          ← Payment screenshots & images
└── README.md
```

---

## 🔐 Admin Access

- **URL**: `/admin/index.html`
- **Username**: `admin`
- **Password**: `shopindia123`

⚠️ Change these in `.env` before going live!

---

## 📱 Features

### Customer Store
- ✅ Mobile-first PWA design
- ✅ Auto-sliding banners (8+ slides)
- ✅ Category navigation (18 categories)
- ✅ Product search with suggestions
- ✅ Cart & Wishlist
- ✅ Guest checkout (no OTP required)
- ✅ UPI payment with screenshot upload
- ✅ Order tracking by ID + Phone
- ✅ WhatsApp support button
- ✅ Share button on product pages
- ✅ Toast notifications
- ✅ Sticky header + bottom navigation

### Admin Dashboard
- ✅ Secure login
- ✅ Dashboard with analytics
- ✅ Order management + status updates
- ✅ Product CRUD with image upload
- ✅ Payment screenshot viewer
- ✅ Customer management
- ✅ Invoice PDF generation
- ✅ CSV export
- ✅ WhatsApp quick contact

---

## 🌐 Deployment

### Frontend → Vercel
```bash
# Just drag & drop the /frontend folder to vercel.com
# Or use Vercel CLI:
npx vercel frontend/
```

### Backend → Render.com (Free)
1. Push code to GitHub
2. Connect to Render.com
3. Set build command: `npm install`
4. Set start command: `node server.js`
5. Add environment variables from `.env.example`

### Admin → Netlify / Vercel
```bash
# Deploy /admin folder
npx vercel admin/
```

---

## 🛒 Business Configuration

Update these in the code:

| Setting | Value | Location |
|---------|-------|----------|
| UPI ID | `tanvir786@ptaxis` | `frontend/index.html` → payment section |
| WhatsApp | `7866048085` | `frontend/index.html` → wa-float |
| Store Name | `ShopIndia` | Both HTML files |
| Admin Pass | `shopindia123` | `admin/index.html` + `.env` |

---

## 📦 Order Workflow

```
Customer Orders
     ↓
Payment Screenshot Uploaded
     ↓
Admin reviews screenshot
     ↓
Admin marks "Confirmed"
     ↓
Admin manually orders on Meesho/Amazon/Flipkart
     ↓
Admin enters tracking number
     ↓
Admin marks "Shipped"
     ↓
Customer receives order
     ↓
Admin marks "Delivered"
```

---

## 🔧 Upgrade to MongoDB (Production)

Install mongoose:
```bash
npm install mongoose
```

Then replace the `DB` object in `server.js` with Mongoose models.

---

## 📞 Support

- WhatsApp: 7866048085
- UPI: tanvir786@ptaxis

---

*Built for Indian dropshipping & reseller businesses*
