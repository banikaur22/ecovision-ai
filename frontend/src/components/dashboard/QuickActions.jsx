import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { MapPin, MessageSquare, Trophy, Map, Target, Rss } from 'lucide-react'

const actions = [
  { label: 'Report Issue',  icon: MapPin,        to: '/report',       color: '#ff4444', bg: 'rgba(255,68,68,0.1)',   border: 'rgba(255,68,68,0.2)',   primary: true },
  { label: 'EcoBot AI',     icon: MessageSquare, to: '/ecobot',       color: '#00ff88', bg: 'rgba(0,255,136,0.1)',  border: 'rgba(0,255,136,0.2)' },
  { label: 'Leaderboard',   icon: Trophy,        to: '/leaderboard',  color: '#fbbf24', bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.2)' },
  { label: 'City Map',      icon: Map,           to: '/heatmap',      color: '#00d4ff', bg: 'rgba(0,212,255,0.1)',  border: 'rgba(0,212,255,0.2)' },
  { label: 'Challenges',    icon: Target,        to: '/challenges',   color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.2)' },
  { label: 'Social Feed',   icon: Rss,           to: '/social-feed',  color: '#fb923c', bg: 'rgba(251,146,60,0.1)', border: 'rgba(251,146,60,0.2)' },
]

export default function QuickActions() {
  const navigate = useNavigate()

  return (
    <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
      {actions.map((a, i) => (
        <motion.button
          key={a.label}
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: i * 0.05 }}
          whileHover={{ scale: 1.05, y: -2 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => navigate(a.to)}
          className="flex flex-col items-center gap-2 p-3 rounded-xl transition-all"
          style={{ background: a.bg, border: `1px solid ${a.border}` }}
        >
          <a.icon className="w-5 h-5" style={{ color: a.color }} />
          <span className="text-xs text-white/70 font-medium text-center leading-tight">{a.label}</span>
          {a.primary && (
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-red-500 animate-pulse" />
          )}
        </motion.button>
      ))}
    </div>
  )
}
