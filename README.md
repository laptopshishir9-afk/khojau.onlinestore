# Khojau (खोजौँ) — Complete E-Commerce Website

> **“Khojau — खोजौँ, रोजौँ, बचाऔँ!”** (Find it. Choose it. Save more.)

A full-stack, responsive Nepali e-commerce storefront and store management suite built for gadgets, mobile accessories, audio hardware, and tech lifestyle essentials. Designed in strict alignment with the reference banner campaign and mobile UI collage.

---

## 🌟 Key Highlights & Features

1. **Brand Identity & Reference Harmony**:
   - Palette built directly from the uploaded festive campaign banner: rich deep orange (`#ea580c`), festive ruby crimson (`#991b1b`), bright gold accents (`#fbbf24`), and clean slate structure (`#1e293b`).
   - Smiling orange shopping bag mascot with rosy cheeks and cheerful smile.
   - Devanagari typography with `Noto Sans Devanagari` and `Plus Jakarta Sans`.

2. **Full-Screen Welcome Animation**:
   - Fullscreen animated splash featuring the shopping bag mascot, Devanagari branding "खोजौँ", brand slogan, and golden Kathmandu pagoda temple silhouettes.
   - Smooth 2.8s entrance transition with skip button and admin toggle setting.

3. **Homepage & Navigation**:
   - Responsive header with instant search autocomplete.
   - Tihar Festive Hero Banner with glowing diyas, discount tags, and "Shop Now" CTAs.
   - 8-category quick icon grid matching the reference collage (Mobiles, Laptop, Audio, Accessories, Fashion, Power & Cables, Home, Beauty, Sports).
   - Live **Flash Sale** section with ticking countdown (`02 : 14 : 36`).
   - Catalog tabs: All Products, Featured, Best Sellers, New Arrivals.

4. **Product Experience (PDP)**:
   - Image gallery with `1/5` indicator and thumbnail swatches.
   - Color picker swatches (Black, White, Blue, etc.).
   - Unit price in NPR with crossed-out original price and discount percentage.
   - Real-time stock status indicator.
   - Quantity stepper and instant "Add to Cart" and "Buy Now".

5. **Cart & Guest Checkout**:
   - Itemized cart with quantity adjustment and instant line total.
   - Real coupon validation (`KHOJAU10`, `TIHAR50`, `WELCOME100`) via backend API.
   - Free delivery goal progress bar (Free above NPR 3,000 across Nepal).
   - 3-step checkout: Address -> Payment -> Complete.
   - Guest checkout without mandatory login (supports all 7 provinces of Nepal).

6. **Nepal Dynamic QR & Payment Integration**:
   - **eSewa**: Dynamic QR generation with exact payable NPR amount and order number.
   - **Khalti**: Khalti wallet QR generation.
   - **Bank Transfer / Fonepay**: QR for NIC Asia / Nabil Bank mobile banking.
   - **Cash on Delivery (COD)**: Doorstep cash settlement.
   - 15:00 payment countdown timer.
   - Official "I Have Paid" backend payment verification API.

7. **Order Confirmation & Tracking**:
   - Celebratory Namaste hands illustration with golden sunburst rays and confetti!
   - Real-time order tracking modal by Order Number (`#KH...`) or phone number with step-by-step progress timeline.

8. **Khojau Sathi (खोजौँ साथी) AI Assistant**:
   - Floating shopping companion powered by Gemini `gemini-3.8-flash`.
   - Speaks English, Nepali (नेपाली), and Romanized Nepali ("Yo headphone ko price kati ho?").
   - Accesses live store inventory, delivery policies, and payment instructions.
   - Answers live weather queries for Nepal cities (Kathmandu, Pokhara, Butwal, etc.) via Open-Meteo.

9. **Comprehensive Admin Dashboard**:
   - **Admin Password**: `Shishir@khojau`
   - Dark slate sidebar matching Screen 10 of collage.
   - **Product Manager**: Add, edit, duplicate, set stock, regular/sale price, and SKU (Screen 11).
   - **Product Image Library**: Categorized library of small tech gadget images.
   - **Flash Sale Manager**: Interactive modal with exact question *“Which products do you want to include in this Flash Sale?”*, multi-product inventory selector, countdown timer, and Match-to-Banner selector.
   - **Homepage & Banner Manager**: Preview campaign posters on mobile, tablet, and desktop (Screen 12).
   - **Orders Management**: Live order verification and shipping status updates.
   - **Payment & QR Setup**: Configure eSewa merchant ID, Khalti, Bank account, and COD.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- npm or yarn

### Installation & Run
```bash
# 1. Install dependencies
npm install

# 2. Start the development server (runs fullstack Express + Vite on port 3000)
npm run dev

# 3. Build for production
npm run build
```

---

## 🔐 Admin Access Details
- **Admin Portal**: Click the shield icon in the top navbar or footer, or select "Admin" in the mobile bottom bar.
- **Admin Password**: `Shishir@khojau`

---

## ⚙️ Environment Variables (`.env`)
```bash
# GEMINI_API_KEY: Optional. If present, powers Khojau Sathi with real-time Gemini 3.8 Flash model.
# In AI Studio, this is injected automatically from user secrets.
GEMINI_API_KEY="your-gemini-api-key"

# APP_URL: Current app URL
APP_URL="http://localhost:3000"
```

---

## 🛠️ Project Structure
```
├── data/
│   └── db.json               # Persistent JSON database (products, orders, banners, settings)
├── public/
│   └── assets/aistudio/      # Uploaded campaign banner artwork
├── server/
│   ├── ai.ts                 # Khojau Sathi Gemini AI assistant & fallback logic
│   ├── db.ts                 # Database class & seed data
│   └── weather.ts            # Nepal cities weather API
├── src/
│   ├── components/
│   │   ├── admin/            # AdminDashboard, AdminLoginModal
│   │   ├── ai/               # KhojauSathi floating AI widget
│   │   ├── cart/             # CartDrawer
│   │   ├── checkout/         # CheckoutModal
│   │   ├── common/           # MascotLogo, Navbar, MobileBottomNav, Footer
│   │   ├── home/             # HeroBanner, CategoryGrid, FlashSaleSection
│   │   ├── order/            # ThankYouModal, OrderTrackingModal
│   │   ├── payment/          # PaymentModal (dynamic QR code generation)
│   │   ├── products/         # ProductCard, ProductDetailModal
│   │   └── welcome/          # WelcomeScreen (animated splash)
│   ├── types/
│   │   └── index.ts          # TypeScript domain models
│   ├── App.tsx               # Main application container
│   ├── index.css             # Tailwind CSS & custom styling
│   └── main.tsx              # React DOM entry
├── index.html                # App title, metadata, Google Fonts
├── server.ts                 # Express fullstack server with Vite dev middleware
└── package.json
```
