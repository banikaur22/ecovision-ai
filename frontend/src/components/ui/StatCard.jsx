import { motion } from 'framer-motion'
import CountUp from 'react-countup'
import { useInView } from 'react-intersection-observer'
import { TrendingUp, TrendingDown, Minus } from 'lucide-react'

export default function StatCard({
  title, value, unit = '', icon: Icon, color = 'green',
  trend, trendValue, subtitle, delay = 0, prefix = ''
}) {
  const { ref, inView } = useInView({ triggerOnce: true })

  const colorMap = {
    green:  { text: '#00ff88', bg: 'rgba(0,255,136,0.1)',  border: 'rgba(0,255,136,0.2)',  glow: 'rgba(0,255,136,0.3)' },
    blue:   { text: '#00d4ff', bg: 'rgba(0,212,255,0.1)',  border: 'rgba(0,212,255,0.2)',  glow: 'rgba(0,212,255,0.3)' },
    purple: { text: '#8b5cf6', bg: 'rgba(139,92,246,0.1)', border: 'rgba(139,92,246,0.2)', glow: 'rgba(139,92,246,0.3)' },
    orange: { text: '#ff6b35', bg: 'rgba(255,107,53,0.1)', border: 'rgba(255,107,53,0.2)', glow: 'rgba(255,107,53,0.3)' },
    red:    { text: '#ff4444', bg: 'rgba(255,68,68,0.1)',  border: 'rgba(255,68,68,0.2)',  glow: 'rgba(255,68,68,0.3)' },
    yellow: { text: '#fbbf24', bg: 'rgba(251,191,36,0.1)', border: 'rgba(251,191,36,0.2)', glow: 'rgba(251,191,36,0.3)' },
  }

  const c = colorMap[color] || colorMap.green

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 20 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay }}
      className="stat-card group cursor-default"
      style={{ '--accent': c.text }}
    >
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-0.5 rounded-t-2xl"
        style={{ background: `linear-gradient(90deg, ${c.text}, transparent)` }} />

      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-white/50 text-xs font-medium uppercase tracking-wider mb-3">{title}</p>
          <div className="flex items-baseline gap-1">
            {prefix && <span className="text-2xl font-bold" style={{ color: c.text }}>{prefix}</span>}
            <span className="text-3xl font-display font-bold text-white">
              {inView ? (
                <CountUp
                  end={typeof value === 'number' ? value : parseFloat(value) || 0}
                  duration={1.5}
                  separator=","
                  decimals={typeof value === 'number' && value % 1 !== 0 ? 1 : 0}
                />
              ) : '0'}
            </span>
            {unit && <span className="text-lg text-white/50 font-medium">{unit}</span>}
          </div>
          {subtitle && <p className="text-white/40 text-xs mt-1">{subtitle}</p>}

          {/* Trend */}
          {trend && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${
              trend === 'up' ? 'text-eco-400' : trend === 'down' ? 'text-red-400' : 'text-white/40'
            }`}>
              {trend === 'up'   && <TrendingUp className="w-3 h-3" />}
              {trend === 'down' && <TrendingDown className="w-3 h-3" />}
              {trend === 'flat' && <Minus className="w-3 h-3" />}
              <span>{trendValue}</span>
            </div>
          )}
        </div>

        {/* Icon */}
        {Icon && (
          <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-all duration-300 group-hover:scale-110"
            style={{ background: c.bg, border: `1px solid ${c.border}` }}>
            <Icon className="w-6 h-6" style={{ color: c.text }} />
          </div>
        )}
      </div>

      {/* Glow effect on hover */}
      <div className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
        style={{ boxShadow: `inset 0 0 30px ${c.glow}` }} />
    </motion.div>
  )
}
