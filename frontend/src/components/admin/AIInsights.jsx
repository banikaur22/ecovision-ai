import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { Sparkles, TrendingUp, AlertTriangle, MapPin, RefreshCw } from 'lucide-react'
import { aiAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'

const DEMO_INSIGHTS = [
  { type: 'prediction', icon: TrendingUp,    color: '#00ff88', title: 'Overflow Predicted',    desc: 'Bin cluster in Sector 14 likely to overflow in 6 hours. Dispatch truck immediately.' },
  { type: 'hotspot',    icon: MapPin,        color: '#ff4444', title: 'New Hotspot Detected',  desc: 'Recurring dumping detected near MG Road junction. 3rd occurrence this week.' },
  { type: 'pattern',   icon: AlertTriangle, color: '#fbbf24', title: 'Pattern Alert',          desc: 'Plastic waste spikes every Monday morning in Zone B. Suggest pre-emptive collection.' },
  { type: 'positive',  icon: Sparkles,      color: '#00d4ff', title: 'Zone Improvement',       desc: 'Zone A complaints reduced by 34% after last week\'s cleanup drive. Great progress!' },
]

export default function AIInsights() {
  const { data, refetch, isFetching } = useQuery({
    queryKey: ['ai-insights'],
    queryFn: () => aiAPI.generateReport({ type: 'insights' }).then((r) => r.data),
    placeholderData: { insights: DEMO_INSIGHTS },
    staleTime: 1000 * 60 * 10,
  })

  const insights = data?.insights || DEMO_INSIGHTS

  return (
    <GlassCard className="p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-eco-400" /> AI Insights
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-eco-500/20 text-eco-400">Gemini</span>
        </h3>
        <button onClick={() => refetch()} disabled={isFetching}
          className="text-white/40 hover:text-white transition-colors disabled:opacity-40">
          <RefreshCw className={`w-4 h-4 ${isFetching ? 'animate-spin' : ''}`} />
        </button>
      </div>

      <div className="space-y-3">
        {insights.map((insight, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.1 }}
            className="flex gap-3 p-3 rounded-xl"
            style={{ background: `${insight.color}08`, border: `1px solid ${insight.color}20` }}
          >
            <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: `${insight.color}15` }}>
              <insight.icon className="w-4 h-4" style={{ color: insight.color }} />
            </div>
            <div>
              <div className="text-white text-sm font-medium">{insight.title}</div>
              <div className="text-white/50 text-xs mt-0.5 leading-relaxed">{insight.desc}</div>
            </div>
          </motion.div>
        ))}
      </div>
    </GlassCard>
  )
}
