'use client'

import { motion } from 'framer-motion'
import { useWallet } from '@solana/wallet-adapter-react'
import { useState, useEffect } from 'react'
import GameGrid from '../components/GameGrid'
import Header from '../components/Header'
import PhantomConnect from '../components/PhantomConnect'
import axios from 'axios'

export default function GamePage() {
  const { connected, publicKey } = useWallet()
  const [credits, setCredits] = useState<number>(1000) // Default credits
  const [accountCreated, setAccountCreated] = useState(false)
  const [isCheckingAccount, setIsCheckingAccount] = useState(false)

  // Check if user account exists when wallet connects
  useEffect(() => {
    const checkAccount = async () => {
      if (connected && publicKey) {
        setIsCheckingAccount(true)
        try {
          const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
          const response = await axios.get(`${apiUrl}/api/auth/me`, {
            params: { wallet_address: publicKey.toString() }
          })
          
          if (response.data) {
            setAccountCreated(true)
            setCredits(response.data.credits || 1000)
            console.log('Account exists:', response.data)
          }
        } catch (error) {
          // User doesn't exist yet, this is normal
          console.log('Account does not exist yet')
          setAccountCreated(false)
        } finally {
          setIsCheckingAccount(false)
        }
      }
    }

    checkAccount()
  }, [connected, publicKey])

  const handleAccountCreated = (user: any) => {
    setAccountCreated(true)
    setCredits(user.credits || 1000)
  }

  const handleSpinComplete = (result: any) => {
    console.log('Spin completed:', result)
    // Here you can add logic to save results to backend
  }

  const handleCreditsUpdate = (newCredits: number) => {
    console.log('Credits updated:', newCredits)
    setCredits(newCredits)
    // Here you can add logic to update credits in backend
  }

  if (!connected) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-4xl font-bold text-white mb-4">Connect Your Wallet</h1>
            <p className="text-xl text-white text-opacity-80 mb-8">
              Please connect your Phantom wallet to start playing CS Reskin
            </p>
            <div className="text-sm text-white text-opacity-60">
              Go back to the home page to connect your wallet
            </div>
          </motion.div>
        </main>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header credits={accountCreated ? credits : undefined} />
      <main className="flex-1 px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          <div>
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold text-white mb-2">Loot Drop</h1>
              <p className="text-xl text-white text-opacity-80">
                {accountCreated 
                  ? ``
                  : 'Create your account to start playing'
                }
              </p>
            </div>
            
            {/* Loading state */}
            {isCheckingAccount && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="mb-8"
              >
                <div className="bg-gradient-to-br from-gray-800 to-gray-900 rounded-lg p-6 border-2 border-amber-600 shadow-2xl text-center">
                  <div className="text-white text-opacity-80 mb-2">
                    Wallet: {publicKey?.toString().slice(0, 8)}...{publicKey?.toString().slice(-8)}
                  </div>
                  <div className="text-amber-600 text-opacity-80 font-mono">
                    SCANNING RECORDS...
                  </div>
                </div>
              </motion.div>
            )}
            
            {/* Game interface - always visible */}
            <GameGrid 
              onSpinComplete={handleSpinComplete}
              onCreditsUpdate={handleCreditsUpdate}
              accountCreated={accountCreated}
            />
          </div>
        </motion.div>
      </main>
    </div>
  )
}
