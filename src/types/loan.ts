export type LoanStatus = "active" | "settled";

export interface LoanAccountRef {
  _id: string;
  name: string;
  type: string;
}

export interface Loan {
  _id: string;
  customer: {
    _id: string;
    name: string;
    fatherName: string;
    cnic: string;
    phone: string;
  };
  originalAmountPaisa: number;
  repaidAmountPaisa: number;
  remainingAmountPaisa: number;
  status: LoanStatus;
  account?: LoanAccountRef;
  loanDate: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LoanRepayment {
  _id: string;
  loan: string;
  customer: string;
  amountPaisa: number;
  account?: LoanAccountRef;
  paidAt: string;
  createdAt: string;
}

export interface LoansResponse {
  success: boolean;
  totalOutstandingPaisa: number;
  total: number;
  page: number;
  pages: number;
  loans: Loan[];
}

export interface LoanDetailResponse {
  success: boolean;
  loan: Loan;
  repayments: LoanRepayment[];
}
