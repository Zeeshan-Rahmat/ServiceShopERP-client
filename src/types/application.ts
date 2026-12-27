export type ApplicationPaymentStatus =
  | "unpaid"
  | "pending"
  | "received"
  | "paid";

export interface PopulatedAccountRef {
  _id: string;
  name: string;
  type: string;
}

export interface PaymentEvent {
  isDone: boolean;
  amountPaisa: number;
  account?: PopulatedAccountRef;
  paidAt?: string;
}

export interface Application {
  _id: string;
  customer: {
    _id: string;
    name: string;
    fatherName: string;
    cnic: string;
    phone: string;
  };
  service: {
    _id: string;
    name: string;
    category?: string;
  };
  appName?: string;
  email?: string;
  trackingId?: string;
  date: string;
  notes?: string;
  customerFeePaisa: number;
  departmentFeePaisa: number;
  commissionPaisa: number;
  paymentStatus: ApplicationPaymentStatus;
  customerPayment: PaymentEvent;
  departmentPayment: PaymentEvent;
  createdAt: string;
  updatedAt: string;
}

export interface ApplicationsResponse {
  success: boolean;
  total: number;
  page: number;
  pages: number;
  applications: Application[];
}
