import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Bank, Category, Transaction, FilterOptions, MonthlyStats, MonthlyBudget } from '../types';

interface BudgetContextType {
  banks: Bank[];
  categories: Category[];
  transactions: Transaction[];
  monthlyBudgets: Record<string, MonthlyBudget>;
  addBank: (bank: Omit<Bank, 'id'>) => void;
  updateBank: (id: string, bank: Partial<Bank>) => void;
  deleteBank: (id: string) => void;
  addCategory: (category: Omit<Category, 'id'>) => void;
  updateCategory: (id: string, category: Partial<Category>) => void;
  deleteCategory: (id: string) => void;
  addTransaction: (transaction: Omit<Transaction, 'id' | 'createdAt'>) => void;
  updateTransaction: (id: string, transaction: Partial<Transaction>) => void;
  deleteTransaction: (id: string) => void;
  setMonthlyBudget: (month: string, amount: number) => void;
  getFilteredTransactions: (filters: FilterOptions) => Transaction[];
  getMonthlyStats: (month: string) => MonthlyStats;
  getBankBalance: (bankId: string) => number;
}

const BudgetContext = createContext<BudgetContextType | undefined>(undefined);

const DEFAULT_BANKS: Bank[] = [
  { id: '1', name: 'Chase Bank', balance: 0 },
  { id: '2', name: 'Banco Cuscatlan', balance: 0 },
  { id: '3', name: 'BA Credit Card', balance: 0 },
];

const DEFAULT_CATEGORIES: Category[] = [
  { id: '1', name: 'Food', icon: '🍔', color: '#D4A5A5' },
  { id: '2', name: 'Transportation', icon: '🚗', color: '#B8D4B8' },
  { id: '3', name: 'Entertainment', icon: '🎮', color: '#A5C4D4' },
  { id: '4', name: 'Utilities', icon: '💡', color: '#D4C4A5' },
  { id: '5', name: 'Health', icon: '🏥', color: '#C9A5D4' },
  { id: '6', name: 'Education', icon: '📚', color: '#D4B8A5' },
  { id: '7', name: 'Shopping', icon: '🛍️', color: '#E8B4B4' },
  { id: '8', name: 'Beauty', icon: '💄', color: '#D4A5C4' },
  { id: '9', name: 'Other', icon: '📦', color: '#B8B8B8' },
];

