import { useQuery } from '@tanstack/react-query'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts'
import { analyticsAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import { TrendingUp } from 'lucide-react'

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card p-3 text-xs">
      <p className="text-white/60 mb-2">{label}</p>
      {payload.map((p) => (
        <div key={p.name} className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-white/70">{p.name}:</span>
          <span className="text-white font-semibold">{p.value}</span>
        </div>
      ))}
    </div>
  )
}

// Mock data for demo
const MOCK_DATA = Array.from({ length: 14 }, (_, i) => ({
  date: new Date(Date.now() - (13 - i) * 86400000).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
  reported:  Math.floor(Math.random() * 80 + 40),
  resolved:  Math.floor(Math.random() * 60 + 20),
  critical:  Math.floor(Math.random() * 20 + 5),
}))

export default function WasteTrendChart() {
  const { data } = useQuery({
    queryKey: ['waste-trends'],
    queryFn: () => analyticsAPI.getWasteTrends({ range: '14d' }).then((r) => r.data),
    placeholderData: { data: MOCK_DATA },
  })

  const chartData = data?.data || MOCK_DATA

  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-white font-semibold flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-eco-400" /> Complaint Trends
          </h3>
          <p className="text-white/40 text-xs mt-1">Last 14 days</p>
        </div>
        <div className="flex gap-4 text-xs">
          {[
            { label: 'Reported', color: '#00d4ff' },
            { label: 'Resolved', color: '#00ff88' },
            { label: 'Critical',  color: '#ff4444' },
          ].map((l) => (
            <div key={l.label} className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 rounded" style={{ background: l.color }} />
              <span className="text-white/50">{l.label}</span>
            </div>
          ))}
        </div>
      </div>

      <ResponsiveContainer width="100%" height={220}>
        <AreaChart data={chartData} margin={{ top: 5, right: 5, bottom: 5, left: -20 }}>
          <defs>
            <linearGradient id="gradReported" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#00d4ff" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#00d4ff" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradResolved" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#00ff88" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#00ff88" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gradCritical" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#ff4444" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#ff4444" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="date" tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: 'rgba(255,255,255,0.3)', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip content={<CustomTooltip />} />
          <Area type="monotone" dataKey="reported" stroke="#00d4ff" strokeWidth={2} fill="url(#gradReported)" />
          <Area type="monotone" dataKey="resolved"  stroke="#00ff88" strokeWidth={2} fill="url(#gradResolved)" />
          <Area type="monotone" dataKey="critical"  stroke="#ff4444" strokeWidth={2} fill="url(#gradCritical)" />
        </AreaChart>
      </ResponsiveContainer>
    </GlassCard>
  )
}
