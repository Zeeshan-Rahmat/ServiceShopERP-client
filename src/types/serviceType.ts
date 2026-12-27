export interface ServiceType {
  _id: string;
  name: string;
  category?: string;
  defaultCustomerFeePaisa: number;
  defaultDepartmentFeePaisa: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ServiceTypePayload {
  name: string;
  category?: string;
  defaultCustomerFeePaisa: number;
  defaultDepartmentFeePaisa: number;
  isActive?: boolean;
}

export interface ServiceTypesResponse {
  success: boolean;
  total: number;
  services: ServiceType[];
}

export interface ServiceTypeMutationResponse {
  success: boolean;
  message: string;
  service: ServiceType;
}
