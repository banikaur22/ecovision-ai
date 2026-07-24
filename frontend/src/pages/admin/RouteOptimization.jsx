import { useQuery, useMutation } from '@tanstack/react-query'
import { Truck, Zap, MapPin, Clock } from 'lucide-react'
import { iotAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import StatCard from '@/components/ui/StatCard'
import toast from 'react-hot-toast'

export default function RouteOptimization() {
  const { data } = useQuery({ queryKey: ['routes'], queryFn: () => iotAPI.getRoutes().then(r => r.data) })
  const { mutate: optimize, isPending } = useMutation({
    mutationFn: () => iotAPI.optimizeRoutes(),
    onSuccess: (data) => toast.success(`Routes optimized! Saved ${data.data.distance_saved}`),
  })

  const routes = data?.routes || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <Truck className="w-6 h-6 text-cyber-400" /> Route Optimization
        </h1>
        <button onClick={() => optimize()} disabled={isPending} className="btn-primary flex items-center gap-2">
          <Zap className="w-4 h-4" />{isPending ? 'Optimizing...' : 'AI Optimize Routes'}
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Active Trucks"  value={3}    icon={Truck}  color="blue"   />
        <StatCard title="Total Distance" value={29.1} unit=" km"    color="green"  />
        <StatCard title="Bins to Empty"  value={7}    icon={MapPin} color="orange" />
        <StatCard title="Est. Time"      value={75}   unit=" min"   color="purple" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {routes.map((route, i) => (
          <GlassCard key={route.id} className="p-5" delay={i * 0.1}>
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Truck className="w-5 h-5 text-cyber-400" />
                <span className="text-white font-semibold">{route.truck_id}</span>
              </div>
              <span className={`px-2 py-1 rounded-full text-xs font-semibold ${
                route.status === 'active' ? 'badge-inprogress' : 'badge-pending'
              }`}>{route.status}</span>
            </div>
            <div className="text-white/50 text-sm mb-3">Driver: {route.driver}</div>
            <div className="flex items-center gap-4 text-sm text-white/60">
              <div className="flex items-center gap-1"><MapPin className="w-3 h-3" />{route.bins.length} bins</div>
              <div className="flex items-center gap-1"><Truck className="w-3 h-3" />{route.distance} km</div>
              <div className="flex items-center gap-1"><Clock className="w-3 h-3" />{route.eta}</div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1">
              {route.bins.map(b => (
                <span key={b} className="px-2 py-0.5 rounded text-[10px] font-mono text-white/50"
                  style={{ background: 'rgba(255,255,255,0.05)' }}>{b}</span>
              ))}
            </div>
          </GlassCard>
        ))}
      </div>
    </div>
  )
}
