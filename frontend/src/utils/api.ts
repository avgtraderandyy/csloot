import axios from 'axios';
import { User, Transaction, WalletBalance, WalletInfo } from '../types';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth headers if needed
api.interceptors.request.use((config) => {
  // Add any auth headers here if needed
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  authenticateWallet: (walletAddress: string, signature: string, message: string) =>
    api.post('/api/auth/wallet', { wallet_address: walletAddress, signature, message }),
  
  getCurrentUser: (walletAddress: string) =>
    api.get(`/api/auth/me?wallet_address=${walletAddress}`),
};

// Wallet API
export const walletApi = {
  getBalance: (walletAddress: string) =>
    api.get(`/api/wallet/balance/${walletAddress}`),
  
  getWalletInfo: (walletAddress: string) =>
    api.get(`/api/wallet/info/${walletAddress}`),
};

// Transactions API
export const transactionsApi = {
  createTransaction: (walletAddress: string, amount: number, transactionType: string, toAddress?: string) =>
    api.post('/api/transactions/create', {
      amount,
      transaction_type: transactionType,
      to_address: toAddress,
    }, {
      params: { wallet_address: walletAddress }
    }),
  
  getUserTransactions: (walletAddress: string) =>
    api.get(`/api/transactions/user/${walletAddress}`),
  
  withdrawFunds: (walletAddress: string, amount: number) =>
    api.post('/api/transactions/withdraw', null, {
      params: { wallet_address: walletAddress, amount }
    }),
};

export default api;
