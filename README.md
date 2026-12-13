# Nanban Restaurant QR Ordering System

A full-stack **MERN (MongoDB, Express.js, React.js, Node.js)** QR-based restaurant ordering and management system built for **Nanban Restaurant**. Customers scan a table QR code to browse the menu, manage their cart, place or append to table orders, and track order status in real time, while restaurant admins manage menus, categories, live orders, invoices, reports, and table QR codes from a dedicated dashboard.

- **Live Website:** https://nanban-restaurant.vercel.app/
- **GitHub Repository:** https://github.com/mohamedirfan2004/food-ordering-application

---

## 1. Project Overview

The **Nanban Restaurant QR Ordering System** streamlines dine-in ordering by replacing paper menus and manual order taking with a QR-driven web application. Each restaurant table has a dedicated QR code that identifies the table automatically, opens the digital menu, locks the table at checkout, and sends orders in real time to the admin dashboard via Socket.IO.

---

## 2. Key Features

- **QR Code Table Identification** for 4 official tables (`Table AC 01`, `Table AC 02`, `Table 01`, `Table 02`)
- **Real-Time Order Updates** powered by Socket.IO between customers and the admin dashboard
- **Continuous Table Ordering** (`PUT /api/orders/:id/merge` and active table order detection in `POST /api/orders`)
- **JWT-Protected Admin Dashboard** with `bcryptjs` password hashing
- **Admin Table QR Generator** (`qrcode.react`) with PNG download and print-ready table cards
- **Printable Customer Invoices** (`/admin/orders/:orderId/print`)
- **Daily, Monthly, and Top-Selling Reports** with interactive charts (`recharts`)
- **Scheduled Order History Cleanup** using `node-cron` (`backend/jobs/orderHistoryCleanup.js`)
- **Local LAN & Production Support** via dynamic API origin resolution (`frontend/src/utils/apiUrl.js`) and CORS configuration

---

## 3. Table QR Code Ordering Workflow

The four official restaurant tables are defined centrally in `frontend/src/utils/tables.js`:

| Table Name | QR Route Slug | QR Destination Path |
|---|---|---|
| **Table AC 01** | `table-ac-01` | `/table/table-ac-01` |
| **Table AC 02** | `table-ac-02` | `/table/table-ac-02` |
| **Table 01** | `table-01` | `/table/table-01` |
| **Table 02** | `table-02` | `/table/table-02` |

### End-to-End Flow
1. **Admin Generates QRs:** In the Admin Dashboard under **Table QRs**, the admin downloads PNG QR codes or prints table cards. Each QR encodes `${window.location.origin}/table/<slug>`, working automatically on `localhost`, local LAN IP addresses, and production.
2. **Customer Scans QR:** Opening `/table/:tableId` validates the table via `findTableByParam()`, saves the exact table name (e.g., `Table AC 01`) to `localStorage` (`currentTableId`), and redirects directly to `/menu`.
3. **Table Displayed & Locked:** The scanned table name appears in the navigation bar, menu header, and cart. On `/checkout`, the table selector is pre-filled and disabled (`lockedTable`) so customers cannot alter it.
4. **Order Saved & Tracked:** Submitting checkout sends the exact table name in `POST /api/orders`, saves it to MongoDB, and broadcasts updates to the admin dashboard via Socket.IO.

---

## 4. Customer Features

- **Home (`/`)**: Hero banner, category quick links, and restaurant footer.
- **Menu (`/menu`)**: Category sidebar filtering, availability-aware sorting, and dish cards.
- **Cart (`/cart`)**: Add/remove items, update quantities, and review totals with the scanned table badge.
- **Checkout (`/checkout`)**: Collects customer name and mobile number, displays the locked QR table name, accepts special instructions, and supports adding items to an existing active table order.
- **Order Tracking (`/history`)**: Track active and past orders by order number or mobile number.

---

## 5. Admin Dashboard Features

Protected by JWT authentication (`/admin/login` → `/admin`):

- **Overview**: Performance metrics, revenue/order charts, and recent orders.
- **Items**: Create, update, delete, and manage availability/schedules for menu items.
- **Categories**: Create, update, delete, reorder, and toggle active status of categories.
- **Live Orders**: Real-time incoming order feed via Socket.IO.
- **Orders**: View all orders, update order status (`pending`, `preparing`, `completed`, `cancelled`), acknowledge new merged items, and open printable invoices (`/admin/orders/:orderId/print`).
- **Reports**: View daily sales, monthly revenue, and top-selling items.
- **Hero & Footer**: Manage homepage hero banner and footer content.
- **Customers**: View customer records and order summaries.
- **Table QRs**: Generate, download (PNG), and print QR codes for `Table AC 01`, `Table AC 02`, `Table 01`, and `Table 02`.

