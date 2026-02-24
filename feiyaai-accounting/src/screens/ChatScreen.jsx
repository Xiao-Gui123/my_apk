import React, { useState, useEffect, useCallback } from 'react';
import { View, Text, StyleSheet, SafeAreaView, KeyboardAvoidingView, Platform } from 'react-native';
import { GiftedChat, Bubble, InputToolbar, Send } from 'react-native-gifted-chat';
import AIService from '../services/AIService';
import StorageService from '../services/StorageService';

export default function ChatScreen({ navigation }) {
  const [messages, setMessages] = useState([
    {
      _id: 1,
      text: '你好！我是飞鸭AI记账助手 👋\n\n你可以这样跟我说话：\n• "花了50元买午餐"\n• "打车花了35元"\n• "收入5000元工资"\n\n我会自动帮你记录账单！',
      createdAt: new Date(),
      user: { _id: 2, name: '飞鸭AI', avatar: '🦆' },
    },
  ]);
  const [isProcessing, setIsProcessing] = useState(false);

  const processUserMessage = useCallback(async (userText) => {
    setIsProcessing(true);

    try {
      // 分析用户消息
      const transaction = AIService.analyzeText(userText);

      let responseText;
      let success = false;

      if (transaction.amount) {
        // 保存交易记录
        const saved = await StorageService.addTransaction(transaction);
        if (saved) {
          success = true;
          responseText = AIService.generateResponse(transaction, true);
        } else {
          responseText = '保存失败，请重试';
        }
      } else {
        responseText = AIService.generateResponse(transaction, false);
      }

      // 添加AI回复
      const aiMessage = {
        _id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
        text: responseText,
        createdAt: new Date(),
        user: { _id: 2, name: '飞鸭AI', avatar: '🦆' },
      };

      setMessages(previousMessages => GiftedChat.append(previousMessages, [aiMessage]));
    } catch (error) {
      console.error('Error processing message:', error);
      const errorMessage = {
        _id: Math.random(),
        text: '抱歉，处理消息时出现错误，请重试',
        createdAt: new Date(),
        user: { _id: 2, name: '飞鸭AI', avatar: '🦆' },
      };
      setMessages(previousMessages => GiftedChat.append(previousMessages, [errorMessage]));
    }

    setIsProcessing(false);
  }, []);

  const handleSend = useCallback((newMessages = []) => {
    const userMessage = newMessages[0];
    setMessages(previousMessages => GiftedChat.append(previousMessages, newMessages));
    processUserMessage(userMessage.text);
  }, [processUserMessage]);

  const renderBubble = (props) => {
    return (
      <Bubble
        {...props}
        wrapperStyle={{
          right: styles.rightBubble,
          left: styles.leftBubble,
        }}
        textStyle={{
          right: styles.rightText,
          left: styles.leftText,
        }}
      />
    );
  };

  const renderSend = (props) => {
    return (
      <Send {...props}>
        <View style={styles.sendButton}>
          <Text style={styles.sendButtonText}>发送</Text>
        </View>
      </Send>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
        style={styles.keyboardView}
      >
        <GiftedChat
          messages={messages}
          onSend={messages => handleSend(messages)}
          user={{ _id: 1 }}
          renderBubble={renderBubble}
          renderSend={renderSend}
          alwaysShowSend
          minInputToolbarHeight={60}
          placeholder="跟我说话记账..."
          disableComposer={isProcessing}
          isTyping={isProcessing}
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  keyboardView: {
    flex: 1,
  },
  rightBubble: {
    backgroundColor: '#007AFF',
  },
  leftBubble: {
    backgroundColor: '#FFFFFF',
  },
  rightText: {
    color: '#FFFFFF',
  },
  leftText: {
    color: '#000000',
  },
  sendButton: {
    height: 40,
    width: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
    marginBottom: 5,
    backgroundColor: '#007AFF',
    borderRadius: 20,
  },
  sendButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
});
