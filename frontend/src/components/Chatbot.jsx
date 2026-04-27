import React, { useState, useEffect, useRef } from 'react';

const Chatbot = ({ userId, refreshDashboard }) => {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [showDetails, setShowDetails] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    // Initial greeting
    setMessages([
      { _id: 'init', sender: 'bot', text: 'Hello! I am your Bank Assistant. How can I help you today?' }
    ]);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = async (e, quickActionText = null) => {
    if (e) e.preventDefault();
    const textToSend = quickActionText || input;
    if (!textToSend.trim()) return;

    // Add user message
    const tempId = Date.now().toString();
    setMessages(prev => [...prev, { _id: tempId, sender: 'user', text: textToSend }]);
    setInput('');
    setIsTyping(true);

    try {
      const response = await fetch('http://localhost:5000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId, text: textToSend })
      });
      const data = await response.json();

      setIsTyping(false);
      setMessages(prev => [...prev, { _id: Date.now().toString() + 'bot', sender: 'bot', text: data.message }]);
      
      // If the action modified data (like a transfer), refresh the dashboard
      if (['transfer'].includes(data.actionType)) {
        refreshDashboard();
      }

    } catch (error) {
      console.error('Error sending message:', error);
      setIsTyping(false);
      setMessages(prev => [...prev, { _id: Date.now().toString() + 'err', sender: 'bot', text: 'Sorry, I am having trouble connecting to the server.' }]);
    }
  };

  const quickActions = [
    "What is my balance?",
    "Show recent transactions",
    "Transfer $50"
  ];

  return (
    <div className="glass-panel chatbot-container">
      <div className="chat-header" style={{ justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div className="bot-avatar">AI</div>
          <div>
            <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Bank Assistant</h3>
            <span style={{ fontSize: '0.8rem', color: 'var(--accent-success)' }}>● Online</span>
          </div>
        </div>
        <button 
          onClick={() => setShowDetails(!showDetails)}
          style={{ background: 'transparent', border: 'none', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
          title="Agent Details"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <path d="M12 16v-4"></path>
            <path d="M12 8h.01"></path>
          </svg>
        </button>
      </div>

      {showDetails && (
        <div style={{ padding: '1rem', background: 'rgba(255, 255, 255, 0.05)', borderBottom: '1px solid var(--glass-border)', fontSize: '0.9rem' }}>
          <h4 style={{ marginBottom: '0.5rem', color: 'var(--accent-primary)' }}>Agent Details</h4>
          <p style={{ margin: '0.2rem 0' }}><strong>Name:</strong> Nexus AI Assistant</p>
          <p style={{ margin: '0.2rem 0' }}><strong>Version:</strong> 1.0.0</p>
          <p style={{ margin: '0.2rem 0', color: 'var(--text-muted)' }}>Capabilities: Balance inquiry, recent transactions, and seamless fund transfers.</p>
        </div>
      )}

      <div className="chat-messages">
        {messages.map(msg => (
          <div key={msg._id} className={`message ${msg.sender}`}>
            {msg.text.split('\n').map((line, i) => (
              <React.Fragment key={i}>
                {line}
                {i !== msg.text.split('\n').length - 1 && <br />}
              </React.Fragment>
            ))}
          </div>
        ))}
        {isTyping && (
          <div className="message bot" style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
            <div style={{ width: '8px', height: '8px', background: 'var(--text-muted)', borderRadius: '50%', animation: 'slideIn 0.5s infinite alternate' }}></div>
            <div style={{ width: '8px', height: '8px', background: 'var(--text-muted)', borderRadius: '50%', animation: 'slideIn 0.5s 0.2s infinite alternate' }}></div>
            <div style={{ width: '8px', height: '8px', background: 'var(--text-muted)', borderRadius: '50%', animation: 'slideIn 0.5s 0.4s infinite alternate' }}></div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="quick-actions">
        {quickActions.map((action, idx) => (
          <div key={idx} className="quick-action-chip" onClick={() => handleSend(null, action)}>
            {action}
          </div>
        ))}
      </div>

      <form className="chat-input-container" onSubmit={handleSend}>
        <input 
          type="text" 
          className="chat-input" 
          placeholder="Type your message..." 
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button type="submit" className="send-btn">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <line x1="22" y1="2" x2="11" y2="13"></line>
            <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
          </svg>
        </button>
      </form>
    </div>
  );
};

export default Chatbot;
