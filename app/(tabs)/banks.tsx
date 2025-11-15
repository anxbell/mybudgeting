// app/(tabs)/banks.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
} from 'react-native';
import { useBudget } from '../../contexts/BudgetContext';

export default function BanksScreen() {
  const { banks, categories, addBank, updateBank, deleteBank, transactions } = useBudget();
  
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingBank, setEditingBank] = useState<any>(null);
  const [bankName, setBankName] = useState('');
  const [bankBalance, setBankBalance] = useState('');

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const getBankTransactionCount = (bankId: string) => {
    return transactions.filter(t => t.bankId === bankId).length;
  };

  const getBankTransactions = (bankId: string) => {
    return transactions
      .filter(t => t.bankId === bankId)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 3); // Show last 3 transactions
  };

  const getCategoryIcon = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    return category?.icon || '📦';
  };

  const handleAddBank = () => {
    if (!bankName.trim()) {
      Alert.alert('Error', 'Please enter a bank name');
      return;
    }

    const balance = parseFloat(bankBalance) || 0;
    if (isNaN(balance)) {
      Alert.alert('Error', 'Please enter a valid balance');
      return;
    }

    addBank({
      name: bankName,
      balance,
    });

    setBankName('');
    setBankBalance('');
    setShowAddModal(false);
    Alert.alert('Success', 'Bank account added');
  };

  const handleUpdateBank = () => {
    if (!bankName.trim()) {
      Alert.alert('Error', 'Please enter a bank name');
      return;
    }

    const balance = parseFloat(bankBalance);
    if (isNaN(balance)) {
      Alert.alert('Error', 'Please enter a valid balance');
      return;
    }

    updateBank(editingBank.id, {
      name: bankName,
      balance,
    });

    setBankName('');
    setBankBalance('');
    setEditingBank(null);
    setShowEditModal(false);
    Alert.alert('Success', 'Bank account updated');
  };

  const handleDeleteBank = (bankId: string) => {
    const transactionCount = getBankTransactionCount(bankId);
    
    if (transactionCount > 0) {
      Alert.alert(
        'Cannot Delete',
        `This bank has ${transactionCount} transaction(s). Please delete or reassign those transactions first.`,
        [{ text: 'OK' }]
      );
      return;
    }

    Alert.alert(
      'Delete Bank',
      'Are you sure you want to delete this bank account?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            deleteBank(bankId);
            Alert.alert('Success', 'Bank account deleted');
          },
        },
      ]
    );
  };

  const openEditModal = (bank: any) => {
    setEditingBank(bank);
    setBankName(bank.name);
    setBankBalance(bank.balance.toString());
    setShowEditModal(true);
  };

  // Calculate total balance
  const totalBalance = banks.reduce((sum, bank) => sum + bank.balance, 0);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Bank Accounts</Text>
        <Text style={styles.subtitle}>{banks.length} accounts</Text>
      </View>

      {/* Total Balance Card */}
      <View style={styles.totalCard}>
        <Text style={styles.totalLabel}>Total Balance</Text>
        <Text style={styles.totalValue}>{formatCurrency(totalBalance)}</Text>
      </View>

      {/* Add Bank Button */}
      <TouchableOpacity 
        style={styles.addButton}
        onPress={() => setShowAddModal(true)}
      >
        <Text style={styles.addButtonText}>+ Add Bank Account</Text>
      </TouchableOpacity>

      <ScrollView style={styles.banksList} contentContainerStyle={styles.banksListContent}>
        {banks.map((bank) => (
          <View key={bank.id} style={styles.bankCard}>
            <View style={styles.bankHeader}>
              <View style={styles.bankLeft}>
                <View style={styles.bankIndicator} />
                <View>
                  <Text style={styles.bankName}>{bank.name}</Text>
                  <Text style={styles.bankTransactions}>
                    {getBankTransactionCount(bank.id)} transactions
                  </Text>
                </View>
              </View>
              <Text style={styles.bankBalance}>{formatCurrency(bank.balance)}</Text>
            </View>

            {/* Recent Movements */}
            {getBankTransactions(bank.id).length > 0 && (
              <View style={styles.movementsSection}>
                <Text style={styles.movementsTitle}>Recent Movements</Text>
                {getBankTransactions(bank.id).map((transaction) => (
                  <View key={transaction.id} style={styles.movementItem}>
                    <View style={styles.movementLeft}>
                      <Text style={styles.movementIcon}>{getCategoryIcon(transaction.categoryId)}</Text>
                      <View>
                        <Text style={styles.movementTitle}>{transaction.title}</Text>
                        <Text style={styles.movementDate}>
                          {new Date(transaction.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </Text>
                      </View>
                    </View>
                    <Text style={[
                      styles.movementAmount,
                      transaction.type === 'income' ? styles.incomeAmount : styles.expenseAmount
                    ]}>
                      {transaction.type === 'income' ? '+' : '-'}{formatCurrency(transaction.amount)}
                    </Text>
                  </View>
                ))}
              </View>
            )}
            
            <View style={styles.bankActions}>
              <TouchableOpacity
                style={styles.actionButton}
                onPress={() => openEditModal(bank)}
              >
                <Text style={styles.actionButtonText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.actionButton, styles.deleteButton]}
                onPress={() => handleDeleteBank(bank.id)}
              >
                <Text style={[styles.actionButtonText, styles.deleteButtonText]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}

        {banks.length === 0 && (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateIcon}>🏦</Text>
            <Text style={styles.emptyStateTitle}>No bank accounts</Text>
            <Text style={styles.emptyStateText}>Add your first bank account to get started</Text>
          </View>
        )}
      </ScrollView>

      {/* Add Bank Modal */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Bank Account</Text>
            
            <Text style={styles.inputLabel}>Bank Name</Text>
            <TextInput
              style={styles.input}
              value={bankName}
              onChangeText={setBankName}
              placeholder="e.g., Banco Promerica"
            />

            <Text style={styles.inputLabel}>Current Balance</Text>
            <View style={styles.amountInputContainer}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput
                style={styles.amountInput}
                value={bankBalance}
                onChangeText={setBankBalance}
                keyboardType="decimal-pad"
                placeholder="0.00"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  setShowAddModal(false);
                  setBankName('');
                  setBankBalance('');
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleAddBank}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextConfirm]}>
                  Add Bank
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Edit Bank Modal */}
      <Modal visible={showEditModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Edit Bank Account</Text>
            
            <Text style={styles.inputLabel}>Bank Name</Text>
            <TextInput
              style={styles.input}
              value={bankName}
              onChangeText={setBankName}
              placeholder="e.g., Banco Promerica"
            />

            <Text style={styles.inputLabel}>Current Balance</Text>
            <View style={styles.amountInputContainer}>
              <Text style={styles.currencySymbol}>$</Text>
              <TextInput
                style={styles.amountInput}
                value={bankBalance}
                onChangeText={setBankBalance}
                keyboardType="decimal-pad"
                placeholder="0.00"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  setShowEditModal(false);
                  setBankName('');
                  setBankBalance('');
                  setEditingBank(null);
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleUpdateBank}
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
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#FFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#FFF',
    opacity: 0.9,
    marginTop: 4,
  },
  totalCard: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 20,
    backgroundColor: '#B8D4B8',
    borderRadius: 16,
    elevation: 2,
  },
  totalLabel: {
    fontSize: 16,
    color: '#555',
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    marginTop: 4,
  },
  addButton: {
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    backgroundColor: '#E09797',
    borderRadius: 16,
    alignItems: 'center',
  },
  addButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
  banksList: {
    flex: 1,
    marginTop: 16,
  },
  banksListContent: {
    padding: 16,
    paddingTop: 0,
  },
  bankCard: {
    backgroundColor: '#FFF',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    elevation: 1,
    borderWidth: 1,
    borderColor: '#E8D4D4',
  },
  bankHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bankLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  bankIndicator: {
    width: 24,
    height: 24,
    borderRadius: 12,
    marginRight: 12,
    backgroundColor: '#F5D6D6',
  },
  bankName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6B5353',
  },
  bankTransactions: {
    fontSize: 12,
    color: '#8B7373',
    marginTop: 2,
  },
  bankBalance: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#6B5353',
  },
  movementsSection: {
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#F0E6E6',
  },
  movementsTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8B7373',
    marginBottom: 8,
  },
  movementItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  movementLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  movementIcon: {
    fontSize: 18,
    marginRight: 8,
  },
  movementTitle: {
    fontSize: 13,
    color: '#6B5353',
    fontWeight: '500',
  },
  movementDate: {
    fontSize: 11,
    color: '#B89999',
  },
  movementAmount: {
    fontSize: 14,
    fontWeight: '600',
  },
  incomeAmount: {
    color: '#6B8B6B',
  },
  expenseAmount: {
    color: '#C97373',
  },
  bankActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    padding: 10,
    backgroundColor: '#F0E6E6',
    borderRadius: 10,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#E09797',
    fontSize: 14,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#F5E0E0',
  },
  deleteButtonText: {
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
    width: '85%',
    backgroundColor: '#FFF',
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: '#E8D4D4',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 20,
    color: '#6B5353',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#6B5353',
  },
  input: {
    borderWidth: 2,
    borderColor: '#D4C4C4',
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    marginBottom: 16,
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
    marginBottom: 20,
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