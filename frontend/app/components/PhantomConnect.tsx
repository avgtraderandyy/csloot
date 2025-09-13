'use client'

import { useState, useEffect } from 'react'
import { useWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import { Connection, PublicKey, Transaction, SystemProgram, LAMPORTS_PER_SOL } from '@solana/web3.js'
import { motion } from 'framer-motion'
import axios from 'axios'

interface PhantomConnectProps {
  onAccountCreated?: (user: any) => void
}

export default function PhantomConnect({ onAccountCreated }: PhantomConnectProps) {
  const { connected, publicKey, signTransaction, signMessage } = useWallet()
  const [isCreatingAccount, setIsCreatingAccount] = useState(false)
  const [accountCreated, setAccountCreated] = useState(false)
  const [isCheckingAccount, setIsCheckingAccount] = useState(false)
  const [userExists, setUserExists] = useState(false)

  // Check if user already exists when wallet connects
  useEffect(() => {
    const checkExistingUser = async () => {
      if (connected && publicKey) {
        setIsCheckingAccount(true)
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
          const response = await axios.get(`${apiUrl}/api/auth/me`, {
            params: { wallet_address: publicKey.toString() }
          })
          
          if (response.data) {
            setUserExists(true)
            setAccountCreated(true)
            console.log('User already exists:', response.data)
          }
        } catch (error) {
          // User doesn't exist yet, this is normal
          console.log('User does not exist yet, ready to create account')
          setUserExists(false)
        } finally {
          setIsCheckingAccount(false)
        }
      }
    }

    checkExistingUser()
  }, [connected, publicKey])

  const createAccount = async () => {
    if (!connected || !publicKey || !signTransaction || !signMessage) {
      alert('Please connect your Phantom wallet first')
      return
    }

    setIsCreatingAccount(true)

    try {
      // Create a simple transaction to sign (this proves wallet ownership)
      const connection = new Connection(process.env.NEXT_PUBLIC_SOLANA_RPC_URL || 'https://api.devnet.solana.com')
      
      // Get recent blockhash
      const { blockhash } = await connection.getLatestBlockhash()
      
      // Create a simple transaction (transfer 0 SOL to self)
      const transaction = new Transaction({
        recentBlockhash: blockhash,
        feePayer: publicKey,
      })

      // Add a simple transfer instruction (0 lamports to self)
      transaction.add(
        SystemProgram.transfer({
          fromPubkey: publicKey,
          toPubkey: publicKey,
          lamports: 0,
        })
      )

      // Sign the transaction
      const signedTransaction = await signTransaction(transaction)
      
      // Also sign a message for additional verification
      const message = `Create CS Reskin account for ${publicKey.toString()}`
      const messageBytes = new TextEncoder().encode(message)
      const signature = await signMessage(messageBytes)

      // Send to backend to create account
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      const response = await axios.post(`${apiUrl}/api/auth/wallet`, {
        wallet_address: publicKey.toString(),
        signature: Buffer.from(signature).toString('base64'),
        message: message,
        transaction: Buffer.from(signedTransaction.serialize()).toString('base64')
      })

      if (response.data) {
        setAccountCreated(true)
        onAccountCreated?.(response.data)
        console.log('Account created successfully:', response.data)
      }

    } catch (error) {
      console.error('Error creating account:', error)
      alert('Failed to create account. Please try again.')
    } finally {
      setIsCreatingAccount(false)
    }
  }

  if (accountCreated) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="text-amber-600 text-xl font-black font-mono">
          {userExists ? 'ACCESS GRANTED' : 'CLEARANCE APPROVED'}
        </div>
        <div className="text-gray-300 text-opacity-80 font-mono">
          Welcome to the Weapon Depot, {publicKey?.toString().slice(0, 8)}...{publicKey?.toString().slice(-8)}
        </div>
        <div className="flex gap-4 justify-center">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn btn-primary"
            onClick={() => window.location.href = '/game'}
          >
            ENTER ARMORY
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="btn btn-secondary"
            onClick={() => window.location.href = '/dashboard'}
          >
            COMMAND
          </motion.button>
        </div>
      </motion.div>
    )
  }

  if (connected && publicKey) {
    if (isCheckingAccount) {
      return (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center space-y-4"
        >
          <div className="text-white text-opacity-80">
            Wallet: {publicKey.toString().slice(0, 8)}...{publicKey.toString().slice(-8)}
          </div>
          <div className="text-amber-600 text-opacity-80 font-mono">
            SCANNING RECORDS...
          </div>
        </motion.div>
      )
    }

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center space-y-4"
      >
        <div className="text-white text-opacity-80">
          Wallet: {publicKey.toString().slice(0, 8)}...{publicKey.toString().slice(-8)}
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={createAccount}
          disabled={isCreatingAccount}
          className="btn btn-primary"
        >
            {isCreatingAccount ? 'PROCESSING...' : 'INITIALIZE ACCESS'}
        </motion.button>
        <div className="text-sm text-white text-opacity-60">
          This will create your account and sign a transaction to verify wallet ownership
        </div>
      </motion.div>
    )
  }

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
    >
      <WalletMultiButton className="wallet-adapter-button-trigger" />
    </motion.div>
  )
}
