# Warehouse Management System (WMS)

A full-stack web application for managing warehouse inventory, stock movements, and product tracking. Built with React and Node.js.

![WMS](https://img.shields.io/badge/WMS-Warehouse%20Management-10b981?style=for-the-badge)
![React](https://img.shields.io/badge/React-18-61dafb?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js)
![SQLite](https://img.shields.io/badge/SQLite-Database-003B57?style=flat-square&logo=sqlite)

## Features

### User Management
- User registration and login with JWT authentication
- Profile management with password change
- Secure password hashing with bcrypt

### Product Management
- Add, edit, and delete products
- Search products by name, code, or description
- Filter products by category and stock status
- Product codes for unique identification

### Inventory Management
- Record stock-in and stock-out transactions
- Automatic quantity updates
- Real-time stock level monitoring
- Color-coded stock status indicators

### Low Stock Monitoring
- Configurable minimum stock thresholds per product
- Visual low-stock alerts on dashboard
- Low stock notification badge in header
- Progress bars showing stock health

### Dashboard
- Overview cards: total products, inventory value, items in stock, alerts
- Stock movement bar chart (last 7 days)
- Recent activity feed
- Low stock items list with severity indicators
- Category distribution

### Transaction History
- Full transaction log with timestamps
- Filter by product, type (in/out), and date range
- Paginated results
- Export-ready data presentation

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, Vite, React Router, Recharts, React Icons |
| Backend | Node.js, Express.js |
| Database | SQLite (via sql.js) |
| Auth | JWT (JSON Web Tokens), bcryptjs |
| HTTP | Axios |
| UI | Custom CSS with glassmorphism dark theme |

## Project Structure

```
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # React Context (Auth)
│   │   ├── pages/          # Page components
│   │   ├── services/       # API service layer
│   │   ├── App.jsx         # Root component with routing
│   │   ├── main.jsx        # Entry point
│   │   └── index.css       # Design system
│   └── package.json
│
├── server/                 # Node.js backend
│   ├── config/             # Database configuration
│   ├── controllers/        # Route handlers
│   ├── middleware/          # Auth & validation
│   ├── models/             # Database initialization
│   ├── routes/             # API route definitions
│   ├── server.js           # Express entry point
│   └── package.json
│
├── package.json            # Root scripts
└── README.md
```

## Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/rafi-ghanbari/wms
   cd "wms"
   ```

2. **Install all dependencies**
   ```bash
   npm run install-all
   ```
   Or install individually:
   ```bash
   npm install          # Root (concurrently)
   cd server && npm install   # Backend
   cd ../client && npm install  # Frontend
   ```

3. **Configure environment**
   Create `server/.env` (already included with defaults):
   ```env
   PORT=5000
   JWT_SECRET=your_jwt_secret_here
   JWT_EXPIRES_IN=7d
   ```

4. **Start development servers**
   ```bash
   npm run dev
   ```
   This starts both:
   - Backend API at `http://localhost:5000`
   - Frontend at `http://localhost:5173`

5. **Open the app**
   Navigate to `http://localhost:5173` in your browser.

### First Use
1. Register a new account
2. Add products with stock quantities
3. Use the Inventory page to record stock movements
4. View transaction history and dashboard analytics

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login |
| GET | `/api/users/profile` | Get profile |
| PUT | `/api/users/profile` | Update profile |
| GET | `/api/products` | List products (search, filter, paginate) |
| POST | `/api/products` | Create product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Delete product |
| POST | `/api/inventory/stock-in` | Record stock in |
| POST | `/api/inventory/stock-out` | Record stock out |
| GET | `/api/transactions` | List transactions (filter, paginate) |
| GET | `/api/dashboard/stats` | Dashboard statistics |

## Database Schema

- **users**: id, username, email, password (hashed), full_name, created_at
- **products**: id, name, code (unique), description, category, price, quantity, min_stock, unit, created_by, timestamps
- **transactions**: id, product_id, type (stock_in/stock_out), quantity, previous_qty, new_qty, notes, performed_by, created_at

## License

This project is developed as a final course project for educational purposes.
