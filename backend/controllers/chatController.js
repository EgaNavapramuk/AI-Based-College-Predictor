const { users, transactions, messages } = require('../db');

const processMessage = (req, res) => {
  try {
    const { userId, text } = req.body;
    
    // Save user message
    messages.push({ userId, sender: 'user', text, timestamp: new Date() });

    const lowerText = text.toLowerCase();
    let botResponse = "I'm sorry, I didn't understand that. I can help you with your balance, recent transactions, or transferring funds.";
    let actionType = 'general';

    const user = users.find(u => u._id === userId);
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (lowerText.includes('balance')) {
      botResponse = `Your current balance is $${user.balance.toFixed(2)}.`;
      actionType = 'balance_inquiry';
    } else if (lowerText.includes('transaction') || lowerText.includes('history') || lowerText.includes('recent')) {
      const userTx = transactions.filter(t => t.userId === userId).sort((a, b) => b.date - a.date).slice(0, 5);
      if (userTx.length === 0) {
        botResponse = "You don't have any recent transactions.";
      } else {
        botResponse = "Here are your recent transactions:\n" + userTx.map(t => 
          `${t.date.toLocaleDateString()}: ${t.type.toUpperCase()} $${t.amount}`
        ).join('\n');
      }
      actionType = 'transaction_history';
    } else if (lowerText.includes('transfer')) {
      // Mock transfer logic, extracting numbers
      const match = text.match(/\$?(\d+(\.\d{1,2})?)/);
      if (match) {
        const amount = parseFloat(match[1]);
        if (user.balance >= amount) {
          user.balance -= amount;
          
          transactions.push({
            _id: 'tx_' + Date.now(),
            userId,
            type: 'transfer',
            amount,
            recipientAccount: 'MockRecipient',
            date: new Date()
          });
          botResponse = `Successfully transferred $${amount}. Your new balance is $${user.balance.toFixed(2)}.`;
        } else {
          botResponse = `Insufficient funds for a transfer of $${amount}. Your balance is $${user.balance.toFixed(2)}.`;
        }
      } else {
         botResponse = "Please specify the amount you want to transfer, e.g., 'Transfer $50'.";
      }
      actionType = 'transfer';
    }

    // Save bot message
    messages.push({ userId, sender: 'bot', text: botResponse, actionType, timestamp: new Date() });

    res.json({ message: botResponse, actionType });
  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ error: 'Failed to process message' });
  }
};

const getChatHistory = (req, res) => {
  const userMsgs = messages.filter(m => m.userId === req.params.userId).sort((a, b) => a.timestamp - b.timestamp);
  res.json(userMsgs);
};

module.exports = {
  processMessage,
  getChatHistory
};
