import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Modal, Alert } from 'react-native';
import { useBudget } from '../../contexts/BudgetContext';
import { Link } from 'expo-router';

// npx expo start --clear
export default function DashboardScreen() {
  const { transactions, categories, banks, getMonthlyStats, monthlyBudgets, setMonthlyBudget } = useBudget();
  const [selectedMonth] = useState(new Date().toISOString().slice(0, 7));
  //  [selectedMonth, setSelectedMonth] 
  const [showBudgetModal, setShowBudgetModal] = useState(false);
  const [budgetInput, setBudgetInput] = useState('');

  const stats = getMonthlyStats(selectedMonth);
  const currentBudget = monthlyBudgets[selectedMonth];
  const budgetRemaining = currentBudget ? currentBudget.budgetAmount - stats.budgetSpent : 0;

  // const getCategoryName = (id: string) => {
  //   return categories.find(c => c.id === id)?.name || 'Uncategorized';
  // };

  const getBankName = (id: string) => {
    return banks.find(b => b.id === id)?.name || 'Unknown Bank';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const handleSetBudget = () => {
    const amount = parseFloat(budgetInput);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid budget amount');
      return;
    }
    setMonthlyBudget(selectedMonth, amount);
    setShowBudgetModal(false);
    setBudgetInput('');
    Alert.alert('Success', 'Monthly budget updated');
  };

  const recentTransactions = transactions
    .filter(t => t.date.startsWith(selectedMonth))
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 5);

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>My Budget</Text>
        <Text style={styles.subtitle}>{new Date(selectedMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</Text>
      </View>

      {/* Main Budget Card - REMAINING is the hero */}
      <TouchableOpacity 
        style={styles.budgetCard}
        onPress={() => {
          setBudgetInput(currentBudget?.budgetAmount.toString() || '');
          setShowBudgetModal(true);
        }}
      >
        <Text style={styles.budgetCardTitle}>Remaining Budget</Text>
        <Text style={[
          styles.remainingValue,
          budgetRemaining < 0 && styles.negativeRemaining
        ]}>
          {currentBudget ? formatCurrency(budgetRemaining) : 'Tap to set budget'}
        </Text>
        
        {currentBudget && (
          <View style={styles.budgetSubInfo}>
            <View style={styles.budgetSubItem}>
              <Text style={styles.budgetSubLabel}>Spent</Text>
              <Text style={styles.budgetSubValue}>{formatCurrency(stats.budgetSpent)}</Text>
            </View>
            <View style={styles.budgetDivider} />
            <View style={styles.budgetSubItem}>
              <Text style={styles.budgetSubLabel}>Budget</Text>
              <Text style={styles.budgetSubValue}>{formatCurrency(currentBudget.budgetAmount)}</Text>
            </View>
          </View>
        )}
        
        <Text style={styles.tapHint}>Tap to edit budget</Text>
      </TouchableOpacity>

      {/* Quick Stats */}
      <View style={styles.statsContainer}>
        <View style={[styles.statCard, styles.incomeCard]}>
          <Text style={styles.statLabel}>Income</Text>
          <Text style={styles.statValue}>{formatCurrency(stats.totalIncome)}</Text>
        </View>
        
        <View style={[styles.statCard, styles.expenseCard]}>
          <Text style={styles.statLabel}>Expenses</Text>
          <Text style={styles.statValue}>{formatCurrency(stats.totalExpenses)}</Text>
        </View>

        <View style={[styles.statCard, styles.debitCard]}>
          <Text style={styles.statLabel}>Debits</Text>
          <Text style={styles.statValue}>{formatCurrency(stats.totalDebits)}</Text>
        </View>
      </View>

      {/* Add Transaction Button */}
      <Link href="/add-transaction" asChild>
        <TouchableOpacity style={styles.addButton}>
          <Text style={styles.addButtonText}>+ Add Transaction</Text>
        </TouchableOpacity>
      </Link>

      {/* Spending by Category */}
      {Object.keys(stats.transactionsByCategory).length > 0 && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Spending by Category</Text>
          {Object.entries(stats.transactionsByCategory)
            .sort(([, a], [, b]) => b - a)
            .slice(0, 5)
            .map(([categoryId, amount]) => {
              const category = categories.find(c => c.id === categoryId);
              const total = stats.totalExpenses + stats.totalDebits;
              const percentage = total > 0 ? (amount / total) * 100 : 0;
              
              return (
                <View key={categoryId} style={styles.categoryItem}>
                  <View style={styles.categoryInfo}>
                    <Text style={styles.categoryIcon}>{category?.icon || '📦'}</Text>
                    <View style={styles.categoryDetails}>
                      <Text style={styles.categoryName}>{category?.name || 'Uncategorized'}</Text>
                      <View style={styles.progressBar}>
                        <View 
                          style={[
                            styles.progressFill, 
                            { width: `${percentage}%`, backgroundColor: category?.color || '#D4A5A5' }
                          ]} 
                        />
                      </View>
                    </View>
                  </View>
                  <View style={styles.categoryAmount}>
                    <Text style={styles.categoryAmountText}>{formatCurrency(amount)}</Text>
                    <Text style={styles.categoryPercentage}>{percentage.toFixed(1)}%</Text>
                  </View>
                </View>
              );
            })}
        </View>
      )}

      {/* Recent Transactions */}
      {recentTransactions.length > 0 && (
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Transactions</Text>
            <Link href="/transactions" asChild>
              <TouchableOpacity>
                <Text style={styles.seeAllText}>View all</Text>
              </TouchableOpacity>
            </Link>
          </View>
          {recentTransactions.map((transaction) => (
            <View key={transaction.id} style={styles.transactionItem}>
              <View style={styles.transactionLeft}>
                <Text style={styles.transactionIcon}>
                  {categories.find(c => c.id === transaction.categoryId)?.icon || '📦'}
                </Text>
                <View>
                  <Text style={styles.transactionTitle}>{transaction.title}</Text>
                  <Text style={styles.transactionBank}>
                    {getBankName(transaction.bankId)} • {new Date(transaction.date).toLocaleDateString('en-US')}
                  </Text>
                  {!transaction.affectsBudget && (
                    <Text style={styles.noBudgetTag}>Not in budget</Text>
                  )}
                </View>
              </View>
              <Text style={[
                styles.transactionAmount,
                transaction.type === 'income' ? styles.incomeAmount : styles.expenseAmount
              ]}>
                {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {transactions.length === 0 && (
        <View style={styles.emptyState}>
          {/* <Text style={styles.emptyStateIcon}></Text> */}
          <Text style={styles.emptyStateTitle}>No transactions yet</Text>
          <Text style={styles.emptyStateText}>Start by adding your first transaction</Text>
        </View>
      )}

      {/* Budget Modal */}
      <Modal visible={showBudgetModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Set Monthly Budget 💰</Text>
            <Text style={styles.modalSubtitle}>
              {new Date(selectedMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </Text>
            <View style={styles.amountInputContainer}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput
                style={styles.amountInput}
                value={budgetInput}
                onChangeText={setBudgetInput}
                keyboardType="decimal-pad"
                placeholder="0.00"
                autoFocus
              />
            </View>
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  setShowBudgetModal(false);
                  setBudgetInput('');
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleSetBudget}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextConfirm]}>
                  Set Budget
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FDF6F6',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#e09797ff',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
    marginTop: 4,
  },
  budgetCard: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 24,
    backgroundColor: '#FFF',
    borderRadius: 20,
    elevation: 3,
    shadowColor: '#9B6B6B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#E8D4D4',
  },
  budgetCardTitle: {
    fontSize: 16,
    color: '#8B7373',
    marginBottom: 8,
    fontWeight: '600',
  },
  remainingValue: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#9B6B6B',
    marginBottom: 16,
  },
  negativeRemaining: {
    color: '#C97373',
  },
  budgetSubInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FDF6F6',
    borderRadius: 12,
    padding: 12,
    width: '100%',
  },
  budgetSubItem: {
    flex: 1,
    alignItems: 'center',
  },
  budgetDivider: {
    width: 1,
    height: 30,
    backgroundColor: '#D4C4C4',
  },
  budgetSubLabel: {
    fontSize: 12,
    color: '#8B7373',
    marginBottom: 4,
  },
  budgetSubValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B5353',
  },
  tapHint: {
    fontSize: 12,
    color: '#B89999',
    marginTop: 12,
  },
  statsContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 12,
  },
  statCard: {
    flex: 1,
    padding: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  incomeCard: {
    backgroundColor: '#B8D4B8',
  },
  expenseCard: {
    backgroundColor: '#D4A5A5',
  },
  debitCard: {
    backgroundColor: '#D4C4A5',
  },
  statLabel: {
    fontSize: 12,
    color: '#555',
    fontWeight: '600',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  addButton: {
    marginHorizontal: 16,
    marginBottom: 12,
    padding: 16,
    backgroundColor: '#9B6B6B',
    borderRadius: 16,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 16,
    borderRadius: 16,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#E8D4D4',
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#6B5353',
  },
  seeAllText: {
    color: '#9B6B6B',
    fontSize: 14,
    fontWeight: '600',
  },
  categoryItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  categoryInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  categoryIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  categoryDetails: {
    flex: 1,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
    color: '#555',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#F0E6E6',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  categoryAmount: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  categoryAmountText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B5353',
  },
  categoryPercentage: {
    fontSize: 12,
    color: '#8B7373',
    marginTop: 2,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#F0E6E6',
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  transactionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#555',
  },
  transactionBank: {
    fontSize: 12,
    color: '#8B7373',
    marginTop: 2,
  },
  noBudgetTag: {
    fontSize: 10,
    color: '#D4C4A5',
    marginTop: 2,
    fontWeight: '600',
  },
  transactionAmount: {
    fontSize: 16,
    fontWeight: '600',
  },
  incomeAmount: {
    color: '#6B8B6B',
  },
  expenseAmount: {
    color: '#C97373',
  },
  emptyState: {
    alignItems: 'center',
    padding: 40,
  },
  emptyStateIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyStateTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
    color: '#6B5353',
  },
  emptyStateText: {
    fontSize: 14,
    color: '#8B7373',
    textAlign: 'center',
  },
  modalContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(107, 83, 83, 0.5)',
  },
  modalContent: {
    width: '80%',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 24,
    borderWidth: 2,
    borderColor: '#E8D4D4',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 4,
    color: '#6B5353',
  },
  modalSubtitle: {
    fontSize: 14,
    color: '#8B7373',
    marginBottom: 20,
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D4C4C4',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 20,
    backgroundColor: '#FDF6F6',
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: '600',
    color: '#9B6B6B',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    padding: 12,
    color: '#6B5353',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  modalButton: {
    flex: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalButtonCancel: {
    backgroundColor: '#F0E6E6',
  },
  modalButtonConfirm: {
    backgroundColor: '#9B6B6B',
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B5353',
  },
  modalButtonTextConfirm: {
    color: '#FFF',
  },
});
