import { motion } from 'framer-motion'
import { Star, TrendingUp, Gift, ChevronRight } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'
import GlassCard from '@/components/ui/GlassCard'

export default function EcoPointsWidget({ points }) {
  const navigate = useNavigate()
  const total    = points?.total || 0
  const nextTier = points?.next_tier || 1000
  const progress = Math.min((total / nextTier) * 100, 100)
  const tier     = points?.tier || 'Bronze'

  const tierColors = {
    Bronze:   '#cd7f32',
    Silver:   '#c0c0c0',
    Gold:     '#ffd700',
    Platinum: '#00d4ff',
    Diamond:  '#8b5cf6',
  }

  return (
    <GlassCard className="p-5" style={{ border: '1px solid rgba(251,191,36,0.2)' }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Star className="w-4 h-4 text-yellow-400" /> EcoPoints
        </h3>
        <button onClick={() => navigate('/eco-points')}
          className="text-white/40 hover:text-white transition-colors">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center gap-4">
        {/* Circular Progress */}
        <div className="w-20 h-20 flex-shrink-0">
          <CircularProgressbar
            value={progress}
            text={`${Math.round(progress)}%`}
            styles={buildStyles({
              textSize:       '22px',
              textColor:      '#fbbf24',
              pathColor:      '#fbbf24',
              trailColor:     'rgba(255,255,255,0.1)',
              pathTransitionDuration: 1,
            })}
          />
        </div>

        <div className="flex-1">
          <div className="text-3xl font-display font-black text-yellow-400">{total.toLocaleString()}</div>
          <div className="text-white/40 text-xs mt-0.5">Total EcoPoints</div>

          <div className="flex items-center gap-2 mt-2">
            <span className="px-2 py-0.5 rounded-full text-xs font-bold"
              style={{ background: `${tierColors[tier]}20`, color: tierColors[tier], border: `1px solid ${tierColors[tier]}40` }}>
              {tier} Tier
            </span>
            <span className="text-white/30 text-xs">{nextTier - total} to next</span>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mt-4 space-y-2">
        {(points?.recent || [
          { action: 'Complaint verified', pts: +50, time: '2h ago' },
          { action: 'Challenge completed', pts: +200, time: '1d ago' },
          { action: 'Before/After upload', pts: +100, time: '2d ago' },
        ]).slice(0, 3).map((item, i) => (
          <div key={i} className="flex items-center justify-between text-xs">
            <span className="text-white/50">{item.action}</span>
            <span className="text-yellow-400 font-semibold">+{item.pts}</span>
          </div>
        ))}
      </div>

      <button onClick={() => navigate('/eco-points')}
        className="w-full mt-4 py-2 rounded-xl text-xs font-medium text-yellow-400 transition-all hover:bg-yellow-400/10"
        style={{ border: '1px solid rgba(251,191,36,0.2)' }}>
        View Rewards & History
      </button>
    </GlassCard>
  )
}
