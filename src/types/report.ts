import type { AccountType } from "./account";

export interface ReportAccountItem {
  _id: string;
  name: string;
  type: AccountType;
  currentBalancePaisa: number;
}

export interface OwnerSummaryReport {
  success: boolean;
  range: {
    from: string | null;
    to: string | null;
  };
  applications: {
    byStatus: {
      unpaid: number;
      pending: number;
      received: number;
      paid: number;
    };
    departmentPayablePaisa: number;
  };
  incomeAndExpenses: {
    commissionIncomePaisa: number;
    otherIncomePaisa: number;
    totalIncomePaisa: number;
    totalExpensePaisa: number;
    netProfitPaisa: number;
  };
  loans: {
    totalOutstandingPaisa: number;
  };
  accountTransactions: {
    pendingCount: number;
    pendingAmountPaisa: number;
    paidToCustomerCount: number;
    paidToCustomerAmountPaisa: number;
  };
  accounts: {
    totalBalancePaisa: number;
    items: ReportAccountItem[];
  };
}
