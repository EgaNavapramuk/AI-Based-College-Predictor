import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import Chatbot from './components/Chatbot';

function App() {
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async () => {
    try {
      // For demo purposes, we call the setup endpoint to ensure a user exists
      const setupRes = await fetch('http://localhost:5000/api/user/setup', { method: 'POST' });
      const userData = await setupRes.json();
      
      if (userData && userData._id) {
        setUser(userData);
        const txRes = await fetch(`http://localhost:5000/api/transactions/${userData._id}`);
        const txData = await txRes.json();
        setTransactions(txData);
      }
    } catch (error) {
      console.error("Error fetching user data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
        <h2>Initializing Secure Environment...</h2>
      </div>
    );
  }

  return (
    <div className="app-container">
      {user ? (
        <>
          <Dashboard user={user} transactions={transactions} refreshDashboard={fetchUserData} />
          <Chatbot userId={user._id} refreshDashboard={fetchUserData} />
        </>
      ) : (
        <div style={{ color: 'white' }}>Failed to load user profile. Please ensure the backend is running.</div>
      )}
    </div>
  );
}

export default App;
