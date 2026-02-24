import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Dimensions,
} from 'react-native';
import { PieChart, LineChart } from 'react-native-chart-kit';
import StorageService from '../services/StorageService';
import AIService from '../services/AIService';

const screenWidth = Dimensions.get('window').width;

export default function StatsScreen() {
  const [transactions, setTransactions] = useState([]);
  const [categoryData, setCategoryData] = useState([]);
  const [totalExpense, setTotalExpense] = useState(0);
  const [dailyData, setDailyData] = useState([]);

  const loadStats = useCallback(async () => {
    const data = await StorageService.loadTransactions();
    setTransactions(data);

    // Calculate expenses by category
    const categoryTotals = {};
    let expenseTotal = 0;

    data.forEach(t => {
      if (t.type === 'expense') {
        const category = t.category || 'other';
        categoryTotals[category] = (categoryTotals[category] || 0) + t.amount;
        expenseTotal += t.amount;
      }
    });

    setTotalExpense(expenseTotal);

    // Prepare pie chart data
    const pieData = Object.keys(categoryTotals).map((category, index) => ({
      name: AIService.getCategoryName(category),
      population: categoryTotals[category],
      color: AIService.getCategoryColor(category),
      legendFontColor: '#333',
      legendFontSize: 12,
    }));

    setCategoryData(pieData);

    // Prepare daily data (last 7 days)
    const dailyTotals = {};
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dateStr = date.toLocaleDateString('zh-CN');
      dailyTotals[dateStr] = 0;
    }

    data.forEach(t => {
      if (t.type === 'expense') {
        const dateStr = new Date(t.date).toLocaleDateString('zh-CN');
        if (dailyTotals.hasOwnProperty(dateStr)) {
          dailyTotals[dateStr] += t.amount;
        }
      }
    });

    const lineData = Object.keys(dailyTotals).map((date, index) => ({
      date: date.slice(5), // Show only MM-DD
      amount: dailyTotals[date],
    }));

    setDailyData(lineData);
  }, []);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  const pieChartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    color: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    strokeWidth: 2,
    barPercentage: 0.5,
    useShadowColorFromDataset: false,
  };

  const lineChartConfig = {
    backgroundColor: '#ffffff',
    backgroundGradientFrom: '#ffffff',
    backgroundGradientTo: '#ffffff',
    decimalPlaces: 2,
    color: (opacity = 1) => `rgba(26, 115, 85, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '6',
      strokeWidth: '2',
      stroke: '#1a7355',
    },
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>支出总览</Text>
          <View style={styles.totalContainer}>
            <Text style={styles.totalLabel}>本月总支出</Text>
            <Text style={styles.totalAmount}>¥{totalExpense.toFixed(2)}</Text>
          </View>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>支出分类</Text>
          {categoryData.length > 0 ? (
            <View style={styles.chartContainer}>
              <PieChart
                data={categoryData}
                width={screenWidth - 40}
                height={220}
                chartConfig={pieChartConfig}
                accessor="population"
                backgroundColor="transparent"
                paddingLeft="15"
                absolute
              />
              <View style={styles.legendContainer}>
                {categoryData.map((item, index) => (
                  <View key={index} style={styles.legendItem}>
                    <View
                      style={[
                        styles.legendColor,
                        { backgroundColor: item.color },
                      ]}
                    />
                    <Text style={styles.legendText}>
                      {item.name}: ¥{item.population.toFixed(2)}
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>暂无支出数据</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>最近7天支出趋势</Text>
          {dailyData.length > 0 ? (
            <View style={styles.chartContainer}>
              <LineChart
                data={{
                  labels: dailyData.map(d => d.date),
                  datasets: [{ data: dailyData.map(d => d.amount) }],
                }}
                width={screenWidth - 40}
                height={220}
                chartConfig={lineChartConfig}
                bezier
                style={styles.chart}
              />
            </View>
          ) : (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>暂无数据</Text>
            </View>
          )}
        </View>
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
  },
  section: {
    backgroundColor: '#fff',
    margin: 15,
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 15,
    color: '#333',
  },
  totalContainer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  totalLabel: {
    fontSize: 16,
    color: '#666',
    marginBottom: 10,
  },
  totalAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#FF5722',
  },
  chartContainer: {
    alignItems: 'center',
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  legendContainer: {
    marginTop: 15,
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    marginVertical: 5,
  },
  legendColor: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 5,
  },
  legendText: {
    fontSize: 12,
    color: '#666',
  },
  emptyContainer: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#999',
  },
});