---

## 6. Technology Stack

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
- **dotenv** (`^16.6.1`), **cors** (`^2.8.5`), **zod** (`^4.4.3`), **ai** (`^6.0.182`), **@ai-sdk/google** (`^3.0.73`)

---

## 7. Project Folder Structure

```text
food-ordering-app/
├── .gitignore
├── README.md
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
│   │   └── Otp.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── categories.js
│   │   ├── customers.js
│   │   ├── footer.js
│   │   ├── hero.js
│   │   ├── menu.js
│   │   ├── offers.js
│   │   ├── orders.js
│   │   └── reports.js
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

## 8. Prerequisites

- **Node.js** (v18 or higher recommended)
- **npm** (included with Node.js)
- **MongoDB** (MongoDB Atlas or local MongoDB server)
- **Git**

---

## 9. Installation and Setup Instructions (Windows PowerShell)

1. **Clone the repository:**
   ```powershell
   git clone https://github.com/mohamedirfan2004/food-ordering-application.git
   cd food-ordering-application
   ```

2. **Install Backend dependencies:**
   ```powershell
   cd backend
   npm install
   cd ..
   ```

3. **Install Frontend dependencies:**
   ```powershell
   cd frontend
   npm install
   cd ..
   ```

---

## 10. Environment Variables Setup

Create `.env` files in `backend/` and `frontend/` from the `.env.example` templates. Never commit `.env` files to Git.

### Backend (`backend/.env`)
```powershell
Copy-Item backend\.env.example backend\.env
```

Variables defined in `backend/.env.example`:
- `PORT` — Backend server port (default: `5000`)
- `NODE_ENV` — `development` or `production`
- `MONGODB_URI` — MongoDB connection string (URL-encode special characters in passwords, e.g. `@` as `%40`)
- `JWT_SECRET` — Secret key for signing JWT tokens
- `ADMIN_USERNAME` — Admin username (used by `server.js` on startup to create/update the admin account)
- `ADMIN_PASSWORD` — Admin password (hashed via `bcryptjs` before saving)
- `GOOGLE_GENERATIVE_AI_API_KEY` — Google Generative AI API key

### Frontend (`frontend/.env`)
```powershell
Copy-Item frontend\.env.example frontend\.env
```

Variables defined in `frontend/.env.example`:
- `VITE_API_URL` — Backend URL for static assets (e.g., `http://localhost:5000`)
- `VITE_API_BASE` — Backend API base URL (e.g., `http://localhost:5000/api`)

---

## 11. How to Run Frontend and Backend

Open two **Windows PowerShell** terminals from the project root:

### Terminal 1 — Backend
```powershell
cd backend
npm run dev
```
Runs `nodemon server.js` on `http://localhost:5000` (use `npm start` for `node server.js`).

### Terminal 2 — Frontend
```powershell
cd frontend
npm run dev -- --host
```
- **PC Access:** `http://localhost:5173`
- **Mobile / LAN Access:** `http://<YOUR-PC-LAN-IP>:5173`

### Seeding Sample Menu Data
```powershell
cd backend
node seed.js
```
> **Note:** `backend/seed.js` calls `FoodItem.insertMany(menuData)` to **insert** sample dishes into the `fooditems` collection. It does **not** clear or update existing records, so running it more than once will insert duplicate menu items.

---

## 12. API Overview

