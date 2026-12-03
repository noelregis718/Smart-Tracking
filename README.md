# Smart Expense Tracker (Expensify — Track Smart)

**Smart Expense Tracker** is a full-stack, Rupee-first (`₹`, `en-IN`) Personal Finance Management (PFM) web application built with **React 19**, **TypeScript**, **Node.js (Express 5)**, **Prisma ORM**, and **PostgreSQL**. It brings daily expenses, income, multi-account balances, monthly budgets, savings goals, loans, investments, recurring subscriptions, cashflow forecasting, and downloadable PDF financial audits into one unified workspace.

---

## Key Features

- **Real-Time Net Worth & Dashboard**: Calculates live net worth (`Accounts + Investments − Remaining Loans`) and reconstructs a 30-day historical curve alongside recent transactions and goal progress.
- **Transactions & 7–180 Day Cashflow Projections**: Full CRUD for expenses, income, and bank/cash accounts, plus a 30-day moving-average forecast engine factoring active recurring bills across 7, 15, 30, 90, and 180-day horizons.
- **Monthly Budgets & Spending Pacing**: Category breakdown donut chart, bulk limit setup, **Left to Budget** tracking across Fixed/Flexible/Non-Monthly groups, mid-month **Spending Pacing** alerts, and **Savings Boost** tips.
- **Savings Goals & Safe Atomic Transfers**: Create goals with milestone tasks, run **atomic account-to-goal transfers** (via Prisma `$transaction` so both balances update together or roll back), track **Inflation Leak** (6.5% inflation vs. 3.5% bank interest baseline), and run **Turbo Goal Simulations**.
- **Loans, Investments & Recurring Bills**: Track loan repayments, investment valuations and `%` returns, and recurring subscriptions with billing-day tracking (`lastPaidMonth` prevents duplicate monthly logging).
- **Analytics, Calculators & Market Tools**: Weighted 0–100 **Financial Health Score**, 5 interactive calculators (**Loan EMI**, **FD**, **RD**, **Inflation**, **Emergency Fund**), a backend-cached **11-currency Forex Converter**, and live **Finnhub Market News**.
- **4-Page PDF Financial Audit**: Client-side PDF report builder (`jsPDF` + `jspdf-autotable`) exporting filtered executive KPIs, budgets, assets/liabilities, goals/subscriptions/tasks, and transaction tables.
- **Hybrid Authentication & Privacy**: Supports **Google OAuth 2.0** and **Email/Password** authentication (`bcryptjs` hashing + 7-day JWT Bearer tokens) with strict `userId` isolation across all routes.

---

## Technology Stack

### Frontend
- **React 19** & **TypeScript** (bundled with **Vite**)
- **React Router 7** for public pages and protected workspaces
- **Recharts** for area, bar, and donut visualizations
- **Framer Motion** for page and UI transitions
- **Lucide React** for icons & **Tailwind CSS v4** / custom CSS
- **`@react-oauth/google`** for Google Sign-In
- **`jsPDF` & `jspdf-autotable`** for client-side PDF report generation

### Backend & Database
- **Node.js** & **Express 5** (modular REST architecture across 12 `/api/*` route groups)
- **Prisma ORM v6** & **PostgreSQL** across 10 relational models (`User`, `Account`, `Expense`, `Income`, `Budget`, `Goal`, `Task`, `Loan`, `Investment`, `RecurringPayment`)
- **`google-auth-library`**, **`jsonwebtoken`**, & **`bcryptjs`** for OAuth verification, JWT auth, and password hashing
- **Axios** & **CORS** (including a 10-minute memory-cached `/api/external/exchange-rates` proxy)

---

## Local Setup

### 1. Prerequisites
- **Node.js** (v18+)
- **PostgreSQL** (local instance or hosted PostgreSQL such as Neon)

### 2. Install Dependencies
Install root, backend, and frontend packages:
```bash
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 3. Environment Configuration
Create `.env` files in `backend/` and `frontend/` using placeholder/service credentials:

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

### 5. Run & Build
Start both backend (`localhost:5000`) and frontend (`localhost:5173`) concurrently from the root:
```bash
npm run dev
```

Verify production TypeScript & Vite builds:
```bash
npm run build --prefix backend
npm run build --prefix frontend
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
│   ├── public/             # Static assets & UI screenshots
│   └── src/
│       ├── components/     # Analytics, budget, dashboard, goals, transactions & UI components
│       ├── context/        # AuthContext & ExpensesContext
│       ├── lib/            # Centralized Axios API client & cashflow projection engine
│       └── pages/          # Public & protected route views
├── LICENSE                 # MIT License
├── package.json            # Root scripts (concurrently dev runner)
└── README.md               # Project documentation
```

---

## License

This project is licensed under the MIT License — see the [LICENSE](LICENSE) file for details.
