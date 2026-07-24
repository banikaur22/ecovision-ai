import { motion } from 'framer-motion'
import { Leaf } from 'lucide-react'

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 bg-[#0a0f1e] flex flex-col items-center justify-center z-50">
      <div className="absolute inset-0 bg-grid opacity-20" />

      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="flex flex-col items-center gap-6"
      >
        {/* Logo */}
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
          className="w-16 h-16 rounded-2xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, #00ff88, #00d4ff)' }}
        >
          <Leaf className="w-8 h-8 text-[#0a0f1e]" />
        </motion.div>

        <div className="text-center">
          <h1 className="text-2xl font-display font-bold text-gradient">EcoVision AI</h1>
          <p className="text-white/40 text-sm mt-1">Initializing smart city platform...</p>
        </div>

        {/* Loading Bar */}
        <div className="w-48 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
          <motion.div
            className="h-full rounded-full"
            style={{ background: 'linear-gradient(90deg, #00ff88, #00d4ff)' }}
            initial={{ width: '0%' }}
            animate={{ width: '100%' }}
            transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>

        {/* Status dots */}
        <div className="flex gap-2">
          {[0, 1, 2].map((i) => (
            <motion.div
              key={i}
              className="w-2 h-2 rounded-full bg-eco-500"
              animate={{ opacity: [0.3, 1, 0.3] }}
              transition={{ duration: 1.2, repeat: Infinity, delay: i * 0.2 }}
            />
          ))}
        </div>
      </motion.div>
    </div>
  )
}