All active API routes mounted in `backend/server.js`:

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| `POST` | `/api/auth/login` | Public | Authenticate admin and return JWT |
| `GET` | `/api/auth/profile` | Admin JWT | Get logged-in admin profile |
| `PUT` | `/api/auth/print-settings` | Admin JWT | Update receipt/invoice print settings |
| `GET` | `/api/menu` | Public | List active/public menu items |
| `GET` | `/api/menu/all` | Admin JWT | List all menu items (including unavailable) |
| `POST` | `/api/menu` | Admin JWT | Create a new menu item |
| `PUT` | `/api/menu/:id` | Admin JWT | Update an existing menu item |
| `DELETE` | `/api/menu/:id` | Admin JWT | Delete a menu item |
| `GET` | `/api/categories` | Public | List active categories |
| `GET` | `/api/categories/all` | Admin JWT | List all categories |
| `POST` | `/api/categories` | Admin JWT | Create a category |
| `PATCH` | `/api/categories/:id/status` | Admin JWT | Toggle category active status |
| `PUT` | `/api/categories/:id` | Admin JWT | Update a category |
| `DELETE` | `/api/categories/:id` | Admin JWT | Delete a category |
| `POST` | `/api/orders` | Public | Create a new order (or append to active table order) |
| `GET` | `/api/orders/track` | Public | Track orders by order number or phone |
| `PUT` | `/api/orders/:id/merge` | Public | Merge additional items into an existing order |
| `GET` | `/api/orders` | Admin JWT | List all orders |
| `GET` | `/api/orders/:id` | Admin JWT | Get single order details |
| `PUT` | `/api/orders/:id/status` | Admin JWT | Update order status |
| `PUT` | `/api/orders/:id/acknowledge` | Admin JWT | Acknowledge newly merged order items |
| `PUT` | `/api/orders/:id/history` | Admin JWT | Update order history status |
| `GET` | `/api/reports/daily` | Admin JWT | Daily sales and order count summary |
| `GET` | `/api/reports/monthly` | Admin JWT | Monthly revenue report |
| `GET` | `/api/reports/top-items` | Admin JWT | Top-selling menu items |
| `GET` | `/api/customers` | Admin JWT | List customers for admin dashboard |
| `GET` | `/api/hero/public` | Public | Get public hero banner data |
| `GET` | `/api/hero` | Admin JWT | Get hero settings for admin editor |
| `PUT` | `/api/hero` | Admin JWT | Update hero banner content |
| `GET` | `/api/footer` | Public | Get footer content |
| `PUT` | `/api/footer` | Admin JWT | Update footer content |
| `GET` | `/api/offers` | Public | List offers |
| `POST` | `/api/offers` | Public | Create an offer |
| `PUT` | `/api/offers/:id` | Public | Update an offer |
| `DELETE` | `/api/offers/:id` | Public | Delete an offer |
| `GET` | `/uploads/<filename>` | Public | Serve uploaded category and food images |

---

## 13. MongoDB Database Information

Mongoose models located in `backend/models/`:
- **`Order`**: Stores `customerName`, `phone`, `table` (e.g., `Table AC 01`, `Table AC 02`, `Table 01`, `Table 02`), `items`, `totalAmount`, `status` (`pending`, `preparing`, `completed`, `cancelled`), and `orderNumber`.
- **`FoodItem`**: Stores dish `name`, `description`, `price`, `category`, `image`, `isAvailable`, and optional schedule fields.
- **`Category`**: Stores `name`, `key`, `order`, `active`, `description`, and `image`.
- **`Admin`**: Stores `username` and `bcryptjs`-hashed `password`.
- **`Customer`**, **`Cart`**, **`Hero`**, **`Footer`**, **`Otp`**: Supporting models.

---

## 14. Deployment Information

- **Frontend:** Deployed on **Vercel** — https://nanban-restaurant.vercel.app/
- **Backend:** Deployed on **Render** — `https://nanban-backend.onrender.com`
- **CORS & LAN Resolution:**
  - `backend/server.js` allows `http://localhost:5173`, `http://127.0.0.1:5173`, private LAN IPv4 addresses on port `5173`, and `https://nanban-restaurant.vercel.app`.
  - `frontend/src/utils/apiUrl.js` swaps `localhost` / `127.0.0.1` for `window.location.hostname` during local LAN testing and falls back to the Render URL in production.

---

## 15. Screenshots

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

## 16. Future Enhancements

- Online payment gateway integration (UPI / Razorpay / Stripe)
- Multi-language menu support
- Automated unit and end-to-end test suite (Jest / Playwright)
- Waiter call / table service request button

---

## 17. Author Information

- **Developer:** Mohamed Irfan
- **GitHub:** https://github.com/mohamedirfan2004
- **Repository:** https://github.com/mohamedirfan2004/food-ordering-application
- **Live Demo:** https://nanban-restaurant.vercel.app/
#   n a n b a n - r e s t a u r a n t - o r d e r i n g - s y s t e m  
 #   n a n b a n - r e s t a u r a n t - o r d e r i n g - s y s t e m  
 