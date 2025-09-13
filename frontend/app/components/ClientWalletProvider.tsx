'use client'

import { ConnectionProvider, WalletProvider as SolanaWalletProvider } from '@solana/wallet-adapter-react'
import { WalletModalProvider } from '@solana/wallet-adapter-react-ui'
import { PhantomWalletAdapter } from '@solana/wallet-adapter-phantom'
import { clusterApiUrl } from '@solana/web3.js'
import { ReactNode } from 'react'

// Import wallet adapter CSS
import '@solana/wallet-adapter-react-ui/styles.css'

interface ClientWalletProviderProps {
  children: ReactNode
}

export default function ClientWalletProvider({ children }: ClientWalletProviderProps) {
  // Solana network configuration
  const network = process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet'
  const endpoint = network === 'mainnet' ? clusterApiUrl('mainnet-beta') : clusterApiUrl('devnet')
  
  // Only Phantom wallet
  const wallets = [
    new PhantomWalletAdapter(),
  ]

  return (
    <ConnectionProvider endpoint={endpoint}>
      <SolanaWalletProvider wallets={wallets} autoConnect>
        <WalletModalProvider>
          {children}
        </WalletModalProvider>
      </SolanaWalletProvider>
    </ConnectionProvider>
  )
}
