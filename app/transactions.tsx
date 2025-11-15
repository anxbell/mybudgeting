import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Modal,
  Alert,
  TextInput,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useBudget } from '../contexts/BudgetContext';
import { FilterOptions, TransactionType, Transaction } from '../types';

// const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
//   { value: 'physical_card', label: 'Physical Card' },
//   { value: 'apple_pay', label: 'Apple Pay' },
//   { value: 'google_pay', label: 'Google Pay' },
//   { value: 'cash', label: 'Cash' },
//   { value: 'bank_transfer', label: 'Bank Transfer' },
//   { value: 'other', label: 'Other' },
// ];

export default function TransactionsScreen() {
  const router = useRouter();
  const { categories, banks, getFilteredTransactions, deleteTransaction, updateTransaction } = useBudget();
//  {} transactions
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState<FilterOptions>({});
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<Transaction | null>(null);

  // Edit form state
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editType, setEditType] = useState<TransactionType>('expense');
  const [editBankId, setEditBankId] = useState('');
  const [editCategoryId, setEditCategoryId] = useState('');
  const [editAffectsBudget, setEditAffectsBudget] = useState(true);

  const filteredTransactions = getFilteredTransactions(filters)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getCategoryName = (id: string) => {
    return categories.find(c => c.id === id)?.name || 'Uncategorized';
  };

  const getBankName = (id: string) => {
    return banks.find(b => b.id === id)?.name || 'Unknown Bank';
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };
  // Opens the modal for the transaction, editing fields
  const openEditModal = (transaction: Transaction) => {
    setEditingTransaction(transaction);
    setEditTitle(transaction.title);
    setEditAmount(transaction.amount.toString());
    setEditType(transaction.type);
    setEditBankId(transaction.bankId);
    setEditCategoryId(transaction.categoryId);
    setEditAffectsBudget(transaction.affectsBudget);
    setShowEditModal(true);
  };

  // Update transaction handler

  const handleUpdate = () => {
    if (!editTitle.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    const amount = parseFloat(editAmount);
    if (isNaN(amount) || amount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    if (!editBankId || !editCategoryId) {
      Alert.alert('Error', 'Please select a bank and category');
      return;
    }

    if (editingTransaction) {
      updateTransaction(editingTransaction.id, {
        title: editTitle,
        amount,
        type: editType,
        bankId: editBankId,
        categoryId: editCategoryId,
        affectsBudget: editAffectsBudget,
      });
      setShowEditModal(false);
      setEditingTransaction(null);
      Alert.alert('Success', 'Transaction updated');
    }
  };
  // Delete transaction handler
  const handleDelete = (id: string) => {
    Alert.alert(
      'Delete Transaction',
      'Are you sure you want to delete this transaction?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteTransaction(id);
            Alert.alert('Success', 'Transaction deleted');
          },
        },
      ]
    );
  };
  // Clear all filters
  const clearFilters = () => {
    setFilters({});
    setShowFilters(false);
  };
