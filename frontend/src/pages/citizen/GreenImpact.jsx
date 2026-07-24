import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Leaf, TrendingUp, Droplets, Wind, Sun, TreePine } from 'lucide-react'
import { analyticsAPI } from '@/lib/api'
import StatCard from '@/components/ui/StatCard'
import GlassCard from '@/components/ui/GlassCard'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

const IMPACT_DATA = Array.from({ length: 12 }, (_, i) => ({
  month: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][i],
  waste_kg: Math.floor(Math.random() * 500 + 200),
  co2_kg:   Math.floor(Math.random() * 200 + 100),
  trees:    Math.floor(Math.random() * 10 + 5),
}))

export default function GreenImpact() {
  const { data } = useQuery({
    queryKey: ['impact-metrics'],
    queryFn: () => analyticsAPI.getImpactMetrics().then((r) => r.data),
    placeholderData: {
      waste_removed_kg: 12450,
      co2_reduced_kg:   4820,
      trees_equivalent: 241,
      water_saved_l:    18600,
      complaints_resolved: 847,
      cleanup_events: 34,
    },
  })

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <Leaf className="w-6 h-6 text-eco-400" /> Green Impact Dashboard
        </h1>
        <p className="text-white/40 text-sm mt-1">Your contribution to a cleaner, greener India</p>
      </div>

      {/* Hero Impact */}
      <GlassCard className="p-8 text-center" style={{ border: '1px solid rgba(0,255,136,0.2)', boxShadow: '0 0 60px rgba(0,255,136,0.1)' }}>
        <motion.div
          animate={{ scale: [1, 1.05, 1] }}
          transition={{ duration: 3, repeat: Infinity }}
          className="text-6xl mb-4"
        >🌍</motion.div>
        <h2 className="text-3xl font-display font-black text-gradient mb-2">
          {(data?.waste_removed_kg || 12450).toLocaleString()} kg
        </h2>
        <p className="text-white/50">Total waste removed from your city</p>
        <div className="flex items-center justify-center gap-2 mt-3 text-eco-400 text-sm">
          <TrendingUp className="w-4 h-4" />
          <span>+23% improvement this month</span>
        </div>
      </GlassCard>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard title="CO₂ Reduced"       value={data?.co2_reduced_kg || 4820}    unit=" kg"  icon={Wind}     color="blue"   delay={0}   />
        <StatCard title="Trees Equivalent"  value={data?.trees_equivalent || 241}               icon={TreePine} color="green"  delay={0.1} />
        <StatCard title="Water Saved"       value={data?.water_saved_l || 18600}    unit=" L"   icon={Droplets} color="cyan"   delay={0.2} />
        <StatCard title="Issues Resolved"   value={data?.complaints_resolved || 847}            icon={Leaf}     color="green"  delay={0.3} />
        <StatCard title="Cleanup Events"    value={data?.cleanup_events || 34}                  icon={Sun}      color="yellow" delay={0.4} />
        <StatCard title="EcoScore"          value={92}                              unit="/100" icon={TrendingUp} color="purple" delay={0.5} />
      </div>

      {/* Impact Chart */}
      <GlassCard className="p-6">
        <h3 className="text-white font-semibold mb-4">Monthly Impact Trend</h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={IMPACT_DATA}>
            <defs>
              <linearGradient id="gradWaste" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#00ff88" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
            <XAxis dataKey="month" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={{ background: 'rgba(10,15,30,0.95)', border: '1px solid rgba(0,255,136,0.2)', borderRadius: '12px', color: 'white' }} />
            <Area type="monotone" dataKey="waste_kg" stroke="#00ff88" strokeWidth={2} fill="url(#gradWaste)" name="Waste (kg)" />
          </AreaChart>
        </ResponsiveContainer>
      </GlassCard>

      {/* Before/After Section */}
      <GlassCard className="p-6">
        <h3 className="text-white font-semibold mb-4">Before vs After Cleanups</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {[1, 2].map((i) => (
            <div key={i} className="rounded-xl overflow-hidden" style={{ border: '1px solid rgba(255,255,255,0.1)' }}>
              <div className="grid grid-cols-2 h-32">
                <div className="relative flex items-center justify-center text-4xl"
                  style={{ background: 'rgba(255,68,68,0.1)' }}>
                  🗑️
                  <span className="absolute bottom-2 left-2 text-xs text-red-400 font-semibold">Before</span>
                </div>
                <div className="relative flex items-center justify-center text-4xl"
                  style={{ background: 'rgba(0,255,136,0.1)' }}>
                  🌿
                  <span className="absolute bottom-2 right-2 text-xs text-eco-400 font-semibold">After</span>
                </div>
              </div>
              <div className="p-3 text-xs text-white/50">
                Cleanup #{i} • Zone {i === 1 ? 'A' : 'B'} • {i === 1 ? '3 days ago' : '1 week ago'}
              </div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
