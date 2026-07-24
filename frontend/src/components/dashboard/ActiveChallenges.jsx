import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { Target, ChevronRight, Clock, Star } from 'lucide-react'
import { challengesAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'

const DEMO_CHALLENGES = [
  { id: 1, title: 'Clean Street Hero',    points: 200, deadline: '3 days', progress: 60, joined: true },
  { id: 2, title: 'Plastic Free Zone',    points: 150, deadline: '5 days', progress: 30, joined: false },
  { id: 3, title: 'E-Waste Warrior',      points: 300, deadline: '7 days', progress: 0,  joined: false },
]

export default function ActiveChallenges() {
  const navigate = useNavigate()

  const { data } = useQuery({
    queryKey: ['active-challenges'],
    queryFn: () => challengesAPI.getAll().then((r) => r.data),
    placeholderData: { challenges: DEMO_CHALLENGES },
  })

  const challenges = (data?.challenges || DEMO_CHALLENGES).slice(0, 3)

  return (
    <GlassCard className="p-5" style={{ border: '1px solid rgba(139,92,246,0.2)' }}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Target className="w-4 h-4 text-purple-400" /> Active Challenges
        </h3>
        <button onClick={() => navigate('/challenges')}
          className="text-xs text-white/40 hover:text-white flex items-center gap-1 transition-colors">
          All <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      <div className="space-y-3">
        {challenges.map((c) => (
          <div key={c.id}
            onClick={() => navigate('/challenges')}
            className="p-3 rounded-xl cursor-pointer transition-all hover:bg-white/5"
            style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-start justify-between gap-2 mb-2">
              <span className="text-white text-xs font-medium leading-tight">{c.title}</span>
              <div className="flex items-center gap-1 text-yellow-400 text-xs font-bold flex-shrink-0">
                <Star className="w-3 h-3" />+{c.points}
              </div>
            </div>
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-3 h-3 text-white/30" />
              <span className="text-white/30 text-[10px]">{c.deadline} left</span>
              {c.joined && (
                <span className="ml-auto px-1.5 py-0.5 rounded text-[10px] font-bold bg-eco-500/20 text-eco-400">Joined</span>
              )}
            </div>
            {c.joined && (
              <div className="progress-bar">
                <div className="progress-fill" style={{ width: `${c.progress}%` }} />
              </div>
            )}
          </div>
        ))}
      </div>
    </GlassCard>
  )
}
