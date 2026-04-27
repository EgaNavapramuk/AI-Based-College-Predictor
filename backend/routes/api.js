const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');
const { users, transactions } = require('../db');

// Chat routes
router.post('/chat', chatController.processMessage);
router.get('/chat/:userId', chatController.getChatHistory);

// User routes (for setup and testing)
router.post('/user/setup', (req, res) => {
  try {
    let user = users.find(u => u.email === 'test@example.com');
    if (!user) {
      user = {
        _id: 'user_123',
        name: 'Nava Pramuk',
        email: 'test@example.com',
        accountNumber: '1234567890',
        balance: 5000
      };
      users.push(user);
      
      // Add initial transaction
      transactions.push({
        _id: 'tx_init',
        userId: user._id,
        type: 'deposit',
        amount: 5000,
        status: 'completed',
        date: new Date()
      });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: 'Setup failed' });
  }
});

router.get('/user/:userId', (req, res) => {
  const user = users.find(u => u._id === req.params.userId);
  if (user) {
    res.json(user);
  } else {
    res.status(404).json({ error: 'User not found' });
  }
});

router.post('/user/add-funds', (req, res) => {
  const { userId, amount } = req.body;
  const user = users.find(u => u._id === userId);
  
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const parsedAmount = parseFloat(amount);
  if (isNaN(parsedAmount) || parsedAmount <= 0) {
    return res.status(400).json({ error: 'Invalid amount' });
  }

  user.balance += parsedAmount;
  
  const transaction = {
    _id: 'tx_' + Date.now(),
    userId,
    type: 'deposit',
    amount: parsedAmount,
    status: 'completed',
    date: new Date()
  };
  transactions.push(transaction);

  res.json({ message: 'Funds added successfully', user, transaction });
});

router.get('/transactions/:userId', (req, res) => {
  const userTx = transactions.filter(tx => tx.userId === req.params.userId).sort((a, b) => b.date - a.date);
  res.json(userTx);
});

module.exports = router;
