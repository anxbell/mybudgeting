import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  Switch,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useBudget } from '../contexts/BudgetContext';
import { TransactionType, PaymentMethod } from '../types';

const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'physical_card', label: 'Physical Card' },
  { value: 'apple_pay', label: 'Apple Pay' },
  { value: 'google_pay', label: 'Google Pay' },
  { value: 'cash', label: 'Cash' },
  { value: 'bank_transfer', label: 'Bank Transfer' },
  { value: 'other', label: 'Other' },
];

export default function AddTransactionScreen() {
  const router = useRouter();
  const { banks, categories, addTransaction, addBank, addCategory } = useBudget();

  const [type, setType] = useState<TransactionType>('expense');
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [bankId, setBankId] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('physical_card');
  const [description, setDescription] = useState('');
  const [affectsBudget, setAffectsBudget] = useState(true);

  const [showBankModal, setShowBankModal] = useState(false);
  const [showCategoryModal, setShowCategoryModal] = useState(false);
  const [newBankName, setNewBankName] = useState('');
  const [newBankBalance, setNewBankBalance] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');

  const handleSubmit = () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Please enter a title');
      return;
    }

    if (!amount || !bankId || !categoryId) {
      Alert.alert('Error', 'Please fill all required fields');
      return;
    }

    const numericAmount = parseFloat(amount);
    if (isNaN(numericAmount) || numericAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }

    try {
      addTransaction({
        type,
        title,
        amount: numericAmount,
        date,
        bankId,
        categoryId,
        paymentMethod,
        description,
        affectsBudget,
      });

      Alert.alert('Success', 'Transaction added successfully', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (error: Error | any) {
      Alert.alert(error.message || 'Error', 'Could not add transaction');
    }
  };

  const handleAddBank = () => {
    if (!newBankName.trim()) {
      Alert.alert('Error', 'Please enter a bank name');
      return;
    }

    const balance = parseFloat(newBankBalance) || 0;

    addBank({ 
      name: newBankName, 
      balance
    });
    setNewBankName('');
    setNewBankBalance('');
    setShowBankModal(false);
    Alert.alert('Success', 'Bank added successfully');
  };

  const handleAddCategory = () => {
    if (!newCategoryName.trim()) {
      Alert.alert('Error', 'Please enter a category name');
      return;
    }

    addCategory({ 
      name: newCategoryName, 
      icon: '📦',
      color: '#' + Math.floor(Math.random()*16777215).toString(16)
    });
    setNewCategoryName('');
    setShowCategoryModal(false);
    Alert.alert('Success', 'Category added successfully');
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backButton}>Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>New Transaction</Text>
      </View>

      {/* Transaction Type */}
      <View style={styles.section}>
        <Text style={styles.label}>Type</Text>
        <View style={styles.typeContainer}>
          <TouchableOpacity
            style={[styles.typeButton, type === 'expense' && styles.typeButtonActive]}
            onPress={() => setType('expense')}
          >
            <Text style={[styles.typeButtonText, type === 'expense' && styles.typeButtonTextActive]}>
              Expense
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeButton, type === 'income' && styles.typeButtonActive]}
            onPress={() => setType('income')}
          >
            <Text style={[styles.typeButtonText, type === 'income' && styles.typeButtonTextActive]}>
              Income
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.typeButton, type === 'debit' && styles.typeButtonActive]}
            onPress={() => setType('debit')}
          >
            <Text style={[styles.typeButtonText, type === 'debit' && styles.typeButtonTextActive]}>
              Debit
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Title */}
      <View style={styles.section}>
        <Text style={styles.label}>Title *</Text>
        <TextInput
          style={styles.input}
          value={title}
          onChangeText={setTitle}
          placeholder="e.g., Frozen Yogurt"
        />
      </View>

      {/* Amount */}
      <View style={styles.section}>
        <Text style={styles.label}>Amount *</Text>
        <View style={styles.amountContainer}>
          <Text style={styles.currencySymbol}>$</Text>
          <TextInput
            style={styles.amountInput}
            value={amount}
            onChangeText={setAmount}
            keyboardType="decimal-pad"
            placeholder="0.00"
          />
        </View>
      </View>

      {/* Date */}
      <View style={styles.section}>
        <Text style={styles.label}>Date *</Text>
        <TextInput
          style={styles.input}
          value={date}
          onChangeText={setDate}
          placeholder="YYYY-MM-DD"
        />
      </View>

      {/* Bank */}
      <View style={styles.section}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>Bank/Card *</Text>
          <TouchableOpacity onPress={() => setShowBankModal(true)}>
            <Text style={styles.addLink}>+ Add</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.chipContainer}>
          {banks.map((bank) => (
            <TouchableOpacity
              key={bank.id}
              style={[styles.chip, bankId === bank.id && styles.chipActive]}
              onPress={() => setBankId(bank.id)}
            >
              <Text style={[styles.chipText, bankId === bank.id && styles.chipTextActive]}>
                {bank.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Category */}
      <View style={styles.section}>
        <View style={styles.labelRow}>
          <Text style={styles.label}>Category *</Text>
          <TouchableOpacity onPress={() => setShowCategoryModal(true)}>
            <Text style={styles.addLink}>+ Add</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.chipContainer}>
          {categories.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[styles.chip, categoryId === category.id && styles.chipActive]}
              onPress={() => setCategoryId(category.id)}
            >
              <Text style={styles.chipIcon}>{category.icon}</Text>
              <Text style={[styles.chipText, categoryId === category.id && styles.chipTextActive]}>
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Payment Method */}
      <View style={styles.section}>
        <Text style={styles.label}>Payment Method</Text>
        <View style={styles.chipContainer}>
          {PAYMENT_METHODS.map((method) => (
            <TouchableOpacity
              key={method.value}
              style={[styles.chip, paymentMethod === method.value && styles.chipActive]}
              onPress={() => setPaymentMethod(method.value)}
            >
              <Text style={[styles.chipText, paymentMethod === method.value && styles.chipTextActive]}>
                {method.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Affects Budget Toggle */}
      {(type === 'expense' || type === 'debit') && (
        <View style={styles.section}>
          <View style={styles.toggleRow}>
            <View>
              <Text style={styles.label}>Affects Monthly Budget</Text>
              <Text style={styles.toggleDescription}>
                Include this in your budget calculations
              </Text>
            </View>
            <Switch
              value={affectsBudget}
              onValueChange={setAffectsBudget}
              trackColor={{ false: '#E0E0E0', true: '#81D4FA' }}
              thumbColor={affectsBudget ? '#007AFF' : '#f4f3f4'}
            />
          </View>
        </View>
      )}

      {/* Description */}
      <View style={styles.section}>
        <Text style={styles.label}>Notes (optional)</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={description}
          onChangeText={setDescription}
          placeholder="Add any additional notes..."
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Submit Button */}
      <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
        <Text style={styles.submitButtonText}>Save Transaction</Text>
      </TouchableOpacity>

      {/* Add Bank Modal */}
      <Modal visible={showBankModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Bank Account</Text>
            
            <Text style={styles.inputLabel}>Bank Name</Text>
            <TextInput
              style={styles.input}
              value={newBankName}
              onChangeText={setNewBankName}
              placeholder="Bank name"
            />

            <Text style={styles.inputLabel}>Initial Balance</Text>
            <View style={styles.modalAmountContainer}>
              <Text style={styles.modalCurrency}>$</Text>
              <TextInput
                style={styles.modalAmountInput}
                value={newBankBalance}
                onChangeText={setNewBankBalance}
                keyboardType="decimal-pad"
                placeholder="0.00"
              />
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  setShowBankModal(false);
                  setNewBankName('');
                  setNewBankBalance('');
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleAddBank}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextConfirm]}>
                  Add
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Category Modal */}
      <Modal visible={showCategoryModal} transparent animationType="slide">
        <View style={styles.modalContainer}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Category</Text>
            <TextInput
              style={styles.input}
              value={newCategoryName}
              onChangeText={setNewCategoryName}
              placeholder="Category name"
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonCancel]}
                onPress={() => {
                  setShowCategoryModal(false);
                  setNewCategoryName('');
                }}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.modalButtonConfirm]}
                onPress={handleAddCategory}
              >
                <Text style={[styles.modalButtonText, styles.modalButtonTextConfirm]}>
                  Add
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
  section: {
    backgroundColor: '#FFF',
    marginHorizontal: 16,
    marginTop: 16,
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E8D4D4',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#6B5353',
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  addLink: {
    color: '#E09797',
    fontSize: 14,
    fontWeight: '600',
  },
  typeContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#D4C4C4',
    alignItems: 'center',
  },
  typeButtonActive: {
    borderColor: '#E09797',
    backgroundColor: '#F5E6E6',
  },
  typeButtonText: {
    fontSize: 14,
    color: '#8B7373',
  },
  typeButtonTextActive: {
    color: '#E09797',
    fontWeight: '600',
  },
  amountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D4C4C4',
    borderRadius: 12,
    paddingHorizontal: 12,
    backgroundColor: '#FDF6F6',
  },
  currencySymbol: {
    fontSize: 24,
    fontWeight: '600',
    color: '#E09797',
    marginRight: 8,
  },
  amountInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: '600',
    padding: 12,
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
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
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
  },
  toggleDescription: {
    fontSize: 12,
    color: '#8B7373',
    marginTop: 2,
  },
  submitButton: {
    margin: 16,
    padding: 16,
    backgroundColor: '#E09797',
    borderRadius: 16,
    alignItems: 'center',
  },
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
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
    padding: 20,
    borderWidth: 2,
    borderColor: '#E8D4D4',
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    color: '#6B5353',
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
    color: '#6B5353',
  },
  modalAmountContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#D4C4C4',
    borderRadius: 12,
    paddingHorizontal: 12,
    marginBottom: 16,
    backgroundColor: '#FDF6F6',
  },
  modalCurrency: {
    fontSize: 18,
    fontWeight: '600',
    color: '#E09797',
    marginRight: 8,
  },
  modalAmountInput: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    padding: 12,
    color: '#6B5353',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    padding: 12,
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