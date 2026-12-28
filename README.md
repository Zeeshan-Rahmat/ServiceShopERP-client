# Service Shop ERP — Frontend (`ServiceShopERP-client`)

Responsive web client for **Service Shop ERP**, built with React, TypeScript, Vite, Tailwind CSS, and React Router. Digitizes a service shop's five manual registers with role-based access for **Owner** and **Employee** accounts across desktop and mobile devices, including light and dark themes.

## Tech Stack

- **React 19** + **TypeScript** (strict mode)
- **Vite 8** (dev server & production build)
- **Tailwind CSS v4** (`@tailwindcss/vite`) with light/dark semantic CSS variables
- **React Router v7**
- Cookie-authenticated Fetch API wrapper (`credentials: "include"`)

## Features & Routes

| Route            | Module                                                                           | Access                             |
| ---------------- | -------------------------------------------------------------------------------- | ---------------------------------- |
| `/login`         | Sign in (HTTP-only cookie session)                                               | Public only                        |
| `/dashboard`     | Role-aware dashboard (Owner today's summary; Employee quick links)               | Authenticated                      |
| `/customers`     | Reusable customer profiles (13-digit CNIC normalization & search)                | Authenticated                      |
| `/service-types` | Configurable service types and default fees                                      | Authenticated (create/edit: Owner) |
| `/applications`  | Service Register (separate customer & department payment events)                 | Authenticated                      |
| `/loans`         | Loan Register (customer loans, partial/full repayments, history)                 | Authenticated                      |
| `/ledger`        | Income & Expenses (create & edit entries, date filters, auto-logged commissions) | Authenticated                      |
| `/accounts`      | Accounts (manual balances, Owner editing, side-by-side Daily Balance History)    | Authenticated (create/edit: Owner) |
| `/handovers`     | Sender-to-customer cash handovers (`pending` → `paid_to_customer`)               | Authenticated                      |
| `/reports`       | Date-range P&L, service statuses, loans, handovers & account snapshots           | **Owner only**                     |
| `/employees`     | Create and activate/deactivate employee accounts                                 | **Owner only**                     |

## Project Structure

```text
src/
├── components/
│   ├── accounts/       CreateAccountModal, UpdateDailyBalanceModal, CreateTransactionModal, MarkPaidModal
│   ├── applications/   CreateApplicationModal, PaymentActionModal
│   ├── customers/      CustomerFormModal
│   ├── employees/      CreateEmployeeModal
│   ├── layout/         AppShell, navItems, UserMenu
│   ├── ledger/         AddIncomeModal, AddExpenseModal
│   ├── loans/          CreateLoanModal, LoanRepaymentModal
│   ├── services/       ServiceTypeFormModal
│   └── ui/             Badge, Button, Card, ErrorAlert, Input, Modal, ThemeToggle
├── constants/paths.ts
├── context/AuthContext.tsx
├── lib/api.ts
├── pages/              LoginPage, DashboardPage, CustomersPage, ServiceTypesPage,
│                       ApplicationsPage, LoansPage, LedgerPage, AccountsPage,
│                       HandoversPage, ReportsPage, EmployeesPage
├── router/             AppRouter, ProtectedRoute
├── types/              account, application, auth, customer, ledger, loan, report, serviceType
├── utils/              cnic, money, phone
├── App.tsx
├── index.css
└── main.tsx
```

## Getting Started

### Prerequisites

- **Node.js 20+** and **npm**
- Running **ServiceShopERP-server** backend (default `http://localhost:5000`)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure environment variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

```env
VITE_API_URL=http://localhost:5000
```

> Make sure the backend CORS origin allows your Vite URL (default `http://localhost:5173`) with `credentials: true` so HTTP-only authentication cookies are sent on every request.

### 3. Start the dev server

```bash
npm run dev
```

Open [http://localhost:5173](https://www.google.com/search?q=http%3A%2F%2Flocalhost%3A5173).

## Scripts

| Command           | Description                                                  |
| ----------------- | ------------------------------------------------------------ |
| `npm run dev`     | Start Vite development server                                |
| `npm run build`   | Type-check (`tsc -b`) and build production bundle to `dist/` |
| `npm run lint`    | Run ESLint across the project                                |
| `npm run preview` | Preview the production build locally                         |

## Conventions

- **Money precision:** All amounts sent to/from the API are integer **paisa** (`Rs. 150.50` = `15050`). Use `formatPkr()` and `pkrInputToPaisa()` from `src/utils/money.ts`.
- **CNIC normalization:** Stored as 13 digits without dashes; use helpers in `src/utils/cnic.ts` for display formatting and validation.
- **Role checks:** Owner-only routes are wrapped in `<ProtectedRoute ownerOnly>` and mirrored in `NAV_ITEMS`. Backend authorization remains the source of truth.
- **Manual balances:** Recording applications, loans, income, expenses, or handovers does **not** automatically mutate account balances. Use **Update Balance** on `/accounts` to log daily snapshots.
