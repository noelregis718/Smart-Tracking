# Smart Expense Tracker (Expensify — Track Smart)

**Smart Expense Tracker** is a full-stack, Rupee-first (`₹`, `en-IN`) Personal Finance Management (PFM) web application built with **React 19**, **TypeScript**, **Node.js (Express 5)**, **Prisma ORM**, and **PostgreSQL**. It centralizes daily expense and income tracking, multi-account liquidity, category budgeting, savings goals, loans, investments, recurring subscriptions, predictive cashflow projections, and automated PDF financial audits in one unified platform.

---

## Key Features

- **Real-Time Net Worth & Dashboard**: Computes live net worth (`Accounts + Investments − Remaining Loans`) and reconstructs a 30-day historical trajectory alongside recent transactions and savings goal previews.
- **Transactions & 7–180 Day Cashflow Projections**: Full CRUD for expenses and multi-account balances, plus a 30-day moving-average forecast engine factoring active recurring commitments across 7, 15, 30, 90, and 180-day horizons.
- **Budgeting Mastery & Pacing Diagnostics**: Category spending breakdown (donut charts + bulk limit management), **Left to Budget** across Fixed/Flexible/Non-Monthly groups, **Spending Pacing** (elapsed-month vs. budget-spent alerts), and **Savings Boost** recommendations.
- **Goal Orchestration & Wealth Shielding**: Create goals and linked tasks, execute **atomic account-to-goal transfers** (via Prisma `$transaction`), monitor **Inflation Leak** (6.5% inflation vs. 3.5% savings baseline), and run **Turbo Goal Simulations**.
- **Loan Book, Investments & Subscriptions**: Track loan repayment progress, investment portfolio valuations/% changes, and recurring payments with billing-day and `lastPaidMonth` tracking.
- **Analytics, Calculators & Market Tools**: Weighted 0–100 **Financial Health Score**, 5 interactive calculators (**Loan EMI**, **FD**, **RD**, **Inflation**, **Emergency Fund**), a backend-cached **11-currency Forex Converter**, and live **Finnhub Market News**.
- **4-Page PDF Financial Audit**: Custom report builder (`jsPDF` + `jspdf-autotable`) exporting filtered executive KPIs, budget compliance, asset/liability schedules, goals/subscriptions/tasks, and transaction audit trails.
- **Secure Hybrid Authentication**: Supports **Google OAuth 2.0** (authorization-code exchange) and **Email/Password** authentication (`bcryptjs` + 7-day JWT Bearer tokens) with strict per-user data isolation.

---

## Technology Stack

### Frontend
- **React 19** & **TypeScript** (bundled with **Vite**)
- **React Router 7** for public marketing pages and protected dashboard routes
- **Recharts** for interactive area, bar, and pie/donut visualizations
- **Framer Motion** for landing page bento-grid and UI transitions
- **Lucide React** for iconography & **Tailwind CSS v4** / custom CSS
- **`@react-oauth/google`** for Google Sign-In
- **`jsPDF` & `jspdf-autotable`** for client-side multi-page PDF report generation

### Backend & Database
- **Node.js** & **Express 5** (modular REST architecture across 12 route groups)
- **Prisma ORM v6** & **PostgreSQL** across 10 relational models (`User`, `Account`, `Expense`, `Income`, `Budget`, `Goal`, `Task`, `Loan`, `Investment`, `RecurringPayment`)
- **`google-auth-library`**, **`jsonwebtoken`**, & **`bcryptjs`** for OAuth verification, JWT auth, and password hashing
- **Axios** & **CORS** (including a 10-minute cached `/api/external/exchange-rates` proxy)

---

## Local Setup

### 1. Prerequisites
- **Node.js** (v18+)
- **PostgreSQL** (local instance or Neon/hosted PostgreSQL)

### 2. Install Dependencies
Install root, backend, and frontend packages:
```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 3. Environment Configuration
Create `.env` files in `/backend` and `/frontend` (based on `.env.example` and required service keys):

**`backend/.env`**
```env
DATABASE_URL=postgresql://postgres:password@localhost:5432/postgres
JWT_SECRET=your_jwt_secret
GOOGLE_CLIENT_ID=your_google_oauth_client_id
GOOGLE_CLIENT_SECRET=your_google_oauth_client_secret
PORT=5000
```

**`frontend/.env`**
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_oauth_client_id
VITE_FINNHUB_API_KEY=your_finnhub_api_key
VITE_FORMSPREE_ENDPOINT=your_formspree_endpoint
```

### 4. Initialize the Database
```bash
cd backend
npx prisma migrate dev
```

### 5. Run the Application
Start both backend (`localhost:5000`) and frontend (`localhost:5173`) concurrently from the repository root:
```bash
npm run dev
```

---

## Project Structure

```text
├── backend/
│   ├── prisma/             # Prisma schema & PostgreSQL migrations (10 models)
│   └── src/
│       ├── controllers/    # Auth, dashboard summary, CRUD, atomic transfers & external proxy
│       ├── middleware/     # JWT Bearer authentication middleware
│       ├── routes/         # 12 modular Express route definitions (/api/*)
│       └── index.ts        # Express 5 app entry & CORS configuration
├── frontend/
│   ├── public/             # Static assets & UI visuals
│   └── src/
│       ├── components/     # Analytics, budget, dashboard, goals, transactions & UI components
│       ├── context/        # AuthContext & ExpensesContext
│       ├── lib/            # Centralized Axios API client & cashflow projection engine
│       └── pages/          # Public & protected route views
├── package.json            # Root scripts (concurrently dev runner)
└── README.md               # Project documentation
```

---

## Contributors & License

Developed by **Team Golden Triangle** (Noel Regis, Mantosh Kumar Yadav, and Md. Raqib Alam).

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
