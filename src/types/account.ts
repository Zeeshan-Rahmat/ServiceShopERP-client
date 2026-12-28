// Account Types

export type AccountType =
  | "cash"
  | "wallet"
  | "service_account"
  | "bank"
  | "other";

export interface Account {
  _id: string;
  name: string;
  type: AccountType;
  openingBalancePaisa: number;
  currentBalancePaisa: number;
  accountNumber?: string;
  notes?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface AccountsResponse {
  success: boolean;
  totalBalancePaisa: number;
  accounts: Account[];
}

// Account Transaction Types

export type AccountTransactionStatus = "pending" | "paid_to_customer";

export interface AccountTransaction {
  _id: string;
  account: string;
  senderName: string;
  senderAccountNumber: string;
  amountPaisa: number;
  status: AccountTransactionStatus;
  customerName?: string;
  customerCnic?: string;
  receivedAt: string;
  paidAt?: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AccountTransactionsResponse {
  success: boolean;
  account: {
    id: string;
    name: string;
    currentBalancePaisa: number;
  };
  total: number;
  page: number;
  pages: number;
  transactions: AccountTransaction[];
}

// Balance History Types

export interface BalanceHistoryRow {
  accountId: string;
  name: string;
  type: AccountType;
  currentBalancePaisa: number;
  balances: Record<string, number | null>;
  diffFromPrevPaisa: number | null;
}

export interface BalanceHistoryResponse {
  success: boolean;
  dateKeys: string[];
  totalsByDate: Record<string, number>;
  rows: BalanceHistoryRow[];
}

export interface PopulatedAccountRef {
  _id: string;
  name: string;
  type: AccountType;
}

export interface HandoverTransaction extends Omit<
  AccountTransaction,
  "account"
> {
  account: PopulatedAccountRef;
}

export interface AllAccountTransactionsResponse {
  success: boolean;
  total: number;
  page: number;
  pages: number;
  transactions: HandoverTransaction[];
}
