# 🧾 BillMate GST — Invoice & Billing Management System

A modern, full-stack GST billing application built for Indian small businesses. Features a professional SaaS-grade UI with dark/light mode, complete invoice lifecycle management, and Indian GST compliance.

---

## 🗂 Project Structure

```
gst-billing/
├── backend/
│   ├── models/
│   │   ├── User.js          # Admin user schema
│   │   ├── Customer.js      # Customer schema
│   │   ├── Product.js       # Product/catalog schema
│   │   └── Invoice.js       # Invoice + line items schema
│   ├── routes/
│   │   ├── auth.js          # Login, register, profile
│   │   ├── dashboard.js     # Stats and recent data
│   │   ├── invoices.js      # Invoice CRUD
│   │   ├── products.js      # Product CRUD
│   │   ├── customers.js     # Customer CRUD
│   │   └── reports.js       # Sales & GST reports
│   ├── middleware/
│   │   └── auth.js          # JWT auth middleware
│   ├── server.js            # Express app entry point
│   ├── seed.js              # Sample data seeder
│   ├── .env                 # Environment variables
│   └── package.json
├── frontend/
│   └── index.html           # Complete SPA (HTML + Tailwind + JS)
└── README.md
```

---

## ⚙️ Prerequisites

- **Node.js** v18+ — https://nodejs.org/
- **MongoDB** v6+ — https://www.mongodb.com/try/download/community
  - Or use MongoDB Atlas (free cloud): https://www.mongodb.com/atlas

---

## 🚀 Setup & Installation

### Step 1: Install MongoDB
Download and install MongoDB Community Edition, or sign up for a free MongoDB Atlas cluster.

**For local MongoDB**, make sure it's running:
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Windows — start via Services or:
mongod --dbpath "C:\data\db"

# Linux (Ubuntu)
sudo systemctl start mongod
```

### Step 2: Configure Environment
Open `backend/.env` and update if needed:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/gst-billing
JWT_SECRET=gst_billing_super_secret_key_2024_india
JWT_EXPIRE=7d
```

For MongoDB Atlas, replace MONGODB_URI with your connection string:
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/gst-billing
```

### Step 3: Install Dependencies
```bash
cd gst-billing/backend
npm install
```

### Step 4: Seed Sample Data (Recommended)
```bash
node seed.js
```
This creates:
- 1 admin user
- 5 sample customers
- 8 sample products
- ~25 sample invoices across 6 months

### Step 5: Start the Server
```bash
# Production
npm start

# Development (with auto-reload)
npm run dev
```

### Step 6: Open the App
Visit: **http://localhost:5000**

---

## 🔐 Default Login Credentials

| Field    | Value                    |
|----------|--------------------------|
| Email    | admin@gstbilling.com     |
| Password | Admin@123                |

---

## ✨ Features

### Dashboard
- Total Sales, Invoices, Customers, Products stats
- Monthly sales bar chart (last 6 months)
- Invoice status donut chart (Paid / Pending / Overdue)
- Recent invoices table

### Invoice Management
- Create, edit, delete invoices
- Auto invoice numbering (INV-0001, INV-0002...)
- Customer details with GSTIN support
- Multi-item product lines with auto-calculation
- CGST + SGST breakdown (intra-state)
- Status tracking: Draft → Sent → Paid / Overdue
- Payment mode tracking (Cash, UPI, Bank Transfer, Cheque, Card)
- Professional invoice view with PDF download
- Print support
- Search by customer name + filter by status + date range

### Product Management
- Add/edit/delete products
- HSN code, GST rate (0/5/12/18/28%), unit, stock tracking
- Category organization
- Quick-select in invoice creation

### Customer Management
- Full contact details (name, phone, email, address)
- GSTIN storage for B2B invoicing
- Invoice count tracking
- Search by name

### Reports
- Daily / Weekly / Monthly / Custom date range
- Summary cards with totals
- Daily sales trend line chart
- GST summary (CGST, SGST, total payable)
- Full invoice breakdown table
- Export as CSV
- Export as PDF

### UI/UX
- Modern SaaS-grade design
- Dark mode (default) + Light mode toggle
- Fully responsive layout
- Toast notifications
- Modal-based forms

---

## 🏛 Database Schema

### User
```javascript
{ name, email, password (hashed), businessName, gstin, phone, address, city, state, pincode }
```

### Customer
```javascript
{ userId, name, email, phone, gstin, address, city, state, pincode, totalInvoices, totalAmount }
```

### Product
```javascript
{ userId, name, description, hsnCode, price, gstRate (0/5/12/18/28), unit, stock, category }
```

### Invoice
```javascript
{
  userId, invoiceNumber (auto), invoiceDate, dueDate,
  customer: { customerId, name, email, phone, gstin, address, city, state },
  items: [{ name, hsnCode, quantity, price, gstRate, subtotal, gstAmount, total }],
  subtotal, cgst, sgst, igst, totalGst, grandTotal,
  status (draft|sent|paid|overdue|cancelled),
  paymentMode, notes, terms
}
```

---

## 📡 API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | Register new user |
| POST | /api/auth/login | Login |
| GET | /api/auth/me | Get current user |
| PUT | /api/auth/profile | Update profile |
| GET | /api/dashboard/stats | Dashboard statistics |
| GET | /api/dashboard/recent-invoices | Recent 10 invoices |
| GET | /api/invoices | List invoices (filter/search/paginate) |
| POST | /api/invoices | Create invoice |
| GET | /api/invoices/:id | Get single invoice |
| PUT | /api/invoices/:id | Update invoice |
| DELETE | /api/invoices/:id | Delete invoice |
| GET | /api/products | List products |
| POST | /api/products | Add product |
| PUT | /api/products/:id | Update product |
| DELETE | /api/products/:id | Delete product |
| GET | /api/customers | List customers |
| POST | /api/customers | Add customer |
| PUT | /api/customers/:id | Update customer |
| DELETE | /api/customers/:id | Delete customer |
| GET | /api/reports | Sales & GST report |

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | HTML5, Tailwind CSS v3, Vanilla JS |
| Charts | Chart.js 4.4 |
| PDF | html2pdf.js |
| Backend | Node.js + Express 4 |
| Database | MongoDB + Mongoose 8 |
| Auth | JWT (jsonwebtoken) + bcryptjs |

---

## 🚦 Production Deployment

### Deploy on a VPS (Ubuntu)

```bash
# Install PM2
npm install -g pm2

# Start the app
cd gst-billing/backend
pm2 start server.js --name gst-billing

# Auto-restart on reboot
pm2 startup
pm2 save
```

### Environment for Production
```env
NODE_ENV=production
MONGODB_URI=mongodb+srv://... (Atlas URI)
JWT_SECRET=<use a long random string>
```

---

## 📝 Notes

- **GST Calculation**: The app assumes intra-state supply (CGST + SGST split). For inter-state, IGST field is available in the schema.
- **Invoice PDF**: Uses html2pdf.js client-side; no server-side PDF library required.
- **Multi-user**: Each user's data is isolated by `userId` — multiple businesses can register separately.

---

*Built for Indian small businesses — BillMate GST*
