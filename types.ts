export type TransactionType = 'expense' | 'income' | 'debit';

export type PaymentMethod = 'physical_card' | 'apple_pay' | 'google_pay' | 'cash' | 'bank_transfer' | 'other';

export interface Bank {
  id: string;
  name: string;
  balance: number; 
}

export interface Category {
  id: string;
  name: string;
  icon?: string;
  color?: string;
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  date: string; 
  bankId: string;
  categoryId: string;
  paymentMethod: PaymentMethod;
  title: string; 
  description?: string;
  affectsBudget: boolean; 
  createdAt: string;
}

export interface FilterOptions {
  bankId?: string;
  categoryId?: string;
  paymentMethod?: PaymentMethod;
  startDate?: string;
  endDate?: string;
  type?: TransactionType;
}

export interface MonthlyBudget {
  month: string; 
  budgetAmount: number;
  spent: number; 
  remaining: number; 
}

export interface MonthlyStats {
  totalIncome: number;
  totalExpenses: number;
  totalDebits: number; 
  budgetSpent: number; 
  balance: number;
  transactionsByCategory: Record<string, number>;
  transactionsByBank: Record<string, number>;
}