import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { ConnectionProvider, WalletProvider as SolanaWalletProvider } from '@solana/wallet-adapter-react';
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui';
import { PhantomWalletAdapter, SolflareWalletAdapter } from '@solana/wallet-adapter-wallets';
import { clusterApiUrl } from '@solana/web3.js';

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css';

interface WalletContextType {
  isConnected: boolean;
  walletAddress: string | null;
  balance: number | null;
  connectWallet: () => void;
  disconnectWallet: () => void;
  refreshBalance: () => Promise<void>;
}

const WalletContext = createContext<WalletContextType | undefined>(undefined);

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (context === undefined) {
    throw new Error('useWallet must be used within a WalletProvider');
  }
  return context;
};

interface WalletProviderProps {
  children: ReactNode;
}

export const WalletProvider: React.FC<WalletProviderProps> = ({ children }) => {
  const [isConnected, setIsConnected] = useState(false);
  const [walletAddress, setWalletAddress] = useState<string | null>(null);
  const [balance, setBalance] = useState<number | null>(null);

  // Solana network configuration
  const network = process.env.REACT_APP_SOLANA_NETWORK || 'devnet';
  const endpoint = network === 'mainnet' ? clusterApiUrl('mainnet-beta') : clusterApiUrl('devnet');
  
  // Supported wallets
  const wallets = [
    new PhantomWalletAdapter(),
    new SolflareWalletAdapter(),
  ];

  const connectWallet = () => {
    // This will be handled by the wallet adapter
    setIsConnected(true);
  };

  const disconnectWallet = () => {
    setIsConnected(false);
    setWalletAddress(null);
    setBalance(null);
  };

  const refreshBalance = async () => {
    if (!walletAddress) return;
    
    try {
      // In a real implementation, you would fetch balance from your API
      // For now, we'll use a mock balance
      setBalance(Math.random() * 10);
    } catch (error) {
      console.error('Failed to fetch balance:', error);
    }
  };

  useEffect(() => {
    if (isConnected && walletAddress) {
      refreshBalance();
    }
  }, [isConnected, walletAddress]);

  const value: WalletContextType = {
    isConnected,
    walletAddress,
    balance,
    connectWallet,
    disconnectWallet,
    refreshBalance,
  };

  return (
    <ConnectionProvider endpoint={endpoint}>
      <SolanaWalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          <WalletContext.Provider value={value}>
            {children}
          </WalletContext.Provider>
        </WalletModalProvider>
      </SolanaWalletProvider>
    </ConnectionProvider>
  );
};
