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
