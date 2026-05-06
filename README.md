# 🛍️ Product Ratings & Review Analytics Dashboard

A full-stack analytics dashboard for exploring Amazon product ratings, reviews, and discount data — built with **Node.js + Express + PostgreSQL** (backend) and **React + MUI + Recharts + Redux Toolkit** (frontend).

---

## 📸 Features

- **File Import** — Upload `.xlsx`, `.xls`, or `.csv` product data via drag-and-drop
- **KPI Cards** — Instant view of total products, categories, avg rating, total reviews, avg discount
- **4 Interactive Charts:**
  - Bar Chart: Products per Category
  - Bar Chart: Top Reviewed Products
  - Histogram: Discount Percentage Distribution
  - Bar Chart: Category-wise Average Rating
- **Product Table** — Paginated, searchable by name/ID, filterable by category & rating range
- **Product Detail** — Click any row for full detail including reviews and about-product text
- **Redux Toolkit** — Centralised state management for products, analytics, and import
- **Error handling & loading indicators** throughout

---

## 🏗️ Tech Stack

| Layer     | Technology                                          |
|-----------|-----------------------------------------------------|
| Backend   | Node.js 18, Express 4, PostgreSQL 15, multer, xlsx  |
| Frontend  | React 18, MUI v5, Recharts, Redux Toolkit, Axios    |
| DevOps    | Docker, Docker Compose, Nginx                       |

---

## 🚀 Quick Start (Recommended — Docker)

### Prerequisites
- [Docker](https://docs.docker.com/get-docker/) & [Docker Compose](https://docs.docker.com/compose/install/)

```bash
# 1. Clone the repo
git clone <your-repo-url>
cd dyne-dashboard

# 2. Start all services
docker-compose up --build

# 3. Open in browser
# Frontend: http://localhost:3000
# Backend:  http://localhost:5000
# Health:   http://localhost:5000/health
```

---

## 🛠️ Manual Setup (Without Docker)

### Prerequisites
- Node.js 18+
- PostgreSQL 15+ (running locally)

---

### 1. PostgreSQL Setup

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE dyne_dashboard;"
```

---

### 2. Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit .env with your PostgreSQL credentials:
#   DB_HOST=localhost
#   DB_PORT=5432
#   DB_USER=postgres
#   DB_PASSWORD=your_password
#   DB_NAME=dyne_dashboard
#   PORT=5000
#   CLIENT_URL=http://localhost:3000

# Start the server (tables are auto-created on first run)
npm run dev       # development (requires nodemon)
# OR
npm start         # production
```

The backend will auto-create the `products` table on startup.

---

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
cp .env.example .env
# Edit if backend runs on a different port:
#   REACT_APP_API_URL=http://localhost:5000/api

# Start the dev server
npm start
```

App opens at **http://localhost:3000**

---

## 📥 Importing Data

1. Click **"Import Data"** button in the top-right
2. Drag & drop or click to select your `.xlsx` / `.xls` / `.csv` file
3. Click **"Import Data"** — the system parses and upserts all rows
4. Charts and table refresh automatically

**Expected columns in the file:**
`product_id`, `product_name`, `category`, `discounted_price`, `actual_price`, `discount_percentage`, `rating`, `rating_count`, `about_product`, `user_name`, `review_title`, `review_content`

The provided `Assignment_-_2_Dataset__2_.xlsx` file works directly.

---

## 🔌 API Reference

| Method | Endpoint                              | Description                       |
|--------|---------------------------------------|-----------------------------------|
| POST   | `/api/import`                         | Upload Excel/CSV file             |
| GET    | `/api/products`                       | List products (paginated)         |
| GET    | `/api/products/:id`                   | Single product detail             |
| GET    | `/api/categories`                     | Distinct top-level categories     |
| GET    | `/api/analytics/summary`              | KPI summary stats                 |
| GET    | `/api/analytics/products-per-category`| Products count per category       |
| GET    | `/api/analytics/top-reviewed`         | Top N products by review count    |
| GET    | `/api/analytics/discount-distribution`| Discount histogram buckets        |
| GET    | `/api/analytics/category-avg-rating`  | Category-wise average rating      |

### Query Parameters for `/api/products`

| Param       | Type   | Default | Description                   |
|-------------|--------|---------|-------------------------------|
| `page`      | number | 1       | Page number                   |
| `limit`     | number | 10      | Rows per page (max 100)       |
| `search`    | string | —       | Search product name or ID     |
| `category`  | string | —       | Filter by category (partial)  |
| `minRating` | number | 0       | Minimum rating filter         |
| `maxRating` | number | 5       | Maximum rating filter         |
| `sortBy`    | string | id      | Column to sort by             |
| `sortOrder` | string | ASC     | ASC or DESC                   |

---

## 📁 Project Structure

```
dyne-dashboard/
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   │   ├── importController.js    # File parsing & DB insert
│   │   │   ├── productsController.js  # Products CRUD + filters
│   │   │   └── analyticsController.js # Chart data endpoints
│   │   ├── db/
│   │   │   └── index.js               # PostgreSQL pool + init
│   │   ├── middleware/
│   │   │   └── upload.js              # Multer file upload config
│   │   ├── routes/
│   │   │   └── index.js               # All route definitions
│   │   └── index.js                   # Express app entry point
│   ├── Dockerfile
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── charts/
│   │   │   │   ├── ProductsPerCategoryChart.jsx
│   │   │   │   ├── TopReviewedChart.jsx
│   │   │   │   ├── DiscountHistogram.jsx
│   │   │   │   └── CategoryAvgRatingChart.jsx
│   │   │   ├── common/
│   │   │   │   ├── SummaryCards.jsx
│   │   │   │   └── ProductsTable.jsx
│   │   │   └── upload/
│   │   │       └── FileUpload.jsx
│   │   ├── pages/
│   │   │   └── Dashboard.jsx
│   │   ├── services/
│   │   │   └── api.js                 # Axios + all API calls
│   │   ├── store/
│   │   │   ├── slices/
│   │   │   │   ├── productsSlice.js
│   │   │   │   ├── analyticsSlice.js
│   │   │   │   └── importSlice.js
│   │   │   └── index.js               # Redux store
│   │   ├── theme/
│   │   │   └── index.js               # MUI theme
│   │   └── App.js
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
│
├── docker-compose.yml
└── README.md
```

---

## 🌐 Deployment (Bonus)

### Recommended free-tier stack:
- **Backend** → [Render](https://render.com) (Web Service, Node.js)
- **Database** → [Neon](https://neon.tech) or [Render PostgreSQL](https://render.com)
- **Frontend** → [Vercel](https://vercel.com)

### Render (Backend)
1. Push to GitHub
2. New Web Service → connect repo → set root to `backend/`
3. Build: `npm install`, Start: `node src/index.js`
4. Set env vars: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `CLIENT_URL`

### Vercel (Frontend)
1. New Project → connect repo → set root to `frontend/`
2. Set env var: `REACT_APP_API_URL=https://your-render-url.onrender.com/api`
3. Deploy

---

## 👨‍💻 Author

Built for the Dyne Infotech Full Stack Developer Machine Test — May 2026.