// Screen for transaction
  const renderTransaction = ({ item }: { item: Transaction }) => (
    <TouchableOpacity
      style={styles.transactionItem}
      onPress={() => openEditModal(item)}
      onLongPress={() => handleDelete(item.id)}
    >
      <View style={styles.transactionLeft}>
        <Text style={styles.transactionIcon}>
          {categories.find(c => c.id === item.categoryId)?.icon || '📦'}
        </Text>
        <View style={styles.transactionInfo}>
          <Text style={styles.transactionTitle}>{item.title}</Text>
          <Text style={styles.transactionCategory}>
            {getCategoryName(item.categoryId)}
          </Text>
          <Text style={styles.transactionDetails}>
            {getBankName(item.bankId)} • {new Date(item.date).toLocaleDateString('en-US')}
          </Text>
          {!item.affectsBudget && (
            <Text style={styles.noBudgetTag}>Not in budget</Text>
          )}
        </View>
      </View>
      <View style={styles.transactionRight}>
        <Text
          style={[
            styles.transactionAmount,
            item.type === 'income' ? styles.incomeAmount : styles.expenseAmount,
          ]}
        >
          {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
        </Text>
        <Text style={styles.transactionType}>
          {item.type === 'income' ? 'Income' : item.type === 'debit' ? 'Debit' : 'Expense'}
        </Text>
      </View>
    </TouchableOpacity>
  );

  const activeFilterCount = Object.values(filters).filter(v => v !== undefined).length;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Transactions</Text>
        <Text style={styles.subtitle}>{filteredTransactions.length} records • Tap to edit</Text>
      </View>

      <View style={styles.filterBar}>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowFilters(true)}
        >
          <Text style={styles.filterButtonText}>
            🔍 Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
          </Text>
        </TouchableOpacity>
        {activeFilterCount > 0 && (
          <TouchableOpacity onPress={clearFilters}>
            <Text style={styles.clearFiltersText}>Clear</Text>
          </TouchableOpacity>
        )}
      </View>

      {filteredTransactions.length > 0 ? (
        <FlatList
          data={filteredTransactions}
          renderItem={renderTransaction}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.list}
        />
      ) : (
        <View style={styles.emptyState}>
          <Text style={styles.emptyStateIcon}>📊</Text>
          <Text style={styles.emptyStateTitle}>No transactions</Text>
          <Text style={styles.emptyStateText}>
            {activeFilterCount > 0
              ? 'No transactions found with the applied filters'
              : 'Add your first transaction to get started'}
          </Text>
        </View>
      )}

      {/* Filter Modal */}
      <Modal visible={showFilters} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.filterModalContent}>
            <Text style={styles.modalTitle}>Filter Transactions</Text>

            {/* Type Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Type</Text>
              <View style={styles.chipContainer}>
                <TouchableOpacity
                  style={[styles.chip, !filters.type && styles.chipActive]}
                  onPress={() => setFilters({ ...filters, type: undefined })}
                >
                  <Text style={[styles.chipText, !filters.type && styles.chipTextActive]}>
                    All
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.chip, filters.type === 'expense' && styles.chipActive]}
                  onPress={() => setFilters({ ...filters, type: 'expense' })}
                >
                  <Text style={[styles.chipText, filters.type === 'expense' && styles.chipTextActive]}>
                    Expenses
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.chip, filters.type === 'income' && styles.chipActive]}
                  onPress={() => setFilters({ ...filters, type: 'income' })}
                >
                  <Text style={[styles.chipText, filters.type === 'income' && styles.chipTextActive]}>
                    Income
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.chip, filters.type === 'debit' && styles.chipActive]}
                  onPress={() => setFilters({ ...filters, type: 'debit' })}
                >
                  <Text style={[styles.chipText, filters.type === 'debit' && styles.chipTextActive]}>
                    Debits
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {/* Bank Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Bank</Text>
              <View style={styles.chipContainer}>
                <TouchableOpacity
                  style={[styles.chip, !filters.bankId && styles.chipActive]}
                  onPress={() => setFilters({ ...filters, bankId: undefined })}
                >
                  <Text style={[styles.chipText, !filters.bankId && styles.chipTextActive]}>
                    All
                  </Text>
                </TouchableOpacity>
                {banks.map((bank) => (
                  <TouchableOpacity
                    key={bank.id}
                    style={[styles.chip, filters.bankId === bank.id && styles.chipActive]}
                    onPress={() => setFilters({ ...filters, bankId: bank.id })}
                  >
                    <Text style={[styles.chipText, filters.bankId === bank.id && styles.chipTextActive]}>
                      {bank.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Category Filter */}
            <View style={styles.filterSection}>
              <Text style={styles.filterLabel}>Category</Text>
              <View style={styles.chipContainer}>
                <TouchableOpacity
                  style={[styles.chip, !filters.categoryId && styles.chipActive]}
                  onPress={() => setFilters({ ...filters, categoryId: undefined })}
                >
                  <Text style={[styles.chipText, !filters.categoryId && styles.chipTextActive]}>
                    All
                  </Text>
                </TouchableOpacity>
                {categories.map((category) => (
                  <TouchableOpacity
                    key={category.id}
                    style={[styles.chip, filters.categoryId === category.id && styles.chipActive]}
                    onPress={() => setFilters({ ...filters, categoryId: category.id })}
                  >
                    <Text style={styles.chipIcon}>{category.icon}</Text>
                    <Text style={[styles.chipText, filters.categoryId === category.id && styles.chipTextActive]}>
                      {category.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => setShowFilters(false)}
              >
                <Text style={styles.modalButtonText}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={clearFilters}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextConfirm]}>
                  Clear Filters
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Modal */}
      <Modal visible={showEditModal} animationType="slide" transparent>
        <View style={styles.modalContainer}>
          <View style={styles.editModalContent}>
            <Text style={styles.modalTitle}>Edit Transaction</Text>

            <Text style={styles.inputLabel}>Title</Text>
            <TextInput
              style={styles.input}
              value={editTitle}
              onChangeText={setEditTitle}
            />

            <Text style={styles.inputLabel}>Amount</Text>
            <View style={styles.amountInputContainer}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput
                style={styles.amountInput}
                value={editAmount}
                onChangeText={setEditAmount}
                keyboardType="decimal-pad"
              />
            </View>

            <Text style={styles.inputLabel}>Type</Text>
            <View style={styles.chipContainer}>
              <TouchableOpacity
                style={[styles.chip, editType === 'expense' && styles.chipActive]}
                onPress={() => setEditType('expense')}
              >
                <Text style={[styles.chipText, editType === 'expense' && styles.chipTextActive]}>
                  Expense
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.chip, editType === 'income' && styles.chipActive]}
                onPress={() => setEditType('income')}
              >
                <Text style={[styles.chipText, editType === 'income' && styles.chipTextActive]}>
                  Income
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.chip, editType === 'debit' && styles.chipActive]}
                onPress={() => setEditType('debit')}
              >
                <Text style={[styles.chipText, editType === 'debit' && styles.chipTextActive]}>
                  Debit
                </Text>
              </TouchableOpacity>
            </View>

            <Text style={styles.inputLabel}>Bank</Text>
            <View style={styles.chipContainer}>
              {banks.map((bank) => (
                <TouchableOpacity
                  key={bank.id}
                  style={[styles.chip, editBankId === bank.id && styles.chipActive]}
                  onPress={() => setEditBankId(bank.id)}
                >
                  <Text style={[styles.chipText, editBankId === bank.id && styles.chipTextActive]}>
                    {bank.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.inputLabel}>Category</Text>
            <View style={styles.chipContainer}>
              {categories.map((category) => (
                <TouchableOpacity
                  key={category.id}
                  style={[styles.chip, editCategoryId === category.id && styles.chipActive]}
                  onPress={() => setEditCategoryId(category.id)}
                >
                  <Text style={styles.chipIcon}>{category.icon}</Text>
                  <Text style={[styles.chipText, editCategoryId === category.id && styles.chipTextActive]}>
                    {category.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {(editType === 'expense' || editType === 'debit') && (
              <View style={styles.toggleRow}>
                <Text style={styles.inputLabel}>Affects Budget</Text>
                <Switch
                  value={editAffectsBudget}
                  onValueChange={setEditAffectsBudget}
                  trackColor={{ false: '#E0E0E0', true: '#81D4FA' }}
                  thumbColor={editAffectsBudget ? '#007AFF' : '#f4f3f4'}
                />
              </View>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  setShowEditModal(false);
                  setEditingTransaction(null);
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleUpdate}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextConfirm]}>
                  Update
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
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
  backButton: {
    color: '#FFF',
    fontSize: 16,
    marginBottom: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
    marginTop: 4,
  },
  filterBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E8D4D4',
  },
  filterButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#F5E6E6',
    borderRadius: 20,
  },
  filterButtonText: {
    color: '#E09797',
    fontWeight: '600',
  },
  clearFiltersText: {
    color: '#C97373',
    fontWeight: '600',
  },
  list: {
    padding: 16,
  },
  transactionItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#FFF',
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#E8D4D4',
  },
  transactionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  transactionIcon: {
    fontSize: 32,
    marginRight: 12,
  },
  transactionInfo: {
    flex: 1,
  },
  transactionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
    color: '#6B5353',
  },
  transactionCategory: {
    fontSize: 14,
    color: '#8B7373',
    marginBottom: 2,
  },
  transactionDetails: {
    fontSize: 12,
    color: '#B89999',
  },
  noBudgetTag: {
    fontSize: 10,
    color: '#D4C4A5',
    marginTop: 4,
    fontWeight: '600',
  },
  transactionRight: {
    alignItems: 'flex-end',
    marginLeft: 12,
  },
  transactionAmount: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  incomeAmount: {
    color: '#6B8B6B',
  },
  expenseAmount: {
    color: '#C97373',
  },
  transactionType: {
    fontSize: 12,
    color: '#8B7373',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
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
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(107, 83, 83, 0.5)',
  },
  filterModalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '80%',
  },
  editModalContent: {
    backgroundColor: '#FFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    maxHeight: '90%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#6B5353',
  },
  filterSection: {
    marginBottom: 20,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
    color: '#6B5353',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 12,
    color: '#6B5353',
  },
  input: {
    borderWidth: 2,
    borderColor: '#D4C4C4',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FDF6F6',
    color: '#6B5353',
  },
  amountInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D4C4C4',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#FDF6F6',
  },
  currencySymbol: {
    fontSize: 20,
    fontWeight: '600',
    color: '#E09797',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 20,
    fontWeight: '600',
    padding: 12,
    color: '#6B5353',
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#D4C4C4',
    backgroundColor: '#FFF',
  },
  chipActive: {
    borderColor: '#E09797',
    backgroundColor: '#F5E6E6',
  },
  chipIcon: {
    marginRight: 4,
    fontSize: 16,
  },
  chipText: {
    fontSize: 14,
    color: '#8B7373',
  },
  chipTextActive: {
    color: '#E09797',
    fontWeight: '600',
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 12,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 20,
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
    backgroundColor: '#E09797',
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