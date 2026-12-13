# Nanban Restaurant — MERN Stack Food QR Ordering System

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** Food QR Ordering and Restaurant Management System built for **Nanban Restaurant**. Customers scan a table QR code to browse the menu, manage their cart, place or append to active table orders, and track order status in real time, while restaurant admins manage menu items, categories, live orders, printable invoices, analytics reports, and table QR codes from a JWT-protected dashboard.

- **GitHub Repository:** https://github.com/mohamedirfanA/nanban-restaurant-ordering-system

---

## 1. Project Overview

The **Nanban Restaurant Food QR Ordering System** digitizes dine-in table ordering by replacing paper menus and manual order taking with a QR-driven web application:

1. **Admin QR Generation:** The restaurant admin generates, downloads (PNG), or prints QR codes for each table from the Admin Dashboard.
2. **QR Scan & Table Identification:** Scanning a table QR opens `/table/:tableId`, validates the table ID, saves the selected table to `localStorage`, and routes the customer directly to `/menu`.
3. **Cart, Checkout & Continuous Table Ordering:** Customers add dishes to their cart and place an order at checkout with their table locked. Subsequent orders from the same table can automatically merge into the active table order.
4. **Real-Time Kitchen/Admin Updates:** New orders and status updates (`pending`, `preparing`, `completed`, `cancelled`) broadcast in real time via **Socket.IO** between the backend, admin dashboard, and customer tracking view.

---

## 2. Key Features

### Customer Experience
- **QR Code Table Identification** for 4 restaurant tables (`Table AC 01`, `Table AC 02`, `Table 01`, `Table 02`) via `frontend/src/utils/tables.js` and `frontend/src/pages/TableOrder.jsx`.
- **Dynamic Home & Explore Menu (`/`)**: Displays the configurable hero banner, active categories, and restaurant footer.
- **Category-Filtered Menu (`/menu`)**: Left-hand category sidebar, availability-aware sorting (`frontend/src/utils/availability.js`), and dish cards (`MenuItemCard.jsx`).
- **Shopping Cart (`/cart`) & Checkout (`/checkout`)**: Quantity controls, add-on suggestions, locked QR table indicator, customer contact details, special instructions, and continuous table order merging (`PUT /api/orders/:id/merge` / active table check in `POST /api/orders`).
- **Order Tracking (`/history`)**: Customers can track active and past orders by order number or mobile number.
- **AI Assistant Widget (`AgentWidget.jsx`)**: Conversational ordering assistant backed by `backend/routes/agent.js` and `@ai-sdk/google`.

### Admin Dashboard (`/admin/login` → `/admin`)
- **JWT-Protected Authentication**: Admin login backed by `bcryptjs` password hashing and `jsonwebtoken`.
- **Overview Analytics**: Daily/monthly revenue charts (`recharts`), order statistics, and real-time Socket.IO updates.
- **Live Orders**: Real-time incoming order feed with audio notification (`public/sounds/notification.mp3`).
- **Orders & Printable Invoices**: Order status management, newly merged item acknowledgement, and print-ready customer invoices (`/admin/orders/:orderId/print`).
- **Menu & Category Management**: Create, edit, delete, reorder, toggle availability/active status, and upload images.
- **Table QR Code Generator (`TableQRs.jsx`)**: Generates QR codes using `qrcode.react` with one-click PNG download and print-all layout.
- **Hero, Footer & Customer Management**: Manage homepage hero banner, footer contact/social links, and view customer records.
- **Scheduled Cleanup**: `node-cron` job (`backend/jobs/orderHistoryCleanup.js`) for order history maintenance.

### Performance & Networking
- **In-Memory Caching & Optimized Image Delivery**: `menuController.js` and `categoryController.js` use `.lean()` queries, in-memory response caching with immediate invalidation on admin writes, and dedicated binary image endpoints (`/api/menu/:id/image`, `/api/categories/:id/image`) with `Cache-Control` headers.
- **Localhost & Local Wi-Fi (LAN) Support**: `frontend/src/utils/apiUrl.js` resolves `localhost` to `window.location.hostname` at runtime so mobile devices on the same Wi-Fi network can load APIs and images seamlessly.

