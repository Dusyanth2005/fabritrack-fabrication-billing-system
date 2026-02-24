
export enum UserRole {
  ADMIN = 'ADMIN',
  STAFF = 'STAFF'
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  address: string;
  gstNumber?: string;
  createdAt: string;
}

export enum MaterialUnit {
  KG = 'kg',
  FT = 'ft',
  INCH = 'inch',
  PIECE = 'piece',
  SQFT = 'sqft'
}

export interface Material {
  id: string;
  name: string;
  category: string;
  unit: MaterialUnit;
  rate: number;
  stockQuantity: number;
  minStockLevel: number;
}

export interface JobItem {
  id: string;
  name: string;
  height: number;
  width: number;
  length: number;
  ratePerUnit: number;
  labourCost: number;
  totalCost: number;
}

export enum PaymentStatus {
  PAID = 'Paid',
  PARTIAL = 'Partial',
  PENDING = 'Pending'
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  customerName: string;
  items: JobItem[];
  subTotal: number;
  gstPercent: number;
  discount: number;
  totalAmount: number;
  paidAmount: number;
  pendingAmount: number;
  status: PaymentStatus;
  date: string;
}

export interface Payment {
  id: string;
  invoiceId: string;
  amount: number;
  paymentDate: string;
  method: string;
  bankName?: string;
  accountNumber?: string;
  ifscCode?: string;
}

export interface Expense {
  id: string;
  name: string;
  category: string;
  amount: number;
  date: string;
}

export interface WorkshopDocument {
  id: string;
  name: string;
  type: string;
  size: string;
  customerId?: string;
  customerName?: string;
  uploadDate: string;
  url: string;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
  timestamp: string;
}
