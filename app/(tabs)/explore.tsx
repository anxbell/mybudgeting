import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { useBudget } from '../../contexts/BudgetContext';

export default function ExploreScreen() {
  const { transactions, categories, banks, getMonthlyStats, monthlyBudgets } = useBudget();
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));

  const stats = getMonthlyStats(selectedMonth);
  const currentBudget = monthlyBudgets[selectedMonth];

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  // Get last 6 months for selector
  const getLastSixMonths = () => {
    const months = [];
    const today = new Date();
    for (let i = 0; i < 6; i++) {
      const date = new Date(today.getFullYear(), today.getMonth() - i, 1);
      months.push({
        value: date.toISOString().slice(0, 7),
        label: date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
      });
    }
    return months;
  };

  const months = getLastSixMonths();

  // Calculate top categories
  const topCategories = Object.entries(stats.transactionsByCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([categoryId, amount]) => ({
      category: categories.find(c => c.id === categoryId),
      amount,
      percentage: ((amount / (stats.totalExpenses + stats.totalDebits)) * 100) || 0,
    }));

  // Calculate spending per bank
  const bankSpending = Object.entries(stats.transactionsByBank)
    .sort(([, a], [, b]) => b - a)
    .map(([bankId, amount]) => ({
      bank: banks.find(b => b.id === bankId),
      spent: amount,
    }));

  // Budget utilization percentage
  const budgetUtilization = currentBudget 
    ? (stats.budgetSpent / currentBudget.budgetAmount) * 100 
    : 0;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Analytics</Text>
        <Text style={styles.subtitle}>Detailed insights</Text>
      </View>

      {/* Month Selector */}
      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false}
        style={styles.monthSelector}
        contentContainerStyle={styles.monthSelectorContent}
      >
        {months.map((month) => (
          <TouchableOpacity
            key={month.value}
            style={[
              styles.monthButton,
              selectedMonth === month.value && styles.monthButtonActive,
            ]}
            onPress={() => setSelectedMonth(month.value)}
          >
            <Text
              style={[
                styles.monthButtonText,
                selectedMonth === month.value && styles.monthButtonTextActive,
              ]}
            >
              {month.label}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Budget Status Card */}
      {currentBudget && (
        <View style={styles.budgetStatusCard}>
          <Text style={styles.cardTitle}>Budget Status</Text>
          <View style={styles.budgetProgress}>
            <View style={styles.budgetProgressBar}>
              <View 
                style={[
                  styles.budgetProgressFill,
                  { 
                    width: `${Math.min(budgetUtilization, 100)}%`,
                    backgroundColor: budgetUtilization > 100 ? '#F44336' : budgetUtilization > 80 ? '#FF9800' : '#4CAF50'
                  }
                ]} 
              />
            </View>
            <Text style={styles.budgetProgressText}>
              {budgetUtilization.toFixed(1)}% used
            </Text>
          </View>
          <View style={styles.budgetStatsRow}>
            <View style={styles.budgetStatItem}>
              <Text style={styles.budgetStatLabel}>Budget</Text>
              <Text style={styles.budgetStatValue}>{formatCurrency(currentBudget.budgetAmount)}</Text>
            </View>
            <View style={styles.budgetStatItem}>
              <Text style={styles.budgetStatLabel}>Spent</Text>
              <Text style={styles.budgetStatValue}>{formatCurrency(stats.budgetSpent)}</Text>
            </View>
            <View style={styles.budgetStatItem}>
              <Text style={styles.budgetStatLabel}>Remaining</Text>
              <Text style={[
                styles.budgetStatValue,
                (currentBudget.budgetAmount - stats.budgetSpent) < 0 && styles.negativeValue
              ]}>
                {formatCurrency(currentBudget.budgetAmount - stats.budgetSpent)}
              </Text>
            </View>
          </View>
        </View>
      )}

      {/* Summary Card */}
      <View style={styles.summaryCard}>
        <Text style={styles.cardTitle}>Monthly Summary</Text>
        <View style={styles.summaryRow}>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Income</Text>
            <Text style={[styles.summaryValue, styles.incomeText]}>
              {formatCurrency(stats.totalIncome)}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Expenses</Text>
            <Text style={[styles.summaryValue, styles.expenseText]}>
              {formatCurrency(stats.totalExpenses)}
            </Text>
          </View>
          <View style={styles.summaryItem}>
            <Text style={styles.summaryLabel}>Debits</Text>
            <Text style={[styles.summaryValue, styles.debitText]}>
              {formatCurrency(stats.totalDebits)}
            </Text>
          </View>
        </View>
        <View style={styles.balanceRow}>
          <Text style={styles.balanceLabel}>Net Balance</Text>
          <Text
            style={[
              styles.balanceValue,
              stats.balance >= 0 ? styles.positiveBalance : styles.negativeBalance,
            ]}
          >
            {formatCurrency(stats.balance)}
          </Text>
        </View>
      </View>

      {/* Top Categories */}
      {topCategories.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.cardTitle}>Top 5 Categories</Text>
          {topCategories.map((item, index) => (
            <View key={item.category?.id || index} style={styles.rankItem}>
              <View style={styles.rankLeft}>
                <View style={styles.rankNumber}>
                  <Text style={styles.rankNumberText}>{index + 1}</Text>
                </View>
                <Text style={styles.rankIcon}>{item.category?.icon || '📦'}</Text>
                <View style={styles.rankInfo}>
                  <Text style={styles.rankName}>{item.category?.name || 'Uncategorized'}</Text>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${item.percentage}%`,
                          backgroundColor: item.category?.color || '#ccc',
                        },
                      ]}
                    />
                  </View>
                </View>
              </View>
              <View style={styles.rankRight}>
                <Text style={styles.rankAmount}>{formatCurrency(item.amount)}</Text>
                <Text style={styles.rankPercentage}>{item.percentage.toFixed(1)}%</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Bank Activity */}
      {bankSpending.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.cardTitle}>Spending by Bank</Text>
          {bankSpending.map((item, index) => (
            <View key={item.bank?.id || index} style={styles.bankItem}>
              <View style={styles.bankLeft}>
                <View
                  style={[
                    styles.bankIndicator,
                    { backgroundColor: '#F5D6D6' },
                  ]}
                />
                <View>
                  <Text style={styles.bankName}>{item.bank?.name || 'Unknown Bank'}</Text>
                  <Text style={styles.bankBalance}>
                    Balance: {formatCurrency(item.bank?.balance || 0)}
                  </Text>
                </View>
              </View>
              <View style={styles.bankRight}>
                <Text style={styles.bankSpent}>-{formatCurrency(item.spent)}</Text>
                <Text style={styles.bankSpentLabel}>spent this month</Text>
              </View>
            </View>
          ))}
        </View>
      )}

      {/* Statistics */}
      {transactions.length > 0 && (
        <View style={styles.section}>
          <Text style={styles.cardTitle}>Statistics</Text>
          <View style={styles.statsGrid}>
            <View style={styles.statBox}>
              <Text style={styles.statBoxLabel}>Total Transactions</Text>
              <Text style={styles.statBoxValue}>
                {transactions.filter(t => t.date.startsWith(selectedMonth)).length}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statBoxLabel}>Avg Expense</Text>
              <Text style={styles.statBoxValue}>
                {formatCurrency(
                  (stats.totalExpenses + stats.totalDebits) /
                    Math.max(
                      transactions.filter(
                        t => (t.type === 'expense' || t.type === 'debit') && t.date.startsWith(selectedMonth)
                      ).length,
                      1
                    )
                )}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statBoxLabel}>Largest Expense</Text>
              <Text style={styles.statBoxValue}>
                {formatCurrency(
                  Math.max(
                    ...transactions
                      .filter(t => (t.type === 'expense' || t.type === 'debit') && t.date.startsWith(selectedMonth))
                      .map(t => t.amount),
                    0
                  )
                )}
              </Text>
            </View>
            <View style={styles.statBox}>
              <Text style={styles.statBoxLabel}>Budget Transactions</Text>
              <Text style={styles.statBoxValue}>
                {transactions.filter(t => t.date.startsWith(selectedMonth) && t.affectsBudget).length}
              </Text>
            </View>
          </View>
        </View>
      )}

      {transactions.length === 0 && (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>📊</Text>
          <Text style={styles.emptyStateTitle}>No data to analyze</Text>
          <Text style={styles.emptyStateText}>
            Add transactions to see detailed statistics
          </Text>
        </View>
      )}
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
    backgroundColor: '#E09797',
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
  monthSelector: {
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8D4D4',
  },
  monthSelectorContent: {
    padding: 16,
    gap: 8,
  },
  monthButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#D4C4C4',
  },
  monthButtonActive: {
    backgroundColor: '#E09797',
    borderColor: '#E09797',
  },
  monthButtonText: {
    fontSize: 14,
    color: '#8B7373',
  },
  monthButtonTextActive: {
    color: '#FFF',
    fontWeight: '600',
  },
  budgetStatusCard: {
    backgroundColor: '#FFF',
    margin: 16,
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E8D4D4',
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#6B5353',
  },
  budgetProgress: {
    marginBottom: 16,
  },
  budgetProgressBar: {
    height: 12,
    backgroundColor: '#F0E6E6',
    borderRadius: 6,
    overflow: 'hidden',
    marginBottom: 8,
  },
  budgetProgressFill: {
    height: '100%',
    borderRadius: 6,
  },
  budgetProgressText: {
    fontSize: 14,
    color: '#8B7373',
    textAlign: 'center',
  },
  budgetStatsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  budgetStatItem: {
    alignItems: 'center',
  },
  budgetStatLabel: {
    fontSize: 12,
    color: '#8B7373',
    marginBottom: 4,
  },
  budgetStatValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B5353',
  },
  negativeValue: {
    color: '#C97373',
  },
  summaryCard: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 20,
    borderRadius: 16,
    elevation: 2,
    borderWidth: 1,
    borderColor: '#E8D4D4',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  summaryItem: {
    flex: 1,
    alignItems: 'center',
  },
  summaryLabel: {
    fontSize: 12,
    color: '#8B7373',
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  incomeText: {
    color: '#6B8B6B',
  },
  expenseText: {
    color: '#C97373',
  },
  debitText: {
    color: '#D4C4A5',
  },
  balanceRow: {
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F0E6E6',
    alignItems: 'center',
  },
  balanceLabel: {
    fontSize: 14,
    color: '#8B7373',
    marginBottom: 4,
  },
  balanceValue: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  positiveBalance: {
    color: '#6B8B6B',
  },
  negativeBalance: {
    color: '#C97373',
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
  rankItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  rankLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rankNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#E09797',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  rankNumberText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  rankIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  rankInfo: {
    flex: 1,
  },
  rankName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
    color: '#6B5353',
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
  rankRight: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  rankAmount: {
    fontSize: 14,
    fontWeight: '600',
    color: '#6B5353',
  },
  rankPercentage: {
    fontSize: 12,
    color: '#8B7373',
    marginTop: 2,
  },
  bankItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
      paddingVertical: 12,
      borderBottomWidth: 1,
    borderBottomColor: '#F0E6E6',
  },
  bankLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  bankIndicator: {
    width: 12,
    height: 12,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: '#F5D6D6'
  },
  bankName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6B5353',
  },
  bankBalance: {
    fontSize: 12,
    color: '#8B7373',
    marginTop: 2,
  },
  bankRight: {
    alignItems: 'flex-end',
  },
  bankSpent: {
    fontSize: 14,
    fontWeight: '600',
    color: '#C97373',
  },
  bankSpentLabel: {
    fontSize: 10,
      color: '#8B7373',
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  statBox: {
    flex: 1,
    minWidth: '45%',
    padding: 16,
    backgroundColor: '#FDF6F6',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E8D4D4',
  },
  statBoxLabel: {
    fontSize: 12,
    color: '#8B7373',
    marginBottom: 8,
  },
  statBoxValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#6B5353',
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
});