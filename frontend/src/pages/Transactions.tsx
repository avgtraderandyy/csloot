import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useWallet } from '../contexts/WalletContext';
import './Transactions.css';

const Transactions: React.FC = () => {
  const { isConnected, walletAddress } = useWallet();
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawAddress, setWithdrawAddress] = useState('');

  useEffect(() => {
    if (isConnected) {
      fetchTransactions();
    }
  }, [isConnected]);

  const fetchTransactions = async () => {
    setIsLoading(true);
    // In a real implementation, you would fetch from your API
    setTimeout(() => {
      setTransactions([
        { id: 1, type: 'deposit', amount: 2.5, status: 'confirmed', date: '2024-01-15', hash: '0x123...abc' },
        { id: 2, type: 'withdrawal', amount: 1.0, status: 'pending', date: '2024-01-14', hash: '0x456...def' },
        { id: 3, type: 'transfer', amount: 0.5, status: 'confirmed', date: '2024-01-13', hash: '0x789...ghi' },
        { id: 4, type: 'deposit', amount: 3.2, status: 'confirmed', date: '2024-01-12', hash: '0xabc...jkl' },
        { id: 5, type: 'withdrawal', amount: 0.8, status: 'failed', date: '2024-01-11', hash: '0xdef...mno' },
      ]);
      setIsLoading(false);
    }, 1000);
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || !withdrawAddress) return;
    
    // In a real implementation, you would call your API
    console.log('Withdrawing:', withdrawAmount, 'to:', withdrawAddress);
    setShowWithdrawModal(false);
    setWithdrawAmount('');
    setWithdrawAddress('');
    fetchTransactions();
  };

  if (!isConnected) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="transactions-error"
      >
        <h2>Please connect your wallet to view transactions</h2>
        <p>Connect your Solana wallet to see your transaction history</p>
      </motion.div>
    );
  }

  return (
    <div className="transactions">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="transactions-header"
      >
        <h1>Transactions</h1>
        <div className="header-actions">
          <button 
            onClick={fetchTransactions}
            className="btn btn-secondary"
            disabled={isLoading}
          >
            {isLoading ? 'Refreshing...' : 'Refresh'}
          </button>
          <button 
            onClick={() => setShowWithdrawModal(true)}
            className="btn btn-primary"
          >
            Withdraw
          </button>
        </div>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.1 }}
        className="transactions-content"
      >
        {isLoading ? (
          <div className="loading-state">
            <div className="spinner"></div>
            <p>Loading transactions...</p>
          </div>
        ) : (
          <div className="transactions-list">
            {transactions.map((tx, index) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                className="transaction-card"
              >
                <div className="transaction-main">
                  <div className="transaction-type">
                    <span className={`type-badge ${tx.type}`}>
                      {tx.type.charAt(0).toUpperCase() + tx.type.slice(1)}
                    </span>
                  </div>
                  <div className="transaction-details">
                    <div className="transaction-amount">
                      {tx.type === 'withdrawal' ? '-' : '+'}{tx.amount} SOL
                    </div>
                    <div className="transaction-hash">
                      {tx.hash}
                    </div>
                  </div>
                  <div className="transaction-status">
                    <span className={`status-badge ${tx.status}`}>
                      {tx.status}
                    </span>
                    <div className="transaction-date">{tx.date}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>

      {/* Withdraw Modal */}
      {showWithdrawModal && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="modal-overlay"
          onClick={() => setShowWithdrawModal(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="modal-content"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>Withdraw Funds</h3>
            <div className="form-group">
              <label>Amount (SOL)</label>
              <input
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="0.0"
                step="0.01"
                min="0"
              />
            </div>
            <div className="form-group">
              <label>Recipient Address</label>
              <input
                type="text"
                value={withdrawAddress}
                onChange={(e) => setWithdrawAddress(e.target.value)}
                placeholder="Enter Solana address"
              />
            </div>
            <div className="modal-actions">
              <button 
                onClick={() => setShowWithdrawModal(false)}
                className="btn btn-secondary"
              >
                Cancel
              </button>
              <button 
                onClick={handleWithdraw}
                className="btn btn-primary"
                disabled={!withdrawAmount || !withdrawAddress}
              >
                Withdraw
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
};

export default Transactions;
