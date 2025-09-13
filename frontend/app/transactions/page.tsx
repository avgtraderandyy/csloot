'use client'

import { motion } from 'framer-motion'
import { useWallet } from '@solana/wallet-adapter-react'
import { useEffect, useState } from 'react'
import Header from '../components/Header'
import axios from 'axios'

interface Spin {
  id: number
  wallet_address: string
  spin_cost: number
  winning_tier: string
  weapon_name: string
  winnings: number
  multiplier: number
  created_at: string
}

export default function TransactionsPage() {
  const { connected } = useWallet()
  const [spins, setSpins] = useState<Spin[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchRecentSpins()
  }, [])

  const fetchRecentSpins = async () => {
    try {
      setLoading(true)
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      const response = await axios.get(`${apiUrl}/api/game/recent-spins`)
      setSpins(response.data.spins)
    } catch (err) {
      console.error('Failed to fetch spins:', err)
      setError('Failed to load recent spins')
    } finally {
      setLoading(false)
    }
  }

  const formatWalletAddress = (address: string) => {
    return `${address.slice(0, 8)}...${address.slice(-8)}`
  }

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString()
  }

  const getTierColor = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'legendary':
        return 'text-purple-400'
      case 'rare':
        return 'text-blue-400'
      case 'uncommon':
        return 'text-green-400'
      case 'common':
        return 'text-gray-400'
      case 'miss':
        return 'text-red-400'
      default:
        return 'text-gray-400'
    }
  }

  const getTierIcon = (tier: string) => {
    switch (tier.toLowerCase()) {
      case 'legendary':
        return '⭐'
      case 'rare':
        return '💎'
      case 'uncommon':
        return '🔶'
      case 'common':
        return '🔹'
      case 'miss':
        return '❌'
      default:
        return '🔸'
    }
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
              Please connect your Phantom wallet to view transaction history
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
      <Header />
      <main className="flex-1 px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-white mb-2">COMBAT LOGS</h1>
            <p className="text-xl text-white text-opacity-80">
              Recent weapon acquisitions and battle results
            </p>
          </div>

          {loading ? (
            <div className="text-center py-12">
              <div className="text-amber-600 font-mono text-lg">Loading combat logs...</div>
            </div>
          ) : error ? (
            <div className="text-center py-12">
              <div className="text-red-400 font-mono text-lg">{error}</div>
              <button 
                onClick={fetchRecentSpins}
                className="mt-4 px-6 py-2 bg-amber-600 text-black font-mono rounded hover:bg-amber-700 transition-colors"
              >
                Retry
              </button>
            </div>
          ) : (
            <div className="bg-gradient-to-br from-gray-900 to-black rounded-lg p-6 border-2 border-amber-800 shadow-2xl">
              <div className="mb-6">
                <h2 className="text-2xl font-black text-amber-600 mb-2 font-mono tracking-wider">
                  RECENT SPINS
                </h2>
                <div className="w-full h-1 bg-gradient-to-r from-amber-600 to-amber-800 rounded-full"></div>
              </div>

              {spins.length === 0 ? (
                <div className="text-center py-12">
                  <div className="text-gray-400 font-mono text-lg">No combat activity recorded</div>
                </div>
              ) : (
                <div className="space-y-3">
                  {spins.map((spin, index) => (
                    <motion.div
                      key={spin.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="bg-gradient-to-r from-gray-800 to-gray-900 rounded-lg p-4 border border-amber-800 hover:border-amber-600 transition-all duration-300"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          {/* Weapon Image */}
                          <div className="w-12 h-12 flex items-center justify-center">
                            <img 
                              src="/augcsgo.png" 
                              alt="CS:GO Weapon" 
                              className="w-full h-full object-contain"
                            />
                          </div>
                          
                          {/* Spin Details */}
                          <div className="flex-1">
                            <div className="flex items-center space-x-2 mb-1">
                              <span className="text-lg">{getTierIcon(spin.winning_tier)}</span>
                              <span className={`font-bold ${getTierColor(spin.winning_tier)}`}>
                                {spin.weapon_name}
                              </span>
                              <span className="text-gray-400 text-sm">
                                ({spin.winning_tier.toUpperCase()})
                              </span>
                            </div>
                            <div className="text-sm text-gray-400 font-mono">
                              {formatWalletAddress(spin.wallet_address)} • {formatTimestamp(spin.created_at)}
                            </div>
                          </div>
                        </div>
                        
                        {/* Cost and Winnings */}
                        <div className="text-right">
                          <div className="text-sm text-gray-400 font-mono mb-1">
                            Cost: {spin.spin_cost} AMMO
                          </div>
                          <div className={`font-bold ${spin.winnings > 0 ? 'text-green-400' : 'text-red-400'}`}>
                            {spin.winnings > 0 ? '+' : ''}{spin.winnings.toFixed(1)} AMMO
                          </div>
                          <div className="text-xs text-amber-400 font-mono">
                            {spin.multiplier}x multiplier
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>
      </main>
    </div>
  )
}
