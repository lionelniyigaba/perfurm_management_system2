# Smart Perfume Inventory & Sales Management System

A modern, responsive, and secure web application designed for **Aroma Essence Ltd** to automate sales tracking, inventory counts, employee attendance, customer loyalty tiers, and reporting.

---

## Technical Stack

- **Frontend**: React.js (built with Vite) + Custom Glassmorphism Vanilla CSS Design
- **Backend**: Node.js + Express.js API Server
- **Database**: MongoDB (via Mongoose) with a transparent local JSON-file storage fallback (`backend/data/`) if MongoDB is unconfigured or unreachable.

---

## User Roles & Test Credentials

The system is pre-seeded with accounts for all operational roles. Each role has specific permissions configured. You can use the **Quick Demo Logins** on the sign-in screen to auto-fill these credentials.

| Role | Email | Password | Allowed Modules |
| :--- | :--- | :--- | :--- |
| **System Admin** | `admin@aroma.com` | `admin123` | All modules (Full control over products, employees, sales) |
| **Sales Manager** | `manager@aroma.com` | `manager123` | Dashboard, Products (Edit only), Shift Log, Loyalty Database |
| **Storekeeper** | `storekeeper@aroma.com` | `storekeeper123` | Dashboard, Products (Full CRUD), Stock Control adjustments |
| **Cashier** | `cashier@aroma.com` | `cashier123` | Dashboard, Products (View only), Sales Terminal (Checkout), Loyalty |

---

## Folder Structure

```
aroma-essence/
├── backend/                  # Node.js + Express API Server
│   ├── data/                 # Local JSON database fallback folder
│   ├── src/                  # Backend source files
│   │   ├── db.js             # Dual-storage database connection & operations
│   │   └── index.js          # Express app routing and controller endpoints
│   ├── .env                  # Configuration (Port, MongoDB URI)
│   └── package.json
└── frontend/                 # Vite + React.js Application
    ├── src/
    │   ├── context/          # AppContext global state manager
    │   ├── pages/            # View pages (Auth, Dashboard, Products, Sales, Inventory, Employees, Customers)
    │   ├── index.css         # Styling system (outfit typography, glassmorphism, gold gradients)
    │   ├── App.jsx           # Tab navigator & authentication gatekeeper layout
    │   └── main.jsx          # React entrypoint
    ├── vite.config.js
    └── package.json
```

---

## Running the Application Locally

Follow these steps to launch both the backend API and frontend dev server:

### Prerequisites

Make sure you have [Node.js (v20+)](https://nodejs.org/) installed.

### 1. Launch the Backend API Server

Open a terminal in the `backend/` directory:

```bash
cd backend
npm install
npm run dev
```

The server will start at **`http://localhost:5000`**.
*(Note: If no local MongoDB is detected, the server will log: `No MongoDB URI provided. Using JSON File Database fallback.` and automatically initialize local JSON files in `backend/data/`)*.

### 2. Launch the Frontend Web App

Open another terminal in the `frontend/` directory:

```bash
cd frontend
npm install --legacy-peer-deps
npm run dev
```

The development server will open at **`http://localhost:5173`**.

Open `http://localhost:5173` in your web browser, click any of the **Quick Demo Logins** on the bottom of the form, and explore the system!
