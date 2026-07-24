import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Target, Clock, Star, Users, CheckCircle } from 'lucide-react'
import { challengesAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import toast from 'react-hot-toast'

export default function Challenges() {
  const qc = useQueryClient()
  const { data } = useQuery({ queryKey: ['challenges'], queryFn: () => challengesAPI.getAll().then(r => r.data) })
  const { mutate: join } = useMutation({
    mutationFn: (id) => challengesAPI.join(id),
    onSuccess: () => { toast.success('Joined challenge! 🎯'); qc.invalidateQueries({ queryKey: ['challenges'] }) },
  })

  const challenges = data?.challenges || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <Target className="w-6 h-6 text-purple-400" /> Community Challenges
        </h1>
        <p className="text-white/40 text-sm mt-1">Complete challenges, earn EcoPoints, make a difference</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {challenges.map((c, i) => (
          <motion.div key={c.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <GlassCard className="p-5 h-full" hover animate={false}>
              <div className="flex items-start justify-between mb-3">
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-xl"
                  style={{ background: 'rgba(139,92,246,0.15)', border: '1px solid rgba(139,92,246,0.3)' }}>
                  {c.category === 'cleanup' ? '🧹' : c.category === 'recycling' ? '♻️' : c.category === 'ewaste' ? '💻' : '🌿'}
                </div>
                <div className="flex items-center gap-1 text-yellow-400 font-bold text-sm">
                  <Star className="w-4 h-4" />+{c.points}
                </div>
              </div>
              <h3 className="text-white font-semibold mb-1">{c.title}</h3>
              <p className="text-white/50 text-sm mb-3">{c.description}</p>
              <div className="flex items-center gap-3 text-xs text-white/40 mb-4">
                <div className="flex items-center gap-1"><Clock className="w-3 h-3" />{c.deadline ? new Date(c.deadline).toLocaleDateString() : 'Ongoing'}</div>
              </div>
              {c.joined ? (
                <div>
                  <div className="flex items-center justify-between text-xs mb-1">
                    <span className="text-white/50">Progress</span>
                    <span className="text-eco-400">{c.progress || 0}%</span>
                  </div>
                  <div className="progress-bar"><div className="progress-fill" style={{ width: `${c.progress || 0}%` }} /></div>
                </div>
              ) : (
                <button onClick={() => join(c.id)} className="btn-primary w-full text-sm py-2">Join Challenge</button>
              )}
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
