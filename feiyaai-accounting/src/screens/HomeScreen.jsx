import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Modal,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StorageService from '../services/StorageService';
import AIService from '../services/AIService';
import * as Sharing from 'expo-sharing';
import * as FileSystem from 'expo-file-system';

export default function HomeScreen({ navigation }) {
  const [transactions, setTransactions] = useState([]);
  const [totalIncome, setTotalIncome] = useState(0);
  const [totalExpense, setTotalExpense] = useState(0);
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const data = await StorageService.loadTransactions();
    setTransactions(data);

    // Calculate totals
    let income = 0;
    let expense = 0;
    data.forEach(t => {
      if (t.type === 'income') {
        income += t.amount;
      } else {
        expense += t.amount;
      }
    });
    setTotalIncome(income);
    setTotalExpense(expense);
  }, []);

  useEffect(() => {
    loadData();
    const unsubscribe = navigation.addListener('focus', () => {
      loadData();
    });
    return unsubscribe;
  }, [navigation, loadData]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  const handleDelete = async (id) => {
    Alert.alert(
      '确认删除',
      '确定要删除这笔记录吗？',
      [
        { text: '取消', style: 'cancel' },
        {
          text: '删除',
          style: 'destructive',
          onPress: async () => {
            await StorageService.deleteTransaction(id);
            loadData();
            setModalVisible(false);
          },
        },
      ]
    );
  };

  const exportToCSV = async () => {
    try {
      if (transactions.length === 0) {
        Alert.alert('提示', '没有数据可导出');
        return;
      }

      let csv = '日期,类型,金额,分类,描述\n';
      transactions.forEach(t => {
        const date = new Date(t.date).toLocaleDateString('zh-CN');
        const type = t.type === 'income' ? '收入' : '支出';
        const category = AIService.getCategoryName(t.category);
        csv += `${date},${type},${t.amount},${category},${t.description || ''}\n`;
      });

      const fileUri = `${FileSystem.documentDirectory}transactions.csv`;
      await FileSystem.writeAsStringAsync(fileUri, csv);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      } else {
        Alert.alert('导出成功', `文件已保存至: ${fileUri}`);
      }
    } catch (error) {
      Alert.alert('导出失败', error.message);
    }
  };

  const renderTransaction = ({ item }) => {
    const isIncome = item.type === 'income';
    const categoryName = AIService.getCategoryName(item.category);
    const categoryIcon = AIService.getCategoryIcon(item.category);
    const categoryColor = AIService.getCategoryColor(item.category);
    const date = new Date(item.date).toLocaleDateString('zh-CN');

    return (
      <TouchableOpacity
        style={styles.transactionItem}
        onPress={() => {
          setSelectedTransaction(item);
          setModalVisible(true);
        }}
      >
        <View style={[styles.categoryIcon, { backgroundColor: categoryColor }]}>
          <Text style={styles.iconText}>{categoryIcon}</Text>
        </View>
        <View style={styles.transactionDetails}>
          <Text style={styles.description}>{item.description || categoryName}</Text>
          <Text style={styles.date}>{date}</Text>
        </View>
        <Text style={[styles.amount, isIncome ? styles.income : styles.expense]}>
          {isIncome ? '+' : '-'}{item.amount.toFixed(2)}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={styles.balanceSection}>
          <Text style={styles.balanceLabel}>收支概况</Text>
          <View style={styles.balances}>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceLabel}>收入</Text>
              <Text style={[styles.balanceValue, styles.income]}>+{totalIncome.toFixed(2)}</Text>
            </View>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceLabel}>支出</Text>
              <Text style={[styles.balanceValue, styles.expense]}>-{totalExpense.toFixed(2)}</Text>
            </View>
            <View style={styles.balanceItem}>
              <Text style={styles.balanceLabel}>结余</Text>
              <Text style={[styles.balanceValue, (totalIncome - totalExpense) >= 0 ? styles.income : styles.expense]}>
                {(totalIncome - totalExpense) >= 0 ? '+' : ''}{(totalIncome - totalExpense).toFixed(2)}
              </Text>
            </View>
          </View>
        </View>
      </View>

      <FlatList
        data={transactions}
        renderItem={renderTransaction}
        keyExtractor={item => item.id}
        style={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={styles.emptyText}>暂无记录</Text>
            <Text style={styles.emptySubtext}>开始记账吧！</Text>
          </View>
        }
      />

      <Modal
        visible={modalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setModalVisible(false)}
      >
        {selectedTransaction && (
          <View style={styles.modalContainer}>
            <View style={styles.modalContent}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>账单详情</Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <Ionicons name="close" size={24} color="#333" />
                </TouchableOpacity>
              </View>
              <View style={styles.modalBody}>
                <Text style={styles.modalLabel}>类型:</Text>
                <Text style={styles.modalValue}>
                  {selectedTransaction.type === 'income' ? '收入' : '支出'}
                </Text>
                <Text style={styles.modalLabel}>金额:</Text>
                <Text style={styles.modalValue}>{selectedTransaction.amount}元</Text>
                <Text style={styles.modalLabel}>分类:</Text>
                <Text style={styles.modalValue}>
                  {AIService.getCategoryName(selectedTransaction.category)}
                </Text>
                <Text style={styles.modalLabel}>日期:</Text>
                <Text style={styles.modalValue}>
                  {new Date(selectedTransaction.date).toLocaleString('zh-CN')}
                </Text>
                <Text style={styles.modalLabel}>描述:</Text>
                <Text style={styles.modalValue}>{selectedTransaction.description}</Text>
              </View>
              <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(selectedTransaction.id)}
              >
                <Text style={styles.deleteButtonText}>删除记录</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  balanceSection: {},
  balanceLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  balances: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  balanceItem: {
    alignItems: 'center',
  },
  balanceValue: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  income: {
    color: '#4CAF50',
  },
  expense: {
    color: '#FF5722',
  },
  list: {
    flex: 1,
    padding: 10,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  categoryIcon: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  iconText: {
    fontSize: 20,
  },
  transactionDetails: {
    flex: 1,
  },
  description: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 4,
  },
  date: {
    fontSize: 12,
    color: '#999',
  },
  amount: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 100,
  },
  emptyText: {
    fontSize: 18,
    color: '#999',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#ccc',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 20,
    width: '80%',
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    paddingBottom: 10,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  modalBody: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 14,
    color: '#666',
    marginTop: 10,
  },
  modalValue: {
    fontSize: 16,
    marginBottom: 5,
  },
  deleteButton: {
    backgroundColor: '#FF5722',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
