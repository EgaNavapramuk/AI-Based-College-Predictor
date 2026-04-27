import React from 'react';

const Dashboard = ({ user, transactions, refreshDashboard }) => {
  if (!user) return <div className="glass-panel dashboard">Loading Dashboard...</div>;

  const handleAddFunds = async () => {
    const amountStr = window.prompt("Enter amount to add:");
    if (!amountStr) return;
    
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) {
      window.alert("Please enter a valid positive number.");
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/user/add-funds', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: user._id, amount })
      });
      
      if (response.ok) {
        if (refreshDashboard) refreshDashboard();
      } else {
        window.alert("Failed to add funds. Please try again.");
      }
    } catch (error) {
      console.error("Error adding funds:", error);
      window.alert("An error occurred. Please check your connection.");
    }
  };

  const handleDownloadStatement = () => {
    let statement = `Bank Statement\n`;
    statement += `----------------------------------------\n`;
    statement += `Name: ${user.name}\n`;
    statement += `Account: ${user.accountNumber}\n`;
    statement += `Date: ${new Date().toLocaleDateString()}\n`;
    statement += `----------------------------------------\n`;
    statement += `Current Balance: $${user.balance.toFixed(2)}\n\n`;
    statement += `Recent Transactions:\n`;
    transactions.forEach(tx => {
      statement += `${new Date(tx.date).toLocaleDateString()} - ${tx.type.toUpperCase()}: $${tx.amount.toFixed(2)}\n`;
    });

    const blob = new Blob([statement], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Statement_${user.accountNumber}_${new Date().toISOString().split('T')[0]}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="glass-panel dashboard">
      <div>
        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Welcome back, {user.name}</h2>
        <p style={{ color: 'var(--text-muted)' }}>Account Ending in ••••{user.accountNumber.slice(-4)}</p>
      </div>

      <div className="balance-card">
        <div className="balance-label">Total Balance</div>
        <div className="balance-amount">${user.balance.toFixed(2)}</div>
        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <button onClick={handleAddFunds} style={{ background: 'rgba(255,255,255,0.2)', border: 'none', padding: '0.5rem 1rem', borderRadius: '12px', color: 'white', cursor: 'pointer' }}>
            + Add Funds
          </button>
          <button onClick={handleDownloadStatement} style={{ background: 'rgba(0,0,0,0.2)', border: 'none', padding: '0.5rem 1rem', borderRadius: '12px', color: 'white', cursor: 'pointer' }}>
            ↓ Download Statement
          </button>
        </div>
      </div>

      <div style={{ marginTop: '1rem', flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        <h3 style={{ marginBottom: '1rem' }}>Recent Activity</h3>
        <div className="transactions-list" style={{ overflowY: 'auto', flex: 1, paddingRight: '0.5rem' }}>
          {transactions.map((tx) => (
            <div key={tx._id} className="transaction-item">
              <div className="transaction-info">
                <span className="transaction-type">{tx.type} {tx.type === 'transfer' && tx.recipientAccount ? `to ${tx.recipientAccount}` : ''}</span>
                <span className="transaction-date">{new Date(tx.date).toLocaleDateString()}</span>
              </div>
              <div className={tx.type === 'deposit' ? 'amount-positive' : 'amount-negative'}>
                {tx.type === 'deposit' ? '+' : '-'}${tx.amount.toFixed(2)}
              </div>
            </div>
          ))}
          {transactions.length === 0 && (
            <p style={{ color: 'var(--text-muted)' }}>No recent transactions.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
