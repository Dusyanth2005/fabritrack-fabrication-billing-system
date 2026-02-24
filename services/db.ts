
import { Customer, Material, Invoice, Payment, Expense, User, UserRole, PaymentStatus, MaterialUnit, WorkshopDocument } from '../types';

const STORAGE_KEY = 'fabritrack_db';

interface DB {
  users: User[];
  customers: Customer[];
  materials: Material[];
  invoices: Invoice[];
  payments: Payment[];
  expenses: Expense[];
  documents: WorkshopDocument[];
}

const initialData: DB = {
  users: [
    { id: '1', name: 'Admin User', email: 'admin@fabritrack.com', role: UserRole.ADMIN, createdAt: new Date().toISOString() }
  ],
  customers: [
    { id: '1', name: 'Elite Construction', phone: '9876543210', address: 'Tech Park, Sector 12', gstNumber: '27AAACE1234F1Z1', createdAt: new Date().toISOString() },
    { id: '2', name: 'Reliable Real Estate', phone: '9988776655', address: 'Main St, Mumbai', gstNumber: '27BBBE1234F1Z1', createdAt: new Date().toISOString() }
  ],
  materials: [
    { id: '1', name: 'Mild Steel Rods', category: 'Rods', unit: MaterialUnit.KG, rate: 65, stockQuantity: 500, minStockLevel: 100 },
    { id: '2', name: 'Aluminum Frame', category: 'Aluminum', unit: MaterialUnit.FT, rate: 120, stockQuantity: 200, minStockLevel: 50 },
    { id: '3', name: 'GI Square Pipe', category: 'Pipes', unit: MaterialUnit.PIECE, rate: 850, stockQuantity: 15, minStockLevel: 10 }
  ],
  invoices: [
    { id: 'inv_1', invoiceNumber: 'INV-2026-0001', customerId: '1', customerName: 'Elite Construction', items: [], subTotal: 15000, gstPercent: 18, discount: 0, totalAmount: 17700, paidAmount: 0, pendingAmount: 17700, status: PaymentStatus.PENDING, date: new Date().toISOString() },
    { id: 'inv_2', invoiceNumber: 'INV-2026-0002', customerId: '2', customerName: 'Reliable Real Estate', items: [], subTotal: 8000, gstPercent: 18, discount: 0, totalAmount: 9440, paidAmount: 2000, pendingAmount: 7440, status: PaymentStatus.PARTIAL, date: new Date().toISOString() },
    { id: 'inv_3', invoiceNumber: 'INV-2026-0003', customerId: '1', customerName: 'Elite Construction', items: [], subTotal: 25000, gstPercent: 18, discount: 0, totalAmount: 29500, paidAmount: 0, pendingAmount: 29500, status: PaymentStatus.PENDING, date: new Date().toISOString() },
    { id: 'inv_4', invoiceNumber: 'INV-2026-0004', customerId: '2', customerName: 'Reliable Real Estate', items: [], subTotal: 1200, gstPercent: 18, discount: 0, totalAmount: 1416, paidAmount: 0, pendingAmount: 1416, status: PaymentStatus.PENDING, date: new Date().toISOString() },
    { id: 'inv_5', invoiceNumber: 'INV-2026-0005', customerId: '1', customerName: 'Elite Construction', items: [], subTotal: 45000, gstPercent: 18, discount: 0, totalAmount: 53100, paidAmount: 10000, pendingAmount: 43100, status: PaymentStatus.PARTIAL, date: new Date().toISOString() },
    { id: 'inv_6', invoiceNumber: 'INV-2026-0006', customerId: '2', customerName: 'Reliable Real Estate', items: [], subTotal: 5000, gstPercent: 18, discount: 0, totalAmount: 5900, paidAmount: 0, pendingAmount: 5900, status: PaymentStatus.PENDING, date: new Date().toISOString() },
    { id: 'inv_7', invoiceNumber: 'INV-2026-0007', customerId: '1', customerName: 'Elite Construction', items: [], subTotal: 18000, gstPercent: 18, discount: 0, totalAmount: 21240, paidAmount: 0, pendingAmount: 21240, status: PaymentStatus.PENDING, date: new Date().toISOString() },
    { id: 'inv_8', invoiceNumber: 'INV-2026-0008', customerId: '2', customerName: 'Reliable Real Estate', items: [], subTotal: 3500, gstPercent: 18, discount: 0, totalAmount: 4130, paidAmount: 1500, pendingAmount: 2630, status: PaymentStatus.PARTIAL, date: new Date().toISOString() },
    { id: 'inv_9', invoiceNumber: 'INV-2026-0009', customerId: '1', customerName: 'Elite Construction', items: [], subTotal: 62000, gstPercent: 18, discount: 0, totalAmount: 73160, paidAmount: 0, pendingAmount: 73160, status: PaymentStatus.PENDING, date: new Date().toISOString() },
    { id: 'inv_10', invoiceNumber: 'INV-2026-0010', customerId: '2', customerName: 'Reliable Real Estate', items: [], subTotal: 9500, gstPercent: 18, discount: 0, totalAmount: 11210, paidAmount: 0, pendingAmount: 11210, status: PaymentStatus.PENDING, date: new Date().toISOString() }
  ],
  payments: [],
  expenses: [
    { id: '1', name: 'Welder Salary', category: 'Salary', amount: 1200, date: new Date().toISOString() },
    { id: '2', name: 'Electricity Bill', category: 'Utility', amount: 450, date: new Date().toISOString() }
  ],
  documents: []
};

