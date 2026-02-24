import AsyncStorage from '@react-native-async-storage/async-storage';

const TRANSACTIONS_KEY = 'feiyai_transactions';

class StorageService {
  static async saveTransactions(transactions) {
    try {
      const jsonValue = JSON.stringify(transactions);
      await AsyncStorage.setItem(TRANSACTIONS_KEY, jsonValue);
      return true;
    } catch (e) {
      console.error('Error saving transactions:', e);
      return false;
    }
  }

  static async loadTransactions() {
    try {
      const jsonValue = await AsyncStorage.getItem(TRANSACTIONS_KEY);
      return jsonValue != null ? JSON.parse(jsonValue) : [];
    } catch (e) {
      console.error('Error loading transactions:', e);
      return [];
    }
  }

  static async addTransaction(transaction) {
    try {
      const transactions = await this.loadTransactions();
      const newTransaction = {
        ...transaction,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
      };
      transactions.unshift(newTransaction);
      await this.saveTransactions(transactions);
      return newTransaction;
    } catch (e) {
      console.error('Error adding transaction:', e);
      return null;
    }
  }

  static async updateTransaction(id, updatedTransaction) {
    try {
      const transactions = await this.loadTransactions();
      const index = transactions.findIndex(t => t.id === id);
      if (index !== -1) {
        transactions[index] = { ...transactions[index], ...updatedTransaction };
        await this.saveTransactions(transactions);
        return transactions[index];
      }
      return null;
    } catch (e) {
      console.error('Error updating transaction:', e);
      return null;
    }
  }

  static async deleteTransaction(id) {
    try {
      const transactions = await this.loadTransactions();
      const filtered = transactions.filter(t => t.id !== id);
      await this.saveTransactions(filtered);
      return true;
    } catch (e) {
      console.error('Error deleting transaction:', e);
      return false;
    }
  }

  static async getTransactionsByDateRange(startDate, endDate) {
    try {
      const transactions = await this.loadTransactions();
      return transactions.filter(t => {
        const date = new Date(t.date);
        return date >= startDate && date <= endDate;
      });
    } catch (e) {
      console.error('Error getting transactions by date range:', e);
      return [];
    }
  }

  static async clearAll() {
    try {
      await AsyncStorage.removeItem(TRANSACTIONS_KEY);
      return true;
    } catch (e) {
      console.error('Error clearing transactions:', e);
      return false;
    }
  }
}

export default StorageService;
