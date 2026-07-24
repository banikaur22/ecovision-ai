import { motion } from 'framer-motion'
import { Bell, AlertTriangle, CheckCircle, Info, Cpu } from 'lucide-react'
import { useIoTStore } from '@/store/iotStore'
import GlassCard from '@/components/ui/GlassCard'
import { formatDistanceToNow } from 'date-fns'

const DEMO_ALERTS = [
  { id: 1, type: 'critical', message: 'Bin #B-047 at 94% capacity — Zone C', timestamp: new Date(Date.now() - 300000), source: 'IoT' },
  { id: 2, type: 'warning',  message: 'New complaint cluster in Sector 8',    timestamp: new Date(Date.now() - 900000), source: 'AI' },
  { id: 3, type: 'info',     message: 'Route optimization completed — 3 trucks', timestamp: new Date(Date.now() - 1800000), source: 'System' },
  { id: 4, type: 'success',  message: 'Zone A cleanup verified — 12 complaints resolved', timestamp: new Date(Date.now() - 3600000), source: 'Admin' },
  { id: 5, type: 'critical', message: 'Hazardous waste detected — Whitefield', timestamp: new Date(Date.now() - 7200000), source: 'AI' },
]

const alertConfig = {
  critical: { icon: AlertTriangle, color: '#ff4444', bg: 'rgba(255,68,68,0.1)' },
  warning:  { icon: AlertTriangle, color: '#ffa500', bg: 'rgba(255,165,0,0.1)' },
  info:     { icon: Info,          color: '#00d4ff', bg: 'rgba(0,212,255,0.1)' },
  success:  { icon: CheckCircle,   color: '#00ff88', bg: 'rgba(0,255,136,0.1)' },
}

export default function RecentAlerts() {
  const { alerts } = useIoTStore()
  const displayAlerts = alerts.length > 0 ? alerts.slice(0, 5) : DEMO_ALERTS

  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Bell className="w-5 h-5 text-yellow-400" /> Recent Alerts
        </h3>
        <span className="text-xs text-white/30">{displayAlerts.length} alerts</span>
      </div>

      <div className="space-y-2">
        {displayAlerts.map((alert, i) => {
          const config = alertConfig[alert.type] || alertConfig.info
          return (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="flex gap-3 p-3 rounded-xl"
              style={{ background: config.bg, border: `1px solid ${config.color}20` }}
            >
              <config.icon className="w-4 h-4 flex-shrink-0 mt-0.5" style={{ color: config.color }} />
              <div className="flex-1 min-w-0">
                <p className="text-white/80 text-xs leading-relaxed">{alert.message}</p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-white/30 text-[10px]">
                    {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                  </span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-medium"
                    style={{ background: `${config.color}20`, color: config.color }}>
                    {alert.source}
                  </span>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </GlassCard>
  )
}