export const BudgetProvider = ({ children }: { children: ReactNode }) => {
  const [banks, setBanks] = useState<Bank[]>(DEFAULT_BANKS);
  const [categories, setCategories] = useState<Category[]>(DEFAULT_CATEGORIES);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [monthlyBudgets, setMonthlyBudgets] = useState<Record<string, MonthlyBudget>>({});

  // Bank operations
  const addBank = (bank: Omit<Bank, 'id'>) => {
    const newBank = { ...bank, id: Date.now().toString() };
    setBanks([...banks, newBank]);
  };

  const updateBank = (id: string, updatedData: Partial<Bank>) => {
    setBanks(banks.map(b => b.id === id ? { ...b, ...updatedData } : b));
  };

  const deleteBank = (id: string) => {
    setBanks(banks.filter(b => b.id !== id));
  };

  // Category operations
  const addCategory = (category: Omit<Category, 'id'>) => {
    const newCategory = { ...category, id: Date.now().toString() };
    setCategories([...categories, newCategory]);
  };

  const updateCategory = (id: string, updatedData: Partial<Category>) => {
    setCategories(categories.map(c => c.id === id ? { ...c, ...updatedData } : c));
  };

  const deleteCategory = (id: string) => {
    setCategories(categories.filter(c => c.id !== id));
  };

  // Transaction operations
  const addTransaction = (transaction: Omit<Transaction, 'id' | 'createdAt'>) => {
    const newTransaction = {
      ...transaction,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
    };
    
    setTransactions([...transactions, newTransaction]);

    // Update bank balance
    const bank = banks.find(b => b.id === transaction.bankId);
    if (bank) {
      let newBalance = bank.balance;
      if (transaction.type === 'income') {
        newBalance += transaction.amount;
      } else if (transaction.type === 'expense' || transaction.type === 'debit') {
        newBalance -= transaction.amount;
      }
      updateBank(transaction.bankId, { balance: newBalance });
    }
  };

  const updateTransaction = (id: string, updatedData: Partial<Transaction>) => {
    const oldTransaction = transactions.find(t => t.id === id);
    setTransactions(transactions.map(t => 
      t.id === id ? { ...t, ...updatedData } : t
    ));

    //recalculate bank balances if amount or bank changed
    if (oldTransaction && (updatedData.amount || updatedData.bankId || updatedData.type)) {
      //revert old transaction effect
      const oldBank = banks.find(b => b.id === oldTransaction.bankId);
      if (oldBank) {
        let revertedBalance = oldBank.balance;
        if (oldTransaction.type === 'income') {
          revertedBalance -= oldTransaction.amount;
        } else {
          revertedBalance += oldTransaction.amount;
        }
        updateBank(oldTransaction.bankId, { balance: revertedBalance });
      }

      // Apply new transaction effect
      const newTransaction = { ...oldTransaction, ...updatedData };
      const newBank = banks.find(b => b.id === newTransaction.bankId);
      if (newBank) {
        let newBalance = newBank.balance;
        if (newTransaction.type === 'income') {
          newBalance += newTransaction.amount;
        } else {
          newBalance -= newTransaction.amount;
        }
        updateBank(newTransaction.bankId, { balance: newBalance });
      }
    }
  };

  const deleteTransaction = (id: string) => {
    const transaction = transactions.find(t => t.id === id);
    setTransactions(transactions.filter(t => t.id !== id));

    // Revert the bank balance
    if (transaction) {
      const bank = banks.find(b => b.id === transaction.bankId);
      if (bank) {
        let newBalance = bank.balance;
        if (transaction.type === 'income') {
          newBalance -= transaction.amount;
        } else {
          newBalance += transaction.amount;
        }
        updateBank(transaction.bankId, { balance: newBalance });
      }
    }
  };

  // Budget (operations)
  const setMonthlyBudget = (month: string, amount: number) => {
    const stats = getMonthlyStats(month);
    setMonthlyBudgets({
      ...monthlyBudgets,
      [month]: {
        month,
        budgetAmount: amount,
        spent: stats.budgetSpent,
        remaining: amount - stats.budgetSpent,
      },
    });
  };

  const getFilteredTransactions = (filters: FilterOptions): Transaction[] => {
    return transactions.filter(transaction => {
      if (filters.bankId && transaction.bankId !== filters.bankId) return false;
      if (filters.categoryId && transaction.categoryId !== filters.categoryId) return false;
      if (filters.paymentMethod && transaction.paymentMethod !== filters.paymentMethod) return false;
      if (filters.type && transaction.type !== filters.type) return false;
      if (filters.startDate && transaction.date < filters.startDate) return false;
      if (filters.endDate && transaction.date > filters.endDate) return false;
      return true;
    });
  };

  const getMonthlyStats = (month: string): MonthlyStats => {
    const monthTransactions = transactions.filter(t => t.date.startsWith(month));
    
    const totalIncome = monthTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalExpenses = monthTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const totalDebits = monthTransactions
      .filter(t => t.type === 'debit')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const budgetSpent = monthTransactions
      .filter(t => (t.type === 'expense' || t.type === 'debit') && t.affectsBudget)
      .reduce((sum, t) => sum + t.amount, 0);
    
    const transactionsByCategory: Record<string, number> = {};
    const transactionsByBank: Record<string, number> = {};
    
    monthTransactions.forEach(t => {
      if (t.type === 'expense' || t.type === 'debit') {
        transactionsByCategory[t.categoryId] = (transactionsByCategory[t.categoryId] || 0) + t.amount;
      }
      transactionsByBank[t.bankId] = (transactionsByBank[t.bankId] || 0) + t.amount;
    });
    
    return {
      totalIncome,
      totalExpenses,
      totalDebits,
      budgetSpent,
      balance: totalIncome - totalExpenses - totalDebits,
      transactionsByCategory,
      transactionsByBank,
    };
  };

  const getBankBalance = (bankId: string): number => {
    const bank = banks.find(b => b.id === bankId);
    return bank?.balance || 0;
  };

  return (
    <BudgetContext.Provider
      value={{
        banks,
        categories,
        transactions,
        monthlyBudgets,
        addBank,
        updateBank,
        deleteBank,
        addCategory,
        updateCategory,
        deleteCategory,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        setMonthlyBudget,
        getFilteredTransactions,
        getMonthlyStats,
        getBankBalance,
      }}
    >
      {children}
    </BudgetContext.Provider>
  );
};

export const useBudget = () => {
  const context = useContext(BudgetContext);
  if (!context) {
    throw new Error('useBudget must be used within BudgetProvider');
  }
  return context;
};