---

## 3. System Architecture

```text
+-----------------------------------+        HTTP / REST + WebSocket         +-----------------------------------+
|         Frontend (React)          | <------------------------------------> |         Backend (Node.js)         |
|  Vite + Tailwind CSS + Recharts   |    Axios (api.js) & Socket.IO Client   |    Express.js + Socket.IO         |
|  - Customer Pages (/menu, /cart)  |                                        |  - JWT Auth & Route Controllers   |
|  - QR Table Flow (/table/:id)     |                                        |  - In-Memory Menu/Category Cache  |
|  - Admin Dashboard (/admin)       |                                        |  - Cached Binary Image Endpoints  |
+-----------------------------------+                                        +-----------------------------------+
                                                                                               |
                                                                                               | Mongoose ODM
                                                                                               v
                                                                             +-----------------------------------+
                                                                             |         MongoDB Database          |
                                                                             |  FoodItems, Categories, Orders,   |
                                                                             |  Admins, Customers, Hero, Footer  |
                                                                             +-----------------------------------+
```

---

## 4. Technologies Used

### Frontend (`frontend/package.json`)
- **React** (`^18.3.1`) & **Vite** (`^5.4.8`)
- **React Router DOM** (`^6.30.2`)
- **Tailwind CSS** (`^3.4.14`), `@tailwindcss/forms`, `@tailwindcss/typography`, `@tailwindcss/aspect-ratio`
- **Axios** (`^1.13.2`)
- **Socket.IO Client** (`^4.8.3`)
- **Framer Motion** (`^12.23.24`) & **Lucide React** (`^0.554.0`)
- **Recharts** (`^3.8.1`)
- **qrcode.react** (`^4.2.0`)
- **@ai-sdk/react** (`^3.0.184`) & **ai** (`^6.0.182`)

### Backend (`backend/package.json`)
- **Node.js** & **Express** (`^4.21.2`)
- **MongoDB** & **Mongoose** (`^7.8.7`)
- **Socket.IO** (`^4.8.3`)
- **jsonwebtoken** (`^9.0.2`) & **bcryptjs** (`^2.4.3`)
- **Multer** (`^1.4.5-lts.1`)
- **node-cron** (`^4.2.1`)
- **dotenv** (`^16.6.1`), **cors** (`^2.8.5`), **zod** (`^4.4.3`)
- **ai** (`^6.0.182`) & **@ai-sdk/google** (`^3.0.73`)
- **nodemon** (`^2.0.22`, devDependency)

---

## 5. Project Folder Structure

