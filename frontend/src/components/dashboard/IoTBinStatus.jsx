import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Cpu, AlertTriangle, ChevronRight, Wifi } from 'lucide-react'
import { useIoTStore } from '@/store/iotStore'
import GlassCard from '@/components/ui/GlassCard'

export default function IoTBinStatus() {
  const navigate = useNavigate()
  const { bins, connected, getCriticalBins, getAverageFill } = useIoTStore()

  const criticalBins = getCriticalBins()
  const avgFill      = getAverageFill()

  // Demo bins if no real data
  const demoBins = bins.length > 0 ? bins.slice(0, 6) : Array.from({ length: 6 }, (_, i) => ({
    id: `bin-${i}`,
    location: `Zone ${String.fromCharCode(65 + i)}`,
    fill_level: [92, 45, 78, 23, 88, 61][i],
    status: ['critical', 'normal', 'warning', 'normal', 'critical', 'warning'][i],
    type: ['plastic', 'organic', 'mixed', 'ewaste', 'plastic', 'organic'][i],
  }))

  const getFillColor = (level) => {
    if (level >= 85) return '#ff4444'
    if (level >= 60) return '#ffa500'
    return '#00ff88'
  }

  return (
    <GlassCard className="p-0 overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-white/5">
        <div className="flex items-center gap-2">
          <Cpu className="w-4 h-4 text-cyber-400" />
          <h3 className="text-white font-semibold">IoT Smart Bins</h3>
          <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${
            connected ? 'text-eco-400 bg-eco-500/10' : 'text-red-400 bg-red-500/10'
          }`}>
            <Wifi className="w-2.5 h-2.5" />
            {connected ? 'Live' : 'Demo'}
          </div>
        </div>
        <button onClick={() => navigate('/admin/iot-bins')}
          className="text-xs text-white/40 hover:text-white flex items-center gap-1 transition-colors">
          Manage <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-px border-b border-white/5">
        {[
          { label: 'Avg Fill',  value: `${avgFill || 62}%`,  color: getFillColor(avgFill || 62) },
          { label: 'Critical',  value: criticalBins.length || 2, color: '#ff4444' },
          { label: 'Total',     value: demoBins.length,          color: '#00d4ff' },
        ].map((s) => (
          <div key={s.label} className="p-3 text-center" style={{ background: 'rgba(255,255,255,0.02)' }}>
            <div className="text-lg font-bold font-mono" style={{ color: s.color }}>{s.value}</div>
            <div className="text-white/40 text-[10px]">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Bin Grid */}
      <div className="p-4 grid grid-cols-3 gap-3">
        {demoBins.map((bin, i) => {
          const color = getFillColor(bin.fill_level)
          return (
            <motion.div
              key={bin.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.05 }}
              className="p-3 rounded-xl text-center cursor-pointer transition-all hover:scale-105"
              style={{ background: `${color}10`, border: `1px solid ${color}30` }}
            >
              {/* Bin visual */}
              <div className="relative w-8 h-10 mx-auto mb-2">
                <div className="absolute inset-0 rounded-b-lg border-2 overflow-hidden"
                  style={{ borderColor: color, background: 'rgba(0,0,0,0.3)' }}>
                  <motion.div
                    className="absolute bottom-0 left-0 right-0 rounded-b-md"
                    style={{ background: `${color}60` }}
                    initial={{ height: 0 }}
                    animate={{ height: `${bin.fill_level}%` }}
                    transition={{ duration: 1, delay: i * 0.1 }}
                  />
                </div>
                {bin.fill_level >= 85 && (
                  <AlertTriangle className="absolute -top-2 -right-2 w-3 h-3 text-red-400 animate-pulse" />
                )}
              </div>
              <div className="text-xs font-bold" style={{ color }}>{bin.fill_level}%</div>
              <div className="text-[10px] text-white/40 truncate">{bin.location}</div>
            </motion.div>
          )
        })}
      </div>
    </GlassCard>
  )
}
