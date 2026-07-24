import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Star, Gift, History, TrendingUp } from 'lucide-react'
import { rewardsAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import StatCard from '@/components/ui/StatCard'
import toast from 'react-hot-toast'
import { CircularProgressbar, buildStyles } from 'react-circular-progressbar'
import 'react-circular-progressbar/dist/styles.css'

export default function EcoPoints() {
  const qc = useQueryClient()
  const { data: points } = useQuery({ queryKey: ['eco-points'], queryFn: () => rewardsAPI.getMyPoints().then(r => r.data) })
  const { data: rewards } = useQuery({ queryKey: ['available-rewards'], queryFn: () => rewardsAPI.getAvailableRewards().then(r => r.data) })
  const { data: history } = useQuery({ queryKey: ['points-history'], queryFn: () => rewardsAPI.getHistory().then(r => r.data) })

  const { mutate: claimReward } = useMutation({
    mutationFn: (id) => rewardsAPI.claimReward(id),
    onSuccess: () => {
      toast.success('Reward claimed! 🎁')
      qc.invalidateQueries({ queryKey: ['eco-points'] })
      qc.invalidateQueries({ queryKey: ['available-rewards'] })
    },
    onError: () => toast.error('Failed to claim reward'),
  })

  const total = points?.total || 0
  const nextTier = points?.next_tier || 500
  const progress = Math.min((total / nextTier) * 100, 100)

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
        <Star className="w-6 h-6 text-yellow-400" /> EcoPoints & Rewards
      </h1>

      {/* Points Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="p-6 text-center md:col-span-1" style={{ border: '1px solid rgba(251,191,36,0.3)' }}>
          <div className="w-32 h-32 mx-auto mb-4">
            <CircularProgressbar value={progress} text={`${total}`}
              styles={buildStyles({ textSize: '16px', textColor: '#fbbf24', pathColor: '#fbbf24', trailColor: 'rgba(255,255,255,0.1)' })} />
          </div>
          <div className="text-yellow-400 font-bold text-lg">{points?.tier || 'Bronze'} Tier</div>
          <div className="text-white/40 text-sm mt-1">{nextTier - total} pts to next tier</div>
        </GlassCard>

        <div className="md:col-span-2 grid grid-cols-2 gap-4">
          <StatCard title="Total Points"   value={total}              icon={Star}       color="yellow" />
          <StatCard title="Global Rank"    value={points?.rank || 0}  icon={TrendingUp} color="blue"   prefix="#" />
          <StatCard title="Rewards Claimed" value={0}                 icon={Gift}       color="purple" />
          <StatCard title="Streak Days"    value={7}                  icon={Star}       color="green"  />
        </div>
      </div>

      {/* Available Rewards */}
      <GlassCard className="p-6">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Gift className="w-5 h-5 text-purple-400" /> Available Rewards
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {(rewards?.rewards || [
            { id: 'r1', title: 'Amazon ₹100 Voucher', points_cost: 500,  category: 'voucher',     can_claim: total >= 500 },
            { id: 'r2', title: 'EcoVision Certificate', points_cost: 200, category: 'certificate', can_claim: total >= 200 },
            { id: 'r3', title: 'Plant a Tree',          points_cost: 300, category: 'impact',      can_claim: total >= 300 },
          ]).map((r) => (
            <div key={r.id} className="p-4 rounded-xl"
              style={{ background: r.can_claim ? 'rgba(0,255,136,0.05)' : 'rgba(255,255,255,0.03)', border: `1px solid ${r.can_claim ? 'rgba(0,255,136,0.2)' : 'rgba(255,255,255,0.08)'}` }}>
              <div className="text-2xl mb-2">{r.category === 'voucher' ? '🎁' : r.category === 'certificate' ? '📜' : '🌳'}</div>
              <div className="text-white font-medium text-sm">{r.title}</div>
              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center gap-1 text-yellow-400 text-sm font-bold">
                  <Star className="w-3 h-3" />{r.points_cost}
                </div>
                <button disabled={!r.can_claim} onClick={() => r.can_claim && claimReward(r.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${r.can_claim ? 'btn-primary' : 'opacity-30 cursor-not-allowed bg-white/10 text-white/50'}`}>
                  {r.can_claim ? 'Claim' : 'Locked'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* Points History */}
      <GlassCard className="p-6">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <History className="w-5 h-5 text-cyber-400" /> Points History
        </h3>
        <div className="space-y-2">
          {(history?.transactions || [
            { id: 1, action: 'report_verified',    points: 50,  description: 'Complaint verified',    created_at: new Date().toISOString() },
            { id: 2, action: 'challenge_complete', points: 200, description: 'Challenge completed',   created_at: new Date(Date.now() - 86400000).toISOString() },
            { id: 3, action: 'before_after',       points: 100, description: 'Before/After uploaded', created_at: new Date(Date.now() - 172800000).toISOString() },
          ]).map((t) => (
            <div key={t.id} className="flex items-center justify-between p-3 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.03)' }}>
              <div>
                <div className="text-white text-sm">{t.description}</div>
                <div className="text-white/30 text-xs">{new Date(t.created_at).toLocaleDateString()}</div>
              </div>
              <div className={`font-bold text-sm ${t.points > 0 ? 'text-eco-400' : 'text-red-400'}`}>
                {t.points > 0 ? '+' : ''}{t.points} pts
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
