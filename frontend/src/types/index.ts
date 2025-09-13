// Type definitions for the application

export interface User {
  id: number;
  wallet_address: string;
  username: string;
  email: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Transaction {
  id: number;
  transaction_hash: string;
  amount: number;
  transaction_type: 'deposit' | 'withdrawal' | 'transfer';
  status: 'pending' | 'confirmed' | 'failed';
  from_address: string;
  to_address: string;
  created_at: string;
  updated_at: string;
}

export interface WalletBalance {
  wallet_address: string;
  balance: number;
  sol_balance: number;
}

export interface WalletInfo {
  wallet_address: string;
  public_key: string;
  is_connected: boolean;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
  success: boolean;
}
