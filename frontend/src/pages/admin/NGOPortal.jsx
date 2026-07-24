import { useQuery } from '@tanstack/react-query'
import { Building2, Calendar, Users, Star } from 'lucide-react'
import { ngoAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'

export default function NGOPortal() {
  const { data: ngos }   = useQuery({ queryKey: ['ngos'],   queryFn: () => ngoAPI.getAll().then(r => r.data) })
  const { data: events } = useQuery({ queryKey: ['events'], queryFn: () => ngoAPI.getCleanupEvents().then(r => r.data) })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
        <Building2 className="w-6 h-6 text-eco-400" /> NGO & Partner Portal
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <GlassCard className="p-6">
          <h3 className="text-white font-semibold mb-4">Partner NGOs</h3>
          <div className="space-y-3">
            {(ngos?.ngos || []).map(n => (
              <div key={n.id} className="flex items-center gap-3 p-3 rounded-xl"
                style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                <div className="w-10 h-10 rounded-xl bg-eco-500/20 flex items-center justify-center text-lg">🌿</div>
                <div className="flex-1">
                  <div className="text-white font-medium text-sm">{n.name}</div>
                  <div className="text-white/40 text-xs">{n.city} • {n.category}</div>
                </div>
                <div className="flex items-center gap-1 text-yellow-400 text-xs">
                  <Star className="w-3 h-3" />{n.rating}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
            <Calendar className="w-4 h-4 text-cyber-400" /> Upcoming Events
          </h3>
          <div className="space-y-3">
            {(events?.events || []).map(e => (
              <div key={e.id} className="p-3 rounded-xl"
                style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.1)' }}>
                <div className="text-white font-medium text-sm">{e.title}</div>
                <div className="text-white/40 text-xs mt-1">{e.address}</div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-white/30 text-xs">{new Date(e.event_date).toLocaleDateString()}</span>
                  <span className="text-yellow-400 text-xs font-semibold">+{e.points_reward} pts</span>
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </div>
    </div>
  )
}
