import { motion } from 'framer-motion'
import { MapPin, TrendingUp, TrendingDown } from 'lucide-react'
import GlassCard from '@/components/ui/GlassCard'

const ZONES = [
  { zone: 'Connaught Place',  complaints: 145, resolved: 132, rate: 91, trend: 'up',   hotspot: true  },
  { zone: 'Rohini Sector 14', complaints: 98,  resolved: 76,  rate: 78, trend: 'down', hotspot: false },
  { zone: 'Lajpat Nagar',     complaints: 87,  resolved: 80,  rate: 92, trend: 'up',   hotspot: false },
  { zone: 'Dwarka Sector 10', complaints: 134, resolved: 89,  rate: 66, trend: 'down', hotspot: true  },
  { zone: 'Saket',            complaints: 56,  resolved: 54,  rate: 96, trend: 'up',   hotspot: false },
  { zone: 'Janakpuri',        complaints: 112, resolved: 67,  rate: 60, trend: 'down', hotspot: true  },
]

export default function ZoneHeatTable() {
  return (
    <GlassCard className="p-0 overflow-hidden">
      <div className="p-5 border-b border-white/5">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <MapPin className="w-5 h-5 text-red-400" /> Zone Analysis
        </h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5">
              {['Zone', 'Complaints', 'Resolved', 'Resolution Rate', 'Trend', 'Status'].map((h) => (
                <th key={h} className="px-5 py-3 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {ZONES.map((z, i) => (
              <motion.tr
                key={z.zone}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="hover:bg-white/5 transition-colors"
              >
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3 h-3 text-white/30" />
                    <span className="text-white font-medium">{z.zone}</span>
                  </div>
                </td>
                <td className="px-5 py-3 text-white/70 font-mono">{z.complaints}</td>
                <td className="px-5 py-3 text-white/70 font-mono">{z.resolved}</td>
                <td className="px-5 py-3">
                  <div className="flex items-center gap-2">
                    <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
                      <div className="h-full rounded-full transition-all duration-700"
                        style={{
                          width: `${z.rate}%`,
                          background: z.rate >= 85 ? '#00ff88' : z.rate >= 70 ? '#ffa500' : '#ff4444',
                        }} />
                    </div>
                    <span className="text-white/70 text-xs font-mono">{z.rate}%</span>
                  </div>
                </td>
                <td className="px-5 py-3">
                  <div className={`flex items-center gap-1 text-xs font-medium ${
                    z.trend === 'up' ? 'text-eco-400' : 'text-red-400'
                  }`}>
                    {z.trend === 'up' ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                    {z.trend === 'up' ? 'Improving' : 'Declining'}
                  </div>
                </td>
                <td className="px-5 py-3">
                  {z.hotspot ? (
                    <span className="badge-critical">🔥 Hotspot</span>
                  ) : (
                    <span className="badge-resolved">✓ Normal</span>
                  )}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </GlassCard>
  )
}
