import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Leaf, Home } from 'lucide-react'

export default function NotFound() {
  const navigate = useNavigate()
  return (
    <div className="min-h-screen bg-[#0a0f1e] flex items-center justify-center">
      <div className="text-center">
        <motion.div
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="text-8xl mb-6"
        >🌿</motion.div>
        <h1 className="text-6xl font-display font-black text-gradient mb-4">404</h1>
        <p className="text-white/50 mb-8">This page got lost in the waste stream.</p>
        <button onClick={() => navigate('/')} className="btn-primary flex items-center gap-2 mx-auto">
          <Home className="w-4 h-4" /> Go Home
        </button>
      </div>
    </div>
  )
}
