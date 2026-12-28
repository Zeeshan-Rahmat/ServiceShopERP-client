import { PATHS } from "../../constants/paths";

export interface NavItem {
  path: string;
  label: string;
  ownerOnly?: boolean;
}

export const NAV_ITEMS: NavItem[] = [
  { path: PATHS.dashboard, label: "Dashboard" },
  { path: PATHS.customers, label: "Customers" },
  { path: PATHS.serviceTypes, label: "Service Types" },
  { path: PATHS.applications, label: "Service Register" },
  { path: PATHS.loans, label: "Loan Register" },
  { path: PATHS.ledger, label: "Income & Expenses" },
  { path: PATHS.accounts, label: "Accounts" },
  { path: PATHS.handovers, label: "Handovers" },
  { path: PATHS.reports, label: "Reports", ownerOnly: true },
  { path: PATHS.employees, label: "Employees", ownerOnly: true },
];
