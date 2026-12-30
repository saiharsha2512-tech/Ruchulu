# RUCHULU — The Taste of Andhra

> *From the Godavari to Rayalaseema, Every Dish Tells a Story.*

A full-stack luxury Andhra restaurant web application with a cleanly separated **Next.js frontend** and **Express + MongoDB Atlas backend**.

## Project Structure

```text
Ruchulu/
├── frontend/                  # Next.js 15 + React 19 + TypeScript + Tailwind CSS v4
│   ├── public/images/         # Optimized Andhra food photography
│   └── src/
│       ├── app/               # 8 customer pages + /admin console
│       │   ├── page.tsx       # Home (cinematic hero, regions, signatures, parallax story)
│       │   ├── menu/          # Complete Andhra Menu (42 dishes, search & filters)
│       │   ├── regions/       # Regional Andhra Kitchens guide
│       │   ├── story/         # Our Story
│       │   ├── gallery/       # Food Gallery with category filter & lightbox
│       │   ├── order/         # Online Ordering & Checkout
│       │   ├── reservations/  # Table Reservations
│       │   ├── contact/       # Contact & Location
│       │   └── admin/         # Restaurant Admin (manage dishes, prices, availability & orders)
│       ├── components/        # Reusable UI, navigation, cart drawer & motion primitives
│       ├── context/           # Persistent CartContext (localStorage)
│       └── lib/               # API client, TypeScript types & editable sample catalogue
│
└── backend/                   # Node.js + Express + Mongoose REST API
    └── src/
        ├── config/db.js       # MongoDB Atlas connector with transparent sample-data fallback
        ├── data/              # Seed catalogue (42 dishes) & temporary memory store
        ├── models/            # Mongoose schemas (Dish, Order, Reservation, ContactMessage)
        ├── routes/            # /api/dishes, /api/orders, /api/reservations, /api/contact, /api/regions
        ├── scripts/seed.js    # One-command Atlas seeder
        └── server.js          # Express entry point (default port 5001)
```

## Getting Started

### 1. Start the Backend API (port 5001)

```bash
cd backend
cp .env.example .env
# Optional: paste your MongoDB Atlas connection string into MONGODB_URI in .env
npm install
npm run dev
```

When `MONGODB_URI` is left blank, the backend runs transparently in **sample-data mode** using an in-memory store so you can test every feature immediately without pretending real database writes or live payments occurred.

When `MONGODB_URI` is configured, seed the 42 dishes into Atlas:

```bash
cd backend
npm run seed
```

### 2. Start the Frontend (port 3000)

```bash
cd frontend
cp .env.local.example .env.local
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Technology Stack

- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS v4, Motion for React, Lenis smooth scrolling, GSAP ScrollTrigger, Lucide React
- **Backend:** Node.js, Express.js, MongoDB Atlas, Mongoose, CORS, dotenv

## Notes & Transparency

- **Sample Prices:** All menu prices are clearly marked **Sample price** (INR) and can be edited via the `/admin` console or directly in `backend/src/data/seedDishes.js` / MongoDB Atlas.
- **Razorpay Ready:** No payment keys are hardcoded. Configure `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in `backend/.env` when ready to enable live online checkout.
- **Reduced Motion:** All animations respect `prefers-reduced-motion` system preferences.
