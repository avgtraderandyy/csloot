'use client'

import { motion } from 'framer-motion'
import { useWallet } from '@solana/wallet-adapter-react'
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'

interface HeaderProps {
  credits?: number
}

export default function Header({ credits }: HeaderProps) {
  const { connected, publicKey } = useWallet()
  const pathname = usePathname()
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    setMounted(true)
  }, [])

  const navItems = [
    { path: '/', label: 'MAIN HALL' },
    { path: '/game', label: 'ARMORY' },
    { path: '/dashboard', label: 'COMMAND' },
    { path: '/transactions', label: 'LOGS' },
  ]

  return (
    <motion.header
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="bg-white bg-opacity-10 backdrop-blur-lg border-b border-white border-opacity-20 sticky top-0 z-50"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <motion.div
            whileHover={{ scale: 1.05 }}
            className="flex-shrink-0"
          >
            <Link href="/" className="text-2xl font-black text-amber-600 font-mono tracking-wider">
              WEAPON DEPOT
            </Link>
          </motion.div>

          <nav className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {navItems.map((item) => (
                <motion.div
                  key={item.path}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Link
                    href={item.path}
                    className={`px-3 py-2 rounded-md text-sm font-medium transition-all duration-300 ${
                      pathname === item.path
                        ? 'bg-white bg-opacity-20 text-white'
                        : 'text-white text-opacity-80 hover:text-white hover:bg-white hover:bg-opacity-10'
                    }`}
                  >
                    {item.label}
                  </Link>
                </motion.div>
              ))}
            </div>
          </nav>

          <div className="flex items-center space-x-4">
            {connected && publicKey && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="hidden md:flex flex-col items-end"
              >
                <span className="text-sm text-white text-opacity-80 font-mono">
                  {publicKey.toString().slice(0, 8)}...{publicKey.toString().slice(-8)}
                </span>
                <span className="text-xs text-green-400">Connected</span>
              </motion.div>
            )}
            
            {/* Ammo Display */}
            {connected && typeof credits === 'number' && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="hidden md:flex items-center space-x-2"
              >
                <div className="text-right">
                  <div className="text-lg font-black text-amber-600 font-mono">
                    {credits}
                  </div>
                  <div className="text-xs text-amber-400 font-mono">
                    AMMO
                  </div>
                </div>
              </motion.div>
            )}
            
            {mounted && <WalletMultiButton className="wallet-adapter-button-trigger" />}
          </div>
        </div>
      </div>
    </motion.header>
  )
}