```text
food-ordering-app/
├── .gitignore
├── README.md
├── docs/
│   └── screenshots/
│       ├── admin-dashboard.png
│       ├── cart.png
│       ├── checkout.png
│       ├── customer-menu.png
│       └── table-qrs.png
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── seed.js
│   ├── server.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── categoryController.js
│   │   ├── customerController.js
│   │   ├── heroController.js
│   │   ├── menuController.js
│   │   ├── orderController.js
│   │   ├── orderHistoryController.js
│   │   ├── otpController.js
│   │   └── reportController.js
│   ├── jobs/
│   │   └── orderHistoryCleanup.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── upload.js
│   ├── models/
│   │   ├── Admin.js
│   │   ├── Cart.js
│   │   ├── Category.js
│   │   ├── Customer.js
│   │   ├── FoodItem.js
│   │   ├── Footer.js
│   │   ├── Hero.js
│   │   ├── Order.js
│   │   ├── Otp.js
│   │   └── Settings.js
│   ├── routes/
│   │   ├── agent.js
│   │   ├── auth.js
│   │   ├── categories.js
│   │   ├── customerAuth.js
│   │   ├── customers.js
│   │   ├── footer.js
│   │   ├── hero.js
│   │   ├── menu.js
│   │   ├── offers.js
│   │   ├── orders.js
│   │   ├── otp.js
│   │   ├── reports.js
│   │   └── settings.js
│   └── uploads/
└── frontend/
    ├── .env.example
    ├── .gitignore
    ├── index.html
    ├── package.json
    ├── postcss.config.js
    ├── tailwind.config.js
    ├── vite.config.js
    ├── public/
    │   ├── favicon.png
    │   ├── logo.svg
    │   └── sounds/
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── assets/
        ├── components/
        │   ├── AgentWidget.jsx
        │   ├── BottomNav.jsx
        │   ├── Footer.jsx
        │   ├── MenuItemCard.jsx
        │   ├── NavBar.jsx
        │   ├── OtpModal.jsx
        │   ├── admin/
        │   │   └── Sidebar.jsx
        │   └── auth/
        │       ├── MobileLogin.jsx
        │       ├── PhoneVerification.jsx
        │       └── ProtectedRoute.jsx
        ├── context/
        │   ├── AuthContext.jsx
        │   ├── CartContext.jsx
        │   ├── ConfirmContext.jsx
        │   └── ToastContext.jsx
        ├── lib/
        │   └── api.js
        ├── pages/
        │   ├── AdminLogin.jsx
        │   ├── Cart.jsx
        │   ├── Checkout.jsx
        │   ├── Home.jsx
        │   ├── Menu.jsx
        │   ├── TableOrder.jsx
        │   ├── Track.jsx
        │   └── admin/
        │       ├── AdminFooter.jsx
        │       ├── Categories.jsx
        │       ├── Customers.jsx
        │       ├── Dashboard.jsx
        │       ├── Hero.jsx
        │       ├── Items.jsx
        │       ├── LiveOrders.jsx
        │       ├── OrderPrint.jsx
        │       ├── Orders.jsx
        │       ├── Overview.jsx
        │       ├── Reports.jsx
        │       └── TableQRs.jsx
        └── utils/
            ├── apiUrl.js
            ├── availability.js
            ├── axiosConfig.js
            ├── iconHelper.js
            ├── imageHelper.js
            └── tables.js
```

---

## 6. Installation and Setup Instructions

### Prerequisites
- **Node.js** (v18+ recommended)
- **npm**
- **MongoDB** (MongoDB Atlas or local MongoDB instance)
- **Git**

### Setup Steps (Windows PowerShell)

1. **Clone the repository:**
   ```powershell
   git clone https://github.com/mohamedirfanA/nanban-restaurant-ordering-system.git
   cd nanban-restaurant-ordering-system
   ```

2. **Install backend dependencies:**
   ```powershell
   cd backend
   npm install
   cd ..
   ```

3. **Install frontend dependencies:**
   ```powershell
   cd frontend
   npm install
   cd ..
   ```

---

## 7. Environment Variable Setup

Create `.env` files in `backend/` and `frontend/` using the provided `.env.example` templates. Do not commit `.env` files to version control.

### Backend (`backend/.env`)
```powershell
Copy-Item backend\.env.example backend\.env
```

Variables in `backend/.env.example`:
- `PORT` — Backend server port (default: `5000`)
- `NODE_ENV` — `development` or `production`
- `MONGODB_URI` — MongoDB connection string
- `JWT_SECRET` — Secret key used to sign admin JWT tokens
- `ADMIN_USERNAME` — Default admin username verified/created on startup in `backend/server.js`
- `ADMIN_PASSWORD` — Default admin password (hashed with `bcryptjs`)
- `GOOGLE_GENERATIVE_AI_API_KEY` — API key for the AI assistant route (`backend/routes/agent.js`)

### Frontend (`frontend/.env`)
```powershell
Copy-Item frontend\.env.example frontend\.env
```

Variables in `frontend/.env.example`:
- `VITE_API_URL` — Backend origin URL (default: `http://localhost:5000`)
- `VITE_API_BASE` — Backend API base URL (default: `http://localhost:5000/api`)

---

## 8. How to Run Frontend and Backend Locally

