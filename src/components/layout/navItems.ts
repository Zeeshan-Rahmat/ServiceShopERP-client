import { PATHS } from "../../constants/paths";

export interface NavItem {
  path: string;
  label: string;
  ownerOnly?: boolean;
}

export interface NavSection {
  title: string;
  items: NavItem[];
}

export const NAV_SECTIONS: NavSection[] = [
  {
    title: "Overview",
    items: [{ path: PATHS.dashboard, label: "Dashboard" }],
  },
  {
    title: "Operations",
    items: [
      { path: PATHS.customers, label: "Customers" },
      { path: PATHS.applications, label: "Service Register" },
      { path: PATHS.serviceTypes, label: "Service Types" },
    ],
  },
  {
    title: "Finance",
    items: [
      { path: PATHS.accounts, label: "Accounts" },
      { path: PATHS.handovers, label: "Handovers" },
      { path: PATHS.ledger, label: "Income & Expenses" },
      { path: PATHS.loans, label: "Loan Register" },
    ],
  },
  {
    title: "Administration",
    items: [
      { path: PATHS.reports, label: "Reports", ownerOnly: true },
      { path: PATHS.employees, label: "Employees", ownerOnly: true },
    ],
  },
];

export const NAV_ITEMS: NavItem[] = NAV_SECTIONS.flatMap(
  (section) => section.items,
);
