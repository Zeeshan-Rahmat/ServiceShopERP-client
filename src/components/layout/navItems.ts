export type PageKey =
  | "dashboard"
  | "customers"
  | "service-types"
  | "applications"
  | "loans"
  | "ledger"
  | "accounts"
  | "reports"
  | "employees";

export interface NavItem {
  key: PageKey;
  label: string;
  ownerOnly?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { key: "dashboard", label: "Dashboard" },
  { key: "customers", label: "Customers" },
  { key: "service-types", label: "Service Types" },
  { key: "applications", label: "Service Register" },
  { key: "loans", label: "Loan Register" },
  { key: "ledger", label: "Income & Expenses" },
  { key: "accounts", label: "Accounts & Handover" },
  { key: "reports", label: "Reports", ownerOnly: true },
  { key: "employees", label: "Employees", ownerOnly: true },
];