Open two terminals from the project root:

### Terminal 1 — Backend (`http://localhost:5000`)
```powershell
cd backend
npm run dev
```
*(Or `npm start` to run `node server.js` without `nodemon`.)*

### Terminal 2 — Frontend (`http://localhost:5173`)
```powershell
cd frontend
npm run dev
```
To test QR scanning from mobile devices on the same Wi-Fi network:
```powershell
cd frontend
npm run dev -- --host 0.0.0.0 --port 5174
```
- **PC Access:** `http://localhost:5173` (or `http://localhost:5174`)
- **Mobile / LAN Access:** `http://<YOUR-PC-LAN-IP>:5174`

### Optional: Seeding Sample Menu Data
```powershell
cd backend
node seed.js
```
> **Note:** `backend/seed.js` inserts sample dishes via `FoodItem.insertMany(menuData)` without clearing existing documents.

---

## 9. Screenshots

### Customer Home & Explore Menu
![Customer Home and Explore Menu](docs/screenshots/customer-menu.png)

### Shopping Cart & Add-on Suggestions
![Shopping Cart](docs/screenshots/cart.png)

### Checkout Page
![Checkout Page](docs/screenshots/checkout.png)

### Admin Dashboard Overview & Analytics
![Admin Dashboard Overview](docs/screenshots/admin-dashboard.png)

### Admin Table QR Codes Generator
![Admin Table QR Codes Generator](docs/screenshots/table-qrs.png)

---

## 10. Testing Details

The following checks were executed against the recovered local codebase:

- **Backend Syntax Verification:** `node -c` passed on modified backend controllers and routes (`menuController.js`, `categoryController.js`, `routes/menu.js`, `routes/categories.js`).
- **Frontend Production Build:** `npm run build` (`vite build`) in `frontend/` completed cleanly with `2902` modules transformed.
- **Database & API Verification:**
  - Verified MongoDB connection on backend startup (`Connected to MongoDB`).
  - Verified `GET /api/menu` (`47` items), `GET /api/categories` (`7` categories), `GET /api/hero/public` (`200 OK`), and `GET /api/footer` (`200 OK`) over both `localhost` and local LAN IP (`192.168.0.127:5000`).
  - Verified CORS headers (`Access-Control-Allow-Origin` and `Access-Control-Allow-Credentials: true`) for local development origins.
  - Verified cached binary image endpoints: `31 / 31` menu item images and `7 / 7` category images returned `200 OK` with `image/*` content types.
- **Performance Benchmark (Local):**
  - `GET /api/menu` payload reduced from `9,458.25 KB` (`19,507–32,073 ms`) to `15.8 KB` (`17.0–17.6 ms` warm cache).
  - `GET /api/categories` payload reduced from `1,535.35 KB` (`1,263–1,802 ms`) to `1.91 KB` (`8.5–9.8 ms` warm cache).

---

## 11. AI Development Experience / Code0 Usage

> *Note: Fill in the placeholders below with your actual development workflow and experiences.*

- **AI Tools Used:** `[Placeholder: e.g., Code0 / Antigravity AI coding assistant — specify the exact tools you used]`
- **Activities Assisted by AI:**
  - `[Placeholder: e.g., Debugging CORS and local LAN networking configuration]`
  - `[Placeholder: e.g., Investigating API payload bottlenecks and implementing in-memory caching + image endpoints]`
  - `[Placeholder: e.g., Recovering and verifying Table QR ordering components and documentation]`
- **Manual Engineering & Verification:**
  - `[Placeholder: e.g., Designing the restaurant workflow, configuring MongoDB Atlas, testing QR scanning on mobile devices over Wi-Fi, and verifying admin/customer flows]`
- **Key Takeaways:**
  - `[Placeholder: Summarize what worked well, what required manual review/testing, and how you validated AI-generated changes]`

---

## 12. Author

- **Developer:** Mohamed Irfan
- **Repository:** https://github.com/mohamedirfanA/nanban-restaurant-ordering-system
