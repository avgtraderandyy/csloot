import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useWallet } from '../contexts/WalletContext';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';

const Header: React.FC = () => {
  const { isConnected, walletAddress, balance } = useWallet();
  const location = useLocation();

  const navItems = [
    { path: '/', label: 'Home' },
    { path: '/dashboard', label: 'Dashboard' },
    { path: '/transactions', label: 'Transactions' },
  ];

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="header"
    >
      <div className="header-content">
        <motion.div
          whileHover={{ scale: 1.05 }}
          className="logo"
        >
          <Link to="/">CS Reskin</Link>
        </motion.div>

        <nav className="nav">
          {navItems.map((item) => (
            <motion.div
              key={item.path}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Link
                to={item.path}
                className={`nav-link ${location.pathname === item.path ? 'active' : ''}`}
              >
                {item.label}
              </Link>
            </motion.div>
          ))}
        </nav>

        <div className="wallet-section">
          {isConnected && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
              className="wallet-info"
            >
              <span className="wallet-address">
                {walletAddress?.slice(0, 8)}...{walletAddress?.slice(-8)}
              </span>
              {balance !== null && (
                <span className="wallet-balance">
                  {balance.toFixed(4)} SOL
                </span>
              )}
            </motion.div>
          )}
          
          <WalletMultiButton className="wallet-button" />
        </div>
      </div>
    </motion.header>
  );
};

export default Header;
