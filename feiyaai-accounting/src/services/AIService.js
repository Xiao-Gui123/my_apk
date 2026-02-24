class AIService {
  static keywords = {
    income: ['收入', '赚了', '工资', '奖金', '赚', '到账', '报销', '加薪'],
    expense: ['花了', '消费', '购买', '买', '吃', '付', '花费', '支出'],
    categories: {
      food: ['餐饮', '吃饭', '早餐', '午餐', '晚餐', '零食', '饮料', '咖啡', '奶茶', '水果', '外卖', '聚餐'],
      transport: ['交通', '打车', '地铁', '公交', '油费', '停车', '机票', '火车', '地铁', '滴滴', '出租车'],
      shopping: ['购物', '淘宝', '京东', '拼多多', '衣服', '鞋子', '化妆品', '电子产品', '手机', '电脑'],
      entertainment: ['娱乐', '电影', '游戏', '唱歌', 'KTV', '健身', '旅游', '酒店', '门票'],
      education: ['教育', '书', '课程', '培训', '学习', '学费', '考试'],
      medical: ['医疗', '药', '医院', '看病', '体检', '保险'],
      utilities: ['水电', '燃气', '宽带', '话费', '网费', '物业', '房租'],
      other: ['其他', '杂项']
    }
  };

  static analyzeText(text) {
    const transaction = {
      type: null, // 'income' or 'expense'
      amount: null,
      category: null,
      description: text,
      date: new Date().toISOString()
    };

    // 判断收入或支出
    const lowerText = text.toLowerCase();
    
    for (const keyword of this.keywords.income) {
      if (lowerText.includes(keyword)) {
        transaction.type = 'income';
        break;
      }
    }
    
    if (!transaction.type) {
      for (const keyword of this.keywords.expense) {
        if (lowerText.includes(keyword)) {
          transaction.type = 'expense';
          break;
        }
      }
    }

    // 如果没有明确类型，默认为支出
    if (!transaction.type) {
      transaction.type = 'expense';
    }

    // 提取金额
    const amountPattern = /(\d+(\.\d{1,2})?)/g;
    const amountMatches = text.match(amountPattern);
    if (amountMatches && amountMatches.length > 0) {
      // 取第一个匹配的数字作为金额
      const amount = parseFloat(amountMatches[0]);
      if (amount > 0 && amount < 1000000) { // 合理的金额范围
        transaction.amount = amount;
      }
    }

    // 确定分类
    let maxMatches = 0;
    let matchedCategory = 'other';
    
    for (const [category, keywords] of Object.entries(this.keywords.categories)) {
      let matches = 0;
      for (const keyword of keywords) {
        if (lowerText.includes(keyword)) {
          matches++;
        }
      }
      if (matches > maxMatches) {
        maxMatches = matches;
        matchedCategory = category;
      }
    }
    
    transaction.category = matchedCategory;

    return transaction;
  }

  static getCategoryName(categoryKey) {
    const names = {
      food: '餐饮',
      transport: '交通',
      shopping: '购物',
      entertainment: '娱乐',
      education: '教育',
      medical: '医疗',
      utilities: '生活',
      other: '其他'
    };
    return names[categoryKey] || '其他';
  }

  static getCategoryIcon(categoryKey) {
    const icons = {
      food: '🍽️',
      transport: '🚗',
      shopping: '🛒',
      entertainment: '🎮',
      education: '📚',
      medical: '💊',
      utilities: '💡',
      other: '📦'
    };
    return icons[categoryKey] || '📦';
  }

  static getCategoryColor(categoryKey) {
    const colors = {
      food: '#FF6B6B',
      transport: '#4ECDC4',
      shopping: '#45B7D1',
      entertainment: '#96CEB4',
      education: '#FFEAA7',
      medical: '#DDA0DD',
      utilities: '#98D8C8',
      other: '#A0A0A0'
    };
    return colors[categoryKey] || '#A0A0A0';
  }

  static generateResponse(transaction, success) {
    if (success) {
      const typeText = transaction.type === 'income' ? '收入' : '支出';
      const categoryText = this.getCategoryName(transaction.category);
      return `已为您记录一笔${typeText}：💰 ${transaction.amount}元 (${categoryText})\n\n"${transaction.description}"`;
    } else {
      return '抱歉，我没有完全理解。请按以下格式记账：\n\n"花了50元买午餐"\n"收入5000元工资"\n"打车花了35元"';
    }
  }
}

export default AIService;
