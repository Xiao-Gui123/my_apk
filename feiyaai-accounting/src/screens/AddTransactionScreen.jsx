import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StorageService from '../services/StorageService';
import AIService from '../services/AIService';

const CATEGORIES = [
  { key: 'food', name: '餐饮', icon: '🍽️' },
  { key: 'transport', name: '交通', icon: '🚗' },
  { key: 'shopping', name: '购物', icon: '🛒' },
  { key: 'entertainment', name: '娱乐', icon: '🎮' },
  { key: 'education', name: '教育', icon: '📚' },
  { key: 'medical', name: '医疗', icon: '💊' },
  { key: 'utilities', name: '生活', icon: '💡' },
  { key: 'other', name: '其他', icon: '📦' },
];

export default function AddTransactionScreen({ navigation }) {
  const [type, setType] = useState('expense'); // 'income' or 'expense'
  const [amount, setAmount] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('food');
  const [description, setDescription] = useState('');

  const handleSave = async () => {
    const amountValue = parseFloat(amount);
    if (!amount || amountValue <= 0 || amountValue > 1000000) {
      Alert.alert('提示', '请输入有效金额（0.01 - 1000000）');
      return;
    }

    const transaction = {
      type,
      amount: parseFloat(amount),
      category: selectedCategory,
      description: description || AIService.getCategoryName(selectedCategory),
      date: new Date().toISOString(),
    };

    try {
      await StorageService.addTransaction(transaction);
      Alert.alert('成功', '记账成功', [
        {
          text: '确定',
          onPress: () => {
            setAmount('');
            setDescription('');
            navigation.goBack();
          },
        },
      ]);
    } catch (error) {
      Alert.alert('错误', '保存失败，请重试');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>收支类型</Text>
          <View style={styles.typeContainer}>
            <TouchableOpacity
              style={[
                styles.typeButton,
                type === 'expense' && styles.activeButton,
              ]}
              onPress={() => setType('expense')}
            >
              <Ionicons
                name="arrow-down"
                size={24}
                color={type === 'expense' ? '#fff' : '#666'}
              />
              <Text
                style={[
                  styles.typeButtonText,
                  type === 'expense' && styles.activeButtonText,
                ]}
              >
                支出
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.typeButton,
                type === 'income' && styles.activeButton,
              ]}
              onPress={() => setType('income')}
            >
              <Ionicons
                name="arrow-up"
                size={24}
                color={type === 'income' ? '#fff' : '#666'}
              />
              <Text
                style={[
                  styles.typeButtonText,
                  type === 'income' && styles.activeButtonText,
                ]}
              >
                收入
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>金额</Text>
          <TextInput
            style={styles.amountInput}
            value={amount}
            onChangeText={setAmount}
            placeholder="0.00"
            keyboardType="decimal-pad"
            placeholderTextColor="#ccc"
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>分类</Text>
          <View style={styles.categoryGrid}>
            {CATEGORIES.map(category => (
              <TouchableOpacity
                key={category.key}
                style={[
                  styles.categoryItem,
                  selectedCategory === category.key && styles.selectedCategory,
                ]}
                onPress={() => setSelectedCategory(category.key)}
              >
                <Text style={styles.categoryIcon}>{category.icon}</Text>
                <Text
                  style={[
                    styles.categoryName,
                    selectedCategory === category.key && styles.selectedCategoryText,
                  ]}
                >
                  {category.name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>备注（可选）</Text>
          <TextInput
            style={styles.descriptionInput}
            value={description}
            onChangeText={setDescription}
            placeholder="添加备注..."
            multiline
            numberOfLines={3}
            placeholderTextColor="#ccc"
          />
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={handleSave}>
          <Text style={styles.saveButtonText}>保存</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollView: {
    flex: 1,
    padding: 15,
  },
  section: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  typeContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  typeButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    marginHorizontal: 5,
  },
  activeButton: {
    backgroundColor: '#007AFF',
  },
  typeButtonText: {
    fontSize: 16,
    marginLeft: 8,
    color: '#666',
  },
  activeButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  amountInput: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#333',
    padding: 10,
    borderBottomWidth: 2,
    borderBottomColor: '#007AFF',
  },
  categoryGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryItem: {
    width: '23%',
    alignItems: 'center',
    padding: 10,
    borderRadius: 10,
    backgroundColor: '#f5f5f5',
    marginBottom: 10,
  },
  selectedCategory: {
    backgroundColor: '#007AFF',
  },
  categoryIcon: {
    fontSize: 24,
    marginBottom: 5,
  },
  categoryName: {
    fontSize: 12,
    color: '#666',
  },
  selectedCategoryText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  descriptionInput: {
    fontSize: 16,
    color: '#333',
    padding: 10,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  saveButton: {
    backgroundColor: '#007AFF',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});
