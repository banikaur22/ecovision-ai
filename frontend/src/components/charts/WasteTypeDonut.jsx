import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts'
import GlassCard from '@/components/ui/GlassCard'

const DATA = [
  { name: 'Plastic',   value: 38, color: '#60a5fa' },
  { name: 'Organic',   value: 28, color: '#4ade80' },
  { name: 'Mixed',     value: 18, color: '#fb923c' },
  { name: 'E-Waste',   value: 10, color: '#c084fc' },
  { name: 'Hazardous', value: 6,  color: '#f87171' },
]

const CustomTooltip = ({ active, payload }) => {
  if (!active || !payload?.length) return null
  return (
    <div className="glass-card p-2 text-xs">
      <span style={{ color: payload[0].payload.color }}>{payload[0].name}: </span>
      <span className="text-white font-bold">{payload[0].value}%</span>
    </div>
  )
}

export default function WasteTypeDonut() {
  return (
    <GlassCard className="p-6">
      <h3 className="text-white font-semibold mb-4">Waste Distribution</h3>

      <ResponsiveContainer width="100%" height={180}>
        <PieChart>
          <Pie
            data={DATA}
            cx="50%"
            cy="50%"
            innerRadius={55}
            outerRadius={80}
            paddingAngle={3}
            dataKey="value"
          >
            {DATA.map((entry, i) => (
              <Cell key={i} fill={entry.color} stroke="transparent" />
            ))}
          </Pie>
          <Tooltip content={<CustomTooltip />} />
        </PieChart>
      </ResponsiveContainer>

      <div className="space-y-2 mt-2">
        {DATA.map((d) => (
          <div key={d.name} className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: d.color }} />
            <span className="text-white/60 text-xs flex-1">{d.name}</span>
            <div className="flex items-center gap-2">
              <div className="w-20 h-1.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
                <div className="h-full rounded-full" style={{ width: `${d.value}%`, background: d.color }} />
              </div>
              <span className="text-white/70 text-xs font-mono w-8 text-right">{d.value}%</span>
            </div>
          </div>
        ))}
      </div>
    </GlassCard>
  )
}
