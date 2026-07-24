import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Trophy, Star, Crown, Medal, TrendingUp, Users, Building2, GraduationCap } from 'lucide-react'
import { rewardsAPI } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import GlassCard from '@/components/ui/GlassCard'

const TABS = [
  { id: 'users',    label: 'Top Citizens',  icon: Users },
  { id: 'colonies', label: 'Top Colonies',  icon: Building2 },
  { id: 'campuses', label: 'Top Campuses',  icon: GraduationCap },
]

const RANK_COLORS = ['#ffd700', '#c0c0c0', '#cd7f32']
const RANK_ICONS  = [Crown, Medal, Medal]

export default function Leaderboard() {
  const [activeTab, setActiveTab] = useState('users')
  const { user } = useAuthStore()

  const { data: leaderboard, isLoading } = useQuery({
    queryKey: ['leaderboard', activeTab],
    queryFn: () => rewardsAPI.getLeaderboard(activeTab).then((r) => r.data),
  })

  const myRank = leaderboard?.my_rank
  const entries = leaderboard?.entries || []

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div className="text-center">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200 }}
          className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
          style={{ background: 'linear-gradient(135deg, #ffd700, #ff6b35)' }}
        >
          <Trophy className="w-8 h-8 text-white" />
        </motion.div>
        <h1 className="text-3xl font-display font-black text-white">EcoLeaderboard</h1>
        <p className="text-white/40 text-sm mt-1">Top contributors making India cleaner</p>
      </div>

      {/* My Rank Banner */}
      {myRank && (
        <GlassCard className="p-4" style={{ border: '1px solid rgba(251,191,36,0.3)' }}>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center text-xl font-black"
              style={{ background: 'rgba(251,191,36,0.2)', color: '#fbbf24' }}>
              #{myRank.rank}
            </div>
            <div className="flex-1">
              <div className="text-white font-semibold">Your Ranking</div>
              <div className="text-white/40 text-sm">{myRank.points} EcoPoints • Top {myRank.percentile}%</div>
            </div>
            <div className="text-right">
              <div className="text-yellow-400 font-bold">{myRank.points}</div>
              <div className="text-white/30 text-xs">points</div>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Tabs */}
      <div className="flex gap-2 p-1 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all ${
              activeTab === tab.id ? 'text-white' : 'text-white/40 hover:text-white/70'
            }`}
            style={activeTab === tab.id ? {
              background: 'linear-gradient(135deg, rgba(0,255,136,0.15), rgba(0,212,255,0.15))',
              border: '1px solid rgba(0,255,136,0.2)',
            } : {}}
          >
            <tab.icon className="w-4 h-4" />
            <span className="hidden sm:block">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Top 3 Podium */}
      {entries.length >= 3 && (
        <div className="flex items-end justify-center gap-4 py-6">
          {[entries[1], entries[0], entries[2]].map((entry, i) => {
            const rank = i === 0 ? 2 : i === 1 ? 1 : 3
            const heights = ['h-24', 'h-32', 'h-20']
            const RankIcon = RANK_ICONS[rank - 1]
            return (
              <motion.div
                key={entry?.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="flex flex-col items-center gap-2"
              >
                <img
                  src={entry?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry?.name}`}
                  alt={entry?.name}
                  className="w-12 h-12 rounded-full border-2"
                  style={{ borderColor: RANK_COLORS[rank - 1] }}
                />
                <div className="text-center">
                  <div className="text-white text-xs font-semibold">{entry?.name?.split(' ')[0]}</div>
                  <div className="text-xs font-mono" style={{ color: RANK_COLORS[rank - 1] }}>{entry?.points} pts</div>
                </div>
                <div
                  className={`w-20 ${heights[i]} rounded-t-xl flex items-center justify-center`}
                  style={{ background: `${RANK_COLORS[rank - 1]}20`, border: `1px solid ${RANK_COLORS[rank - 1]}40` }}
                >
                  <RankIcon className="w-6 h-6" style={{ color: RANK_COLORS[rank - 1] }} />
                </div>
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Full List */}
      <GlassCard className="overflow-hidden p-0" animate={false}>
        <div className="p-4 border-b border-white/5">
          <h3 className="text-white font-semibold">Full Rankings</h3>
        </div>
        <div className="divide-y divide-white/5">
          {isLoading ? (
            Array.from({ length: 10 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4 p-4">
                <div className="skeleton w-8 h-8 rounded-full" />
                <div className="skeleton w-8 h-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-32 rounded" />
                  <div className="skeleton h-3 w-20 rounded" />
                </div>
                <div className="skeleton h-6 w-16 rounded" />
              </div>
            ))
          ) : (
            entries.map((entry, i) => (
              <motion.div
                key={entry.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className={`flex items-center gap-4 p-4 transition-colors hover:bg-white/5 ${
                  entry.id === user?.id ? 'bg-eco-500/10' : ''
                }`}
              >
                {/* Rank */}
                <div className={`w-8 text-center font-bold text-sm ${
                  i === 0 ? 'text-yellow-400' : i === 1 ? 'text-gray-300' : i === 2 ? 'text-orange-400' : 'text-white/30'
                }`}>
                  {i < 3 ? ['🥇','🥈','🥉'][i] : `#${i + 1}`}
                </div>

                {/* Avatar */}
                <img
                  src={entry.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.name}`}
                  alt={entry.name}
                  className="w-10 h-10 rounded-full border border-white/10"
                />

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-white font-medium text-sm truncate">{entry.name}</span>
                    {entry.id === user?.id && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-eco-500/20 text-eco-400">You</span>
                    )}
                  </div>
                  <div className="text-white/40 text-xs">{entry.city} • {entry.reports_count} reports</div>
                </div>

                {/* Points */}
                <div className="text-right">
                  <div className="flex items-center gap-1 text-yellow-400 font-bold text-sm">
                    <Star className="w-3 h-3" />
                    {entry.points?.toLocaleString()}
                  </div>
                  {entry.trend && (
                    <div className="flex items-center gap-1 text-xs text-eco-400 justify-end">
                      <TrendingUp className="w-3 h-3" />
                      +{entry.trend}
                    </div>
                  )}
                </div>
              </motion.div>
            ))
          )}
        </div>
      </GlassCard>
    </div>
  )
}