const getDB = (): DB => {
  const data = localStorage.getItem(STORAGE_KEY);
  let db = data ? JSON.parse(data) : initialData;

  // Seed invoices if empty
  if (db.invoices.length === 0) {
    db.invoices = initialData.invoices;
    saveDB(db);
  }

  return db;
};

const saveDB = (db: DB) => {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
};

export const dbService = {
  getCustomers: () => getDB().customers,
  addCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => {
    const db = getDB();
    const newCustomer = { ...customer, id: Math.random().toString(36).substr(2, 9), createdAt: new Date().toISOString() };
    db.customers.push(newCustomer);
    saveDB(db);
    return newCustomer;
  },
  updateCustomer: (id: string, customer: Partial<Customer>) => {
    const db = getDB();
    db.customers = db.customers.map(c => c.id === id ? { ...c, ...customer } : c);
    saveDB(db);
  },
  deleteCustomer: (id: string) => {
    const db = getDB();
    db.customers = db.customers.filter(c => c.id !== id);
    saveDB(db);
  },

  getMaterials: () => getDB().materials,
  addMaterial: (material: Omit<Material, 'id'>) => {
    const db = getDB();
    const newMaterial = { ...material, id: Math.random().toString(36).substr(2, 9) };
    db.materials.push(newMaterial);
    saveDB(db);
    return newMaterial;
  },
  updateMaterial: (id: string, material: Partial<Material>) => {
    const db = getDB();
    db.materials = db.materials.map(m => m.id === id ? { ...m, ...material } : m);
    saveDB(db);
  },
  deleteMaterial: (id: string) => {
    const db = getDB();
    db.materials = db.materials.filter(m => m.id !== id);
    saveDB(db);
  },

  getInvoices: () => getDB().invoices,
  addInvoice: (invoice: Omit<Invoice, 'id' | 'invoiceNumber'>) => {
    const db = getDB();
    const invCount = db.invoices.length + 1;
    const invoiceNumber = `INV-${new Date().getFullYear()}-${invCount.toString().padStart(4, '0')}`;
    const newInvoice = { ...invoice, id: Math.random().toString(36).substr(2, 9), invoiceNumber };
    db.invoices.push(newInvoice);
    saveDB(db);
    return newInvoice;
  },
  updateInvoice: (id: string, updates: Partial<Invoice>) => {
    const db = getDB();
    db.invoices = db.invoices.map(inv => inv.id === id ? { ...inv, ...updates } : inv);
    saveDB(db);
  },

  getPayments: () => getDB().payments,
  addPayment: (payment: Omit<Payment, 'id'>) => {
    const db = getDB();
    const newPayment = { ...payment, id: Math.random().toString(36).substr(2, 9) };
    db.payments.push(newPayment);
    const inv = db.invoices.find(i => i.id === payment.invoiceId);
    if (inv) {
      inv.paidAmount += payment.amount;
      inv.pendingAmount = inv.totalAmount - inv.paidAmount;
      if (inv.pendingAmount <= 0) inv.status = PaymentStatus.PAID;
      else if (inv.paidAmount > 0) inv.status = PaymentStatus.PARTIAL;
    }
    saveDB(db);
    return newPayment;
  },

  getExpenses: () => getDB().expenses,
  addExpense: (expense: Omit<Expense, 'id'>) => {
    const db = getDB();
    const newExpense = { ...expense, id: Math.random().toString(36).substr(2, 9) };
    db.expenses.push(newExpense);
    saveDB(db);
    return newExpense;
  },
  deleteExpense: (id: string) => {
    const db = getDB();
    db.expenses = db.expenses.filter(e => e.id !== id);
    saveDB(db);
  },

  getDocuments: () => getDB().documents,
  addDocument: (doc: Omit<WorkshopDocument, 'id' | 'uploadDate'>) => {
    const db = getDB();
    const newDoc = { ...doc, id: Math.random().toString(36).substr(2, 9), uploadDate: new Date().toISOString() };
    db.documents.push(newDoc);
    saveDB(db);
    return newDoc;
  },
  deleteDocument: (id: string) => {
    const db = getDB();
    db.documents = db.documents.filter(d => d.id !== id);
    saveDB(db);
  }
};
