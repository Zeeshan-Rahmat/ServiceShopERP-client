export interface Customer {
  _id: string;
  name: string;
  fatherName: string;
  cnic: string;
  phone: string;
  email?: string;
  address?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerPayload {
  name: string;
  fatherName: string;
  cnic: string;
  phone: string;
  email?: string;
  address?: string;
}

export interface CustomersResponse {
  success: boolean;
  total: number;
  page: number;
  pages: number;
  customers: Customer[];
}

export interface CustomerMutationResponse {
  success: boolean;
  message: string;
  customer: Customer;
}
