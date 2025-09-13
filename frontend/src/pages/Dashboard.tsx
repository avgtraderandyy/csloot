import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useWallet } from '../contexts/WalletContext';
import './Dashboard.css';

const Dashboard: React.FC = () => {
  const { isConnected, walletAddress, balance, refreshBalance } = useWallet();
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (isConnected) {
      refreshBalance();
      // In a real implementation, you would fetch transactions from your API
      setTransactions([
        { id: 1, type: 'deposit', amount: 2.5, status: 'confirmed', date: '2024-01-15' },
        { id: 2, type: 'withdrawal', amount: 1.0, status: 'pending', date: '2024-01-14' },
        { id: 3, type: 'transfer', amount: 0.5, status: 'confirmed', date: '2024-01-13' },
      ]);
    }
  }, [isConnected, refreshBalance]);

  if (!isConnected) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="dashboard-error"
      >
        <h2>Please connect your wallet to access the dashboard</h2>
        <p>Connect your Solana wallet to view your portfolio and transactions</p>
      </motion.div>
    );
  }

  return (
    <div className="dashboard">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="dashboard-header"
      >
        <h1>Dashboard</h1>
        <p>Welcome back! Here's your portfolio overview</p>
      </motion.div>

      <div className="dashboard-grid">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="card balance-card"
        >
          <h3>Wallet Balance</h3>
          <div className="balance-amount">
            {balance !== null ? `${balance.toFixed(4)} SOL` : 'Loading...'}
          </div>
          <button 
            onClick={refreshBalance}
            className="btn btn-secondary refresh-btn"
            disabled={isLoading}
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="card wallet-info-card"
        >
          <h3>Wallet Information</h3>
          <div className="wallet-details">
            <div className="detail-item">
              <span className="label">Address:</span>
              <span className="value">{walletAddress}</span>
            </div>
            <div className="detail-item">
              <span className="label">Network:</span>
              <span className="value">Solana Devnet</span>
            </div>
            <div className="detail-item">
              <span className="label">Status:</span>
              <span className="value status-connected">Connected</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="card transactions-card"
        >
          <h3>Recent Transactions</h3>
          <div className="transactions-list">
            {transactions.map((tx) => (
              <motion.div
                key={tx.id}
                whileHover={{ scale: 1.02 }}
                className="transaction-item"
              >
                <div className="transaction-info">
                  <span className={`transaction-type ${tx.type}`}>
                    {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
                  </span>
                  <span className="transaction-amount">
                    {tx.amount} SOL
                  </span>
                </div>
                <div className="transaction-meta">
                  <span className={`transaction-status ${tx.status}`}>
                    {tx.status}
                  </span>
                  <span className="transaction-date">{tx.date}</span>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;
