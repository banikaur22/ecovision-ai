import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Leaf, Shield, Zap, Globe, ArrowRight } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'

export default function LoginPage() {
  const [loading, setLoading]     = useState(false)
  const [demoLoading, setDemoLoading] = useState(false)
  const { loginWithGoogle, loginAsAdmin } = useAuthStore()
  const navigate = useNavigate()

  const handleGoogleLogin = async () => {
    setLoading(true)
    try {
      const user = await loginWithGoogle()
      toast.success(`Welcome, ${user.name?.split(' ')[0]}! 🌿`)
      navigate(
        user.role === 'admin' || user.role === 'municipality' ? '/admin' : '/dashboard'
      )
    } catch (err) {
      toast.error('Sign in failed. Try Demo Mode below.')
    } finally {
      setLoading(false)
    }
  }

  const handleDemoCitizen = async () => {
    setDemoLoading(true)
    await new Promise(r => setTimeout(r, 600))
    try {
      const user = await loginWithGoogle() // falls back to demo user automatically
      toast.success(`Welcome, ${user.name?.split(' ')[0]}! 🌿`)
      navigate('/dashboard')
    } catch {
      // Direct demo fallback
      const { useAuthStore: store } = await import('@/store/authStore')
      store.getState().updateUser({ role: 'citizen' })
      toast.success('Demo mode — Welcome! 🌿')
      navigate('/dashboard')
    } finally {
      setDemoLoading(false)
    }
  }

  const handleDemoAdmin = () => {
    const user = loginAsAdmin()
    toast.success('Admin demo mode activated 🏙️')
    navigate('/admin')
  }

  return (
    <div className="glass-card p-8 md:p-10">
      {/* Logo */}
      <div className="text-center mb-8">
        <motion.div
          animate={{ rotate: [0, 5, -5, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: 'linear-gradient(135deg, #00ff88, #00d4ff)' }}
        >
          <Leaf className="w-8 h-8 text-[#0a0f1e]" />
        </motion.div>
        <h1 className="text-2xl font-display font-black text-white">Welcome to EcoVision AI</h1>
        <p className="text-white/40 text-sm mt-2">Smart Waste Management Platform</p>
      </div>

      {/* Feature pills */}
      <div className="grid grid-cols-3 gap-3 mb-8">
        {[
          { icon: Shield, label: 'AI Detection',   color: '#00ff88' },
          { icon: Zap,    label: 'EcoPoints',      color: '#fbbf24' },
          { icon: Globe,  label: 'City Analytics', color: '#00d4ff' },
        ].map((f) => (
          <div key={f.label} className="text-center p-3 rounded-xl"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <f.icon className="w-5 h-5 mx-auto mb-1" style={{ color: f.color }} />
            <span className="text-xs text-white/50">{f.label}</span>
          </div>
        ))}
      </div>

      {/* Google Sign In */}
      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleGoogleLogin}
        disabled={loading || demoLoading}
        className="w-full flex items-center justify-center gap-3 py-4 rounded-xl font-semibold text-sm transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed mb-3"
        style={{ background: 'white', color: '#1a1a1a', boxShadow: '0 4px 20px rgba(0,0,0,0.3)' }}
      >
        {loading ? (
          <div className="w-5 h-5 border-2 border-gray-300 border-t-gray-700 rounded-full animate-spin" />
        ) : (
          <svg className="w-5 h-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
        )}
        {loading ? 'Signing in...' : 'Continue with Google'}
      </motion.button>

      {/* Divider */}
      <div className="flex items-center gap-3 my-4">
        <div className="flex-1 h-px bg-white/10" />
        <span className="text-white/30 text-xs">or try demo</span>
        <div className="flex-1 h-px bg-white/10" />
      </div>

      {/* Demo Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleDemoCitizen}
          disabled={loading || demoLoading}
          className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
          style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.3)', color: '#00ff88' }}
        >
          {demoLoading
            ? <div className="w-4 h-4 border-2 border-eco-400/30 border-t-eco-400 rounded-full animate-spin" />
            : <Leaf className="w-4 h-4" />
          }
          Citizen Demo
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleDemoAdmin}
          disabled={loading || demoLoading}
          className="flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold transition-all disabled:opacity-50"
          style={{ background: 'rgba(139,92,246,0.1)', border: '1px solid rgba(139,92,246,0.3)', color: '#a78bfa' }}
        >
          <Shield className="w-4 h-4" />
          Admin Demo
        </motion.button>
      </div>

      <p className="text-center text-white/25 text-xs mt-6">
        Demo mode works without any API keys. For full features,
        configure Firebase + backend in <code className="text-white/40">.env</code>
      </p>
    </div>
  )
}
