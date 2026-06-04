# 🎆 SivaCrackers — Fireworks Ecommerce Platform

A production-ready full-stack ecommerce website for Sivakasi fireworks.

## 🧱 Tech Stack
- **Frontend**: React + Vite + Tailwind CSS + Zustand + React Router
- **Backend**: Supabase (PostgreSQL + Auth + Storage + Edge Functions)
- **Payments**: Razorpay (UPI / Cards / Net Banking)
- **Deployment**: Vercel (frontend) + Supabase (backend)

---

## 🚀 Quick Start

### 1. Clone & Install
```bash
git clone https://github.com/your-org/crackers-ecommerce.git
cd crackers-ecommerce
npm install
```

### 2. Set Up Supabase
1. Go to [supabase.com](https://supabase.com) → Create new project
2. In SQL Editor, run `supabase/migrations/001_schema.sql` completely
3. Go to Storage → Create two public buckets:
   - `product-images`
   - `category-images`
4. Copy your project URL and anon key

### 3. Configure Environment
```bash
cp .env.example .env
```
Edit `.env`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
VITE_RAZORPAY_KEY_ID=rzp_live_xxxxxxxxxxxx
VITE_WHATSAPP_NUMBER=919876543210
```

### 4. Set Up Razorpay
1. Sign up at [razorpay.com](https://razorpay.com)
2. Get your Key ID and Key Secret from Dashboard → Settings → API Keys
3. Set `VITE_RAZORPAY_KEY_ID` in your `.env`

### 5. Deploy Supabase Edge Functions
```bash
npm install -g supabase
supabase login
supabase link --project-ref your-project-ref

# Set secrets
supabase secrets set RAZORPAY_KEY_ID=rzp_live_xxx
supabase secrets set RAZORPAY_KEY_SECRET=your-secret-key

# Deploy functions
supabase functions deploy create-razorpay-order
supabase functions deploy verify-razorpay-payment
```

### 6. Create Admin User
After signing up, run in Supabase SQL Editor:
```sql
update profiles set role = 'admin' where phone = '+91XXXXXXXXXX';
```

### 7. Run Locally
```bash
npm run dev
```
Open http://localhost:5173

---

## 📦 Deploy to Vercel

```bash
npm run build
# Push to GitHub, then import in vercel.com
```

Set environment variables in Vercel dashboard:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_RAZORPAY_KEY_ID`
- `VITE_WHATSAPP_NUMBER`
- `VITE_APP_URL`

---

## 📁 Project Structure

```
src/
├── components/
│   ├── common/       # Header, Footer, WhatsApp button, PageLoader
│   ├── cart/         # CartDrawer
│   └── products/     # ProductCard
├── pages/
│   ├── HomePage.jsx
│   ├── ShopPage.jsx
│   ├── ProductPage.jsx
│   ├── CartPage.jsx
│   ├── CheckoutPage.jsx
│   ├── OrderSuccess.jsx
│   ├── LoginPage.jsx
│   ├── DashboardPage.jsx
│   ├── WishlistPage.jsx
│   ├── BulkOrderPage.jsx
│   ├── SearchPage.jsx
│   └── admin/
│       ├── AdminLayout.jsx
│       ├── AdminDashboard.jsx
│       ├── AdminProducts.jsx
│       ├── AdminOrders.jsx
│       ├── AdminCategories.jsx
│       ├── AdminCoupons.jsx
│       └── AdminBulkEnquiries.jsx
├── store/
│   ├── authStore.js      # Supabase Auth + user state
│   ├── cartStore.js      # Cart with persistence
│   └── wishlistStore.js  # Wishlist + recently viewed
├── lib/
│   ├── supabase.js       # Supabase client
│   └── razorpay.js       # Razorpay integration
└── index.css             # Tailwind + custom styles

supabase/
├── migrations/
│   └── 001_schema.sql    # Full DB schema
└── functions/
    ├── create-razorpay-order/
    └── verify-razorpay-payment/
```

---

## 🗄️ Database Tables

| Table | Description |
|-------|-------------|
| `profiles` | User profiles with role (user/admin) |
| `categories` | Product categories (10 types) |
| `products` | Product catalog with filters |
| `product_images` | Multiple images per product |
| `addresses` | User delivery addresses |
| `orders` | Order records with Razorpay IDs |
| `order_items` | Line items per order |
| `coupons` | Discount coupon codes |
| `wishlist` | User wishlisted products |
| `bulk_enquiries` | Wholesale enquiry forms |

---

## 🔐 Auth Flow
1. User enters 10-digit mobile number
2. Supabase sends SMS OTP via Twilio
3. User enters 6-digit OTP
4. Session persisted in localStorage
5. Role-based access: `user` or `admin`

> **Note**: Enable Phone Auth in Supabase Dashboard → Authentication → Providers → Phone

---

## 💳 Payment Flow
1. Cart → Checkout → Address → Schedule → Payment
2. Frontend calls Supabase Edge Function `create-razorpay-order`
3. Razorpay checkout modal opens
4. On payment success → `verify-razorpay-payment` Edge Function
5. HMAC signature verified server-side
6. Order status updated to `paid`

---

## 🎨 Customization

### Change Brand Colors
Edit `tailwind.config.js` → `theme.extend.colors.brand`

### Add Products
Use Admin Panel at `/admin/products` or insert via SQL.

### Change WhatsApp Number
Set `VITE_WHATSAPP_NUMBER=91XXXXXXXXXX` in `.env`

### Add SMS Provider
Supabase supports Twilio and Vonage. Configure in:
Supabase Dashboard → Authentication → SMS Providers

---

## 📱 Features Checklist

### Customer Features
- [x] OTP phone login
- [x] Homepage with hero, categories, best sellers, combos
- [x] Product listing with filters (price, sound, kids safe, green)
- [x] Product details with gallery, safety info, sound indicator
- [x] Add to cart, wishlist, recently viewed
- [x] Cart with coupon codes and delivery calculation
- [x] Multi-step checkout
- [x] Razorpay payment (UPI/Cards/Net Banking)
- [x] Order success with confetti
- [x] Order history & tracking dashboard
- [x] Invoice PDF download
- [x] Multiple addresses
- [x] Bulk order enquiry form
- [x] Live search
- [x] WhatsApp floating button
- [x] SEO meta tags

### Admin Features
- [x] Admin-only protected route
- [x] Dashboard with stats
- [x] Product CRUD with categories
- [x] Order management with status updates
- [x] Category management
- [x] Coupon creation with expiry
- [x] Bulk enquiry viewer

---

## 🆘 Support

WhatsApp: +91 98765 43210  
Email: support@sivacrackers.com
