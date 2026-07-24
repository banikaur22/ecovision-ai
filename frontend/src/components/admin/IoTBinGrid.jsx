import { motion } from 'framer-motion'
import { Cpu, AlertTriangle, CheckCircle, Clock, Wifi } from 'lucide-react'
import { useIoTStore } from '@/store/iotStore'
import GlassCard from '@/components/ui/GlassCard'

const DEMO_BINS = Array.from({ length: 12 }, (_, i) => ({
  id: `B-${String(i + 1).padStart(3, '0')}`,
  location: `Zone ${String.fromCharCode(65 + Math.floor(i / 3))}-${(i % 3) + 1}`,
  fill_level: [92, 45, 78, 23, 88, 61, 34, 95, 52, 71, 18, 83][i],
  type: ['plastic', 'organic', 'mixed', 'ewaste', 'plastic', 'organic', 'mixed', 'plastic', 'organic', 'ewaste', 'mixed', 'plastic'][i],
  battery: [87, 92, 45, 78, 23, 95, 67, 34, 88, 56, 91, 72][i],
  last_updated: new Date(Date.now() - Math.random() * 3600000),
}))

export default function IoTBinGrid() {
  const { bins } = useIoTStore()
  const displayBins = bins.length > 0 ? bins : DEMO_BINS

  const getFillColor = (level) => {
    if (level >= 85) return '#ff4444'
    if (level >= 60) return '#ffa500'
    return '#00ff88'
  }

  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Cpu className="w-5 h-5 text-cyber-400" /> IoT Smart Bin Network
        </h3>
        <div className="flex items-center gap-3 text-xs text-white/40">
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-400" /> Critical ≥85%</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-orange-400" /> Warning ≥60%</span>
          <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-eco-400" /> Normal</span>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
        {displayBins.map((bin, i) => {
          const color = getFillColor(bin.fill_level)
          return (
            <motion.div
              key={bin.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.03 }}
              className="p-3 rounded-xl cursor-pointer transition-all hover:scale-105 group"
              style={{ background: `${color}08`, border: `1px solid ${color}25` }}
            >
              {/* Bin Visual */}
              <div className="relative w-10 h-12 mx-auto mb-2">
                <div className="absolute inset-0 rounded-b-lg border-2 overflow-hidden"
                  style={{ borderColor: color, background: 'rgba(0,0,0,0.4)' }}>
                  <motion.div
                    className="absolute bottom-0 left-0 right-0"
                    style={{ background: `${color}50` }}
                    initial={{ height: 0 }}
                    animate={{ height: `${bin.fill_level}%` }}
                    transition={{ duration: 1.2, delay: i * 0.05 }}
                  />
                </div>
                {/* Lid */}
                <div className="absolute -top-1 left-1/2 -translate-x-1/2 w-12 h-1.5 rounded-full"
                  style={{ background: color }} />
                {bin.fill_level >= 85 && (
                  <AlertTriangle className="absolute -top-3 -right-2 w-3.5 h-3.5 text-red-400 animate-pulse" />
                )}
              </div>

              <div className="text-center">
                <div className="text-xs font-bold font-mono" style={{ color }}>{bin.fill_level}%</div>
                <div className="text-[10px] text-white/50 truncate">{bin.id}</div>
                <div className="text-[10px] text-white/30 truncate">{bin.location}</div>
              </div>

              {/* Battery */}
              <div className="mt-2 flex items-center gap-1">
                <div className="flex-1 h-1 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
                  <div className="h-full rounded-full"
                    style={{ width: `${bin.battery}%`, background: bin.battery > 30 ? '#00ff88' : '#ff4444' }} />
                </div>
                <span className="text-[9px] text-white/30">{bin.battery}%</span>
              </div>
            </motion.div>
          )
        })}
      </div>
    </GlassCard>
  )
}
