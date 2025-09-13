'use client'

import { motion } from 'framer-motion'
import { useWallet } from '@solana/wallet-adapter-react'
import Link from 'next/link'
import Header from './components/Header'
import PhantomConnect from './components/PhantomConnect'

export default function Home() {
  const { connected, publicKey } = useWallet()

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 flex flex-col items-center justify-center px-4 py-8">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center max-w-4xl"
        >
          <h1 className="text-5xl md:text-6xl font-black text-amber-600 mb-6 tracking-wider">
            <span className="bg-gradient-to-r from-amber-600 to-amber-800 bg-clip-text text-transparent drop-shadow-lg">WEAPON DEPOT</span>
          </h1>
          <p className="text-xl text-gray-300 mb-8 max-w-2xl mx-auto font-mono">
            Connect your Phantom wallet to access the abandoned armory
          </p>
          
          <PhantomConnect />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
          className="mt-16 max-w-6xl w-full"
        >
          <h2 className="text-4xl font-black text-amber-600 text-center mb-12 tracking-wider">ABANDONED FACILITIES</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <motion.div
              whileHover={{ y: -10, scale: 1.02 }}
              className="card text-center border-2 border-amber-800 bg-gradient-to-br from-gray-900 to-gray-800"
            >
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full flex items-center justify-center">
                <div className="w-8 h-8 bg-gray-700 rounded-full"></div>
              </div>
              <h3 className="text-2xl font-black text-amber-600 mb-4 font-mono">WEAPON STORAGE</h3>
              <p className="text-gray-300 text-opacity-80">
                Salvage legendary weapons from the ruins: AWP Dragon Lore, AK-47 Fire Serpent, and rare combat knives
              </p>
            </motion.div>
            
            <motion.div
              whileHover={{ y: -10, scale: 1.02 }}
              className="card text-center border-2 border-amber-800 bg-gradient-to-br from-gray-900 to-gray-800"
            >
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full flex items-center justify-center">
                <div className="w-8 h-8 bg-gray-700 rounded-full"></div>
              </div>
              <h3 className="text-2xl font-black text-amber-600 mb-4 font-mono">COMBAT PROTOCOL</h3>
              <p className="text-gray-300 text-opacity-80">
                Execute precision strikes with verified combat algorithms and claim weapons from the debris
              </p>
            </motion.div>
            
            <motion.div
              whileHover={{ y: -10, scale: 1.02 }}
              className="card text-center border-2 border-amber-800 bg-gradient-to-br from-gray-900 to-gray-800"
            >
              <div className="w-16 h-16 mx-auto mb-4 bg-gradient-to-br from-amber-600 to-amber-800 rounded-full flex items-center justify-center">
                <div className="w-8 h-8 bg-gray-700 rounded-full"></div>
              </div>
              <h3 className="text-2xl font-black text-amber-600 mb-4 font-mono">SALVAGE REWARDS</h3>
              <p className="text-gray-300 text-opacity-80">
                Collect ammunition and build your arsenal with tiered rewards from common scrap to legendary finds
              </p>
            </motion.div>
          </div>
        </motion.div>
      </main>
    </div>
  )
}
