import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import HomeScreen from './src/screens/HomeScreen';
import ChatScreen from './src/screens/ChatScreen';
import StatsScreen from './src/screens/StatsScreen';
import AddTransactionScreen from './src/screens/AddTransactionScreen';

const Tab = createBottomTabNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName;

            if (route.name === 'Home') {
              iconName = focused ? 'home' : 'home-outline';
            } else if (route.name === 'Chat') {
              iconName = focused ? 'chatbubbles' : 'chatbubbles-outline';
            } else if (route.name === 'Stats') {
              iconName = focused ? 'stats-chart' : 'stats-chart-outline';
            } else if (route.name === 'Add') {
              iconName = focused ? 'add-circle' : 'add-circle-outline';
            }

            return <Ionicons name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: '#007AFF',
          tabBarInactiveTintColor: 'gray',
          tabBarLabel: route.name === 'Home' ? '账单' :
                       route.name === 'Chat' ? '聊天' :
                       route.name === 'Stats' ? '统计' : '记账',
        })}
      >
        <Tab.Screen
          name="Home"
          component={HomeScreen}
          options={{ title: '我的账单' }}
        />
        <Tab.Screen
          name="Chat"
          component={ChatScreen}
          options={{ title: 'AI记账' }}
        />
        <Tab.Screen
          name="Add"
          component={AddTransactionScreen}
          options={{ title: '手动记账' }}
        />
        <Tab.Screen
          name="Stats"
          component={StatsScreen}
          options={{ title: '统计报表' }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
