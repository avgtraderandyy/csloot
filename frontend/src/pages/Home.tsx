import React from 'react';
import { motion } from 'framer-motion';
import { useWallet } from '../contexts/WalletContext';
import { Link } from 'react-router-dom';
import './Home.css';

const Home: React.FC = () => {
  const { isConnected, connectWallet } = useWallet();

  return (
    <div className="home">
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="hero"
      >
        <h1 className="hero-title">
          Welcome to <span className="gradient-text">CS Reskin</span>
        </h1>
        <p className="hero-subtitle">
          Connect your Solana wallet and manage your transactions with ease
        </p>
        
        {!isConnected ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={connectWallet}
            className="btn btn-primary hero-cta"
          >
            Connect Wallet
          </motion.button>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="connected-state"
          >
            <p className="connected-message">Wallet Connected! 🎉</p>
            <Link to="/dashboard" className="btn btn-secondary">
              Go to Dashboard
            </Link>
          </motion.div>
        )}
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
        className="features"
      >
        <h2 className="features-title">Features</h2>
        <div className="features-grid">
          <motion.div
            whileHover={{ y: -10, scale: 1.02 }}
            className="feature-card"
          >
            <div className="feature-icon">🔐</div>
            <h3>Secure Wallet</h3>
            <p>Connect with Phantom, Solflare, and other popular Solana wallets</p>
          </motion.div>
          
          <motion.div
            whileHover={{ y: -10, scale: 1.02 }}
            className="feature-card"
          >
            <div className="feature-icon">💰</div>
            <h3>Transaction Management</h3>
            <p>Send, receive, and track your Solana transactions effortlessly</p>
          </motion.div>
          
          <motion.div
            whileHover={{ y: -10, scale: 1.02 }}
            className="feature-card"
          >
            <div className="feature-icon">📊</div>
            <h3>Real-time Analytics</h3>
            <p>Monitor your portfolio with detailed analytics and insights</p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
};

export default Home;
