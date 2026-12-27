export type IncomeSource = "commission" | "other";

export interface LedgerAccountRef {
  _id: string;
  name: string;
  type: string;
}

export interface IncomeEntry {
  _id: string;
  source: IncomeSource;
  description: string;
  amountPaisa: number;
  application?: {
    _id: string;
    trackingId?: string;
    customerFeePaisa: number;
    departmentFeePaisa: number;
  };
  account?: LedgerAccountRef;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  _id: string;
  category: string;
  description: string;
  amountPaisa: number;
  account?: LedgerAccountRef;
  date: string;
  createdAt: string;
  updatedAt: string;
}

export interface IncomeListResponse {
  success: boolean;
  total: number;
  totalIncomePaisa: number;
  entries: IncomeEntry[];
}

export interface ExpenseListResponse {
  success: boolean;
  total: number;
  totalExpensePaisa: number;
  expenses: Expense[];
}
