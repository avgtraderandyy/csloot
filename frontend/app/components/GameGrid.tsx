'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { useWallet } from '@solana/wallet-adapter-react'
import axios from 'axios'

// Default grid for initial display
const generateDefaultGrid = () => {
  const grid = []
  for (let i = 0; i < 16; i++) {
    grid.push({
      id: i,
      value: "Loading...",
      tier: "loading",
      multiplier: 0,
      color: "from-gray-600 to-gray-800"
    })
  }
  return grid
}

interface GameGridProps {
  onSpinComplete?: (result: any) => void
  onCreditsUpdate?: (newCredits: number) => void
  accountCreated?: boolean
}

export default function GameGrid({ onSpinComplete, onCreditsUpdate, accountCreated = false }: GameGridProps) {
  const { connected, publicKey } = useWallet()
  const [grid, setGrid] = useState(generateDefaultGrid())
  const [isSpinning, setIsSpinning] = useState(false)
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null)
  const [credits, setCredits] = useState(1000) // Starting credits
  const [spinCost] = useState(10) // Cost per spin
  const [lastResult, setLastResult] = useState<any>(null)
  const [animationPhase, setAnimationPhase] = useState<string>('')
  const [toast, setToast] = useState<any>(null)

  // Load initial grid from backend when component mounts
  useEffect(() => {
    const loadInitialGrid = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
        const response = await axios.get(`${apiUrl}/api/game/grid`)
        setGrid(response.data.grid)
      } catch (error) {
        console.error('Failed to load initial grid:', error)
        // Keep default grid if backend fails
      }
    }
    
    loadInitialGrid()
  }, [])

  const showToast = (result: any) => {
    setToast(result)
    setTimeout(() => {
      setToast(null)
    }, 4000) // Show for 4 seconds
  }

  const handleSpin = async () => {
    if (!connected || !publicKey) {
      alert('Please connect your Phantom wallet to play!')
      return
    }

    if (credits < spinCost) {
      alert('Not enough credits!')
      return
    }

    setIsSpinning(true)
    setLastResult(null)
    setAnimationPhase('INITIALIZING...')
    
    try {
      // Call backend to get the spin result
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'
      const response = await axios.post(`${apiUrl}/api/game/spin`, {
        wallet_address: publicKey.toString(),
        spin_cost: spinCost
      })

      const spinResult = response.data
      
                        // Update grid with the one from backend
                        setGrid(spinResult.grid)
                        
                        // Now animate to the known result
                        await animateSpin(spinResult.winning_spot)
                        
                        // Show result as toast
                        const result = {
                            winningSpot: spinResult.winning_spot,
                            tier: spinResult.winning_tier,
                            winnings: spinResult.winnings,
                            newCredits: spinResult.new_credits
                        }
                        
                        showToast(result)
                        onSpinComplete?.(result)
                        
                        // Update credits AFTER the toast is shown (to avoid spoiling results)
                        setCredits(spinResult.new_credits)
                        onCreditsUpdate?.(spinResult.new_credits)
      
    } catch (error) {
      console.error('Spin failed:', error)
      alert('Spin failed. Please try again.')
    } finally {
      // Reset spinning state
      setIsSpinning(false)
    }
  }

  const animateSpin = async (targetIndex: number) => {
    const phases = [
      { duration: 1500, speed: 100, name: 'fast', text: 'SCANNING...' },      // Fast phase - more visible
      { duration: 1200, speed: 200, name: 'medium', text: 'LOCKING ON...' },    // Medium phase - smoother
      { duration: 800, speed: 400, name: 'slow', text: 'TARGETING...' },      // Slow phase - more deliberate
      { duration: 600, speed: 800, name: 'teasing', text: 'FINALIZING...' }     // Teasing phase - more dramatic
    ]
    
    let currentPhase = 0
    let phaseStartTime = Date.now()
    let animationId: NodeJS.Timeout | null = null
    let isAnimating = true
    
    const animate = () => {
      if (!isAnimating) return
      
      const now = Date.now()
      const phaseElapsed = now - phaseStartTime
      const currentPhaseData = phases[currentPhase]
      
      if (phaseElapsed >= currentPhaseData.duration && currentPhase < phases.length - 1) {
        // Move to next phase
        currentPhase++
        phaseStartTime = now
        setAnimationPhase(phases[currentPhase].text)
      }
      
      if (currentPhase < phases.length) {
        let randomIndex
        
        if (currentPhase === 0) {
          // Fast phase: completely random, avoid target
          do {
            randomIndex = Math.floor(Math.random() * 16)
          } while (randomIndex === targetIndex)
        } else if (currentPhase === 1) {
          // Medium phase: start moving towards target area
          const nearbyIndices = [
            targetIndex - 4, targetIndex - 3, targetIndex - 1, 
            targetIndex, targetIndex + 1, targetIndex + 3, targetIndex + 4
          ].filter(idx => idx >= 0 && idx < 16)
          
          if (Math.random() < 0.3) {
            randomIndex = targetIndex
          } else if (nearbyIndices.length > 0) {
            randomIndex = nearbyIndices[Math.floor(Math.random() * nearbyIndices.length)]
          } else {
            randomIndex = Math.floor(Math.random() * 16)
          }
        } else if (currentPhase === 2) {
          // Slow phase: mostly near target
          const nearbyIndices = [
            targetIndex - 1, targetIndex + 1, targetIndex - 4, targetIndex + 4
          ].filter(idx => idx >= 0 && idx < 16)
          
          if (Math.random() < 0.6) {
            randomIndex = targetIndex
          } else if (nearbyIndices.length > 0) {
            randomIndex = nearbyIndices[Math.floor(Math.random() * nearbyIndices.length)]
          } else {
            randomIndex = targetIndex
          }
        } else {
          // Teasing phase: mostly on target with occasional nearby
          if (Math.random() < 0.8) {
            randomIndex = targetIndex
          } else {
            const nearbyIndices = [
              targetIndex - 1, targetIndex + 1, targetIndex - 4, targetIndex + 4
            ].filter(idx => idx >= 0 && idx < 16)
            
            if (nearbyIndices.length > 0) {
              randomIndex = nearbyIndices[Math.floor(Math.random() * nearbyIndices.length)]
            } else {
              randomIndex = targetIndex
            }
          }
        }
        
        setHighlightedIndex(randomIndex)
        
        // Schedule next animation with current phase speed
        animationId = setTimeout(animate, currentPhaseData.speed)
      } else {
        // Final result - hold on target and stop animation
        setHighlightedIndex(targetIndex)
        setAnimationPhase('HIT!')
        isAnimating = false
        
        // Add dramatic pause before clearing
        setTimeout(() => {
          setHighlightedIndex(null)
          setAnimationPhase('')
        }, 1000)
      }
    }
    
    // Start animation
    animate()
    
    // Return a promise that resolves when animation is complete
    return new Promise<void>((resolve) => {
      const totalAnimationTime = phases.reduce((sum, phase) => sum + phase.duration, 0) + 1000 // Add 1 second for final pause
      setTimeout(() => {
        isAnimating = false
        if (animationId) {
          clearTimeout(animationId)
        }
        resolve()
      }, totalAnimationTime)
    })
  }

  const getGridItemClass = (index: number) => {
    const baseClass = "w-full h-full flex flex-col items-center justify-center text-white font-bold rounded transition-all duration-300 border shadow-lg min-h-[90px]"
    const tier = grid[index]
    
    if (highlightedIndex === index) {
      // Different visual effects based on animation phase
      let highlightClass = ""
      if (animationPhase === 'SCANNING...') {
        highlightClass = "ring-4 ring-amber-400 ring-opacity-95 shadow-2xl scale-110 border-4 border-amber-400 animate-smooth-pulse bg-amber-400 bg-opacity-20"
      } else if (animationPhase === 'LOCKING ON...') {
        highlightClass = "ring-4 ring-amber-400 ring-opacity-95 shadow-2xl scale-115 border-4 border-amber-400 animate-smooth-pulse bg-amber-400 bg-opacity-25"
      } else if (animationPhase === 'TARGETING...') {
        highlightClass = "ring-4 ring-amber-400 ring-opacity-95 shadow-2xl scale-120 border-4 border-amber-400 animate-smooth-pulse bg-amber-400 bg-opacity-30"
      } else if (animationPhase === 'FINALIZING...') {
        highlightClass = "ring-4 ring-amber-400 ring-opacity-95 shadow-2xl scale-125 border-4 border-amber-400 animate-smooth-pulse bg-amber-400 bg-opacity-35"
      } else if (animationPhase === 'HIT!') {
        highlightClass = "ring-4 ring-amber-400 ring-opacity-95 shadow-2xl scale-130 border-4 border-amber-400 animate-bounce bg-amber-400 bg-opacity-40"
      } else {
        highlightClass = "ring-4 ring-amber-400 ring-opacity-95 shadow-2xl scale-120 border-4 border-amber-400 animate-smooth-pulse bg-amber-400 bg-opacity-30"
      }
      
      return `${baseClass} bg-gradient-to-br ${tier.color} ${highlightClass}`
    }
    
    return `${baseClass} bg-gradient-to-br ${tier.color} hover:scale-105 hover:shadow-xl border-amber-800`
  }

  return (
    <div className="w-full max-w-xl mx-auto">

      {/* Warzone Arsenal Grid */}
      <div className="bg-gradient-to-br from-gray-900 to-black rounded-lg p-3 mb-3 border-2 border-amber-800 shadow-2xl">
        <div className="text-center mb-2">
          <h3 className="text-sm font-black text-amber-600 mb-1 font-mono tracking-wider">WEAPON STORAGE</h3>
          <div className="w-full h-1 bg-gradient-to-r from-amber-600 to-amber-800 rounded-full"></div>
        </div>
        
        <div className="grid grid-cols-4 gap-1">
          {grid.map((item, index) => (
            <motion.div
              key={`${item.id}-${index}`}
              className={getGridItemClass(index)}
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.3, delay: index * 0.02 }}
            >
              <div className="flex flex-col items-center justify-center h-full p-1">
                {/* CS:GO Image */}
                <div className="w-12 h-12 mb-1 flex items-center justify-center">
                  <img 
                    src="/augcsgo.png" 
                    alt="CS:GO Weapon" 
                    className="w-full h-full object-contain grid-item-image"
                  />
                </div>
                
                {/* Weapon Name */}
                <div className="text-xs font-black drop-shadow-lg text-center leading-tight mb-1">
                  {item.value}
                </div>
                
                {/* Price */}
                <div className="text-xs font-semibold text-amber-400">
                  ${(item.multiplier * 10).toFixed(0)}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
        
        {/* Warzone Bottom */}
        <div className="mt-3 text-center">
          <div className="text-xs text-amber-600 font-mono">
            ═══════════════════════════════════════
          </div>
        </div>
      </div>

      {/* Warzone Action Button */}
      <div className="text-center">
        <motion.button
          onClick={handleSpin}
          disabled={isSpinning || !connected || credits < spinCost || !accountCreated}
          className={`relative px-8 py-4 rounded font-black text-lg transition-all duration-300 shadow-2xl border-2 font-mono ${
            isSpinning || !connected || credits < spinCost || !accountCreated
              ? 'bg-gray-700 border-gray-500 cursor-not-allowed'
              : 'bg-gradient-to-br from-amber-700 to-amber-900 border-amber-600 hover:from-amber-800 hover:to-black hover:scale-105 hover:shadow-amber-500/50'
          }`}
          whileHover={!isSpinning && connected && credits >= spinCost && accountCreated ? { scale: 1.05 } : {}}
          whileTap={!isSpinning && connected && credits >= spinCost && accountCreated ? { scale: 0.95 } : {}}
        >
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
            <div>
              {isSpinning 
                ? (animationPhase || 'TARGETING...') 
                : !connected 
                  ? 'CONNECT WALLET' 
                  : !accountCreated 
                    ? 'CREATE ACCOUNT TO PLAY'
                    : 'FIRE WEAPON'
              }
            </div>
            <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
          </div>
          
          {/* Button glow effect */}
          {!isSpinning && connected && credits >= spinCost && accountCreated && (
            <div className="absolute inset-0 rounded bg-amber-400 opacity-20 animate-ping"></div>
          )}
        </motion.button>
        
        <div className="mt-3 text-xs text-amber-600 text-opacity-70 font-mono">
          Each shot costs {spinCost} ammunition
        </div>
        
        {/* Animation Phase Indicator */}
        {isSpinning && animationPhase && (
          <div className="mt-2 text-xs text-amber-500 font-mono animate-pulse">
            {animationPhase}
          </div>
        )}
      </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -50, scale: 0.9 }}
            className="fixed top-4 right-4 z-50"
          >
            <div className="bg-gradient-to-br from-gray-900 to-black rounded-lg p-6 border-2 border-amber-800 shadow-2xl max-w-sm relative">
              <button
                onClick={() => setToast(null)}
                className="absolute top-2 right-2 text-gray-400 hover:text-white transition-colors"
              >
                <div className="w-6 h-6 flex items-center justify-center">
                  <div className="text-lg font-mono">×</div>
                </div>
              </button>
              
              <div className="text-center">
                {/* CS:GO Image */}
                <div className="w-16 h-16 mx-auto mb-3 flex items-center justify-center">
                  <img 
                    src="/augcsgo.png" 
                    alt="CS:GO Weapon" 
                    className="w-full h-full object-contain grid-item-image"
                  />
                </div>
                
                <div className="text-4xl mb-2 font-mono">
                  {toast.tier.name === 'miss' ? 'X' : toast.tier.name === 'legendary' ? '!' : 'O'}
                </div>
                
                <h3 className="text-xl font-black text-amber-600 mb-3 font-mono tracking-wider">
                  {toast.tier.name === 'miss' ? 'MISS' : 
                   toast.tier.name === 'legendary' ? 'LEGENDARY HIT' : 'TARGET HIT'}
                </h3>
                
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-mono">TIER:</span>
                    <span className="text-amber-600 font-mono">{toast.tier.name.toUpperCase()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-mono">VALUE:</span>
                    <span className="text-amber-600 font-mono">${(toast.tier.multiplier * 10).toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-mono">AMMO EARNED:</span>
                    <span className="text-amber-600 font-mono">+{toast.winnings}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400 font-mono">TOTAL AMMO:</span>
                    <span className="text-blue-400 font-mono">{toast.newCredits}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
