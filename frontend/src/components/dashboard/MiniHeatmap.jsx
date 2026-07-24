import { useNavigate } from 'react-router-dom'
import { Map, ChevronRight } from 'lucide-react'
import GlassCard from '@/components/ui/GlassCard'
import HeatmapView from '@/components/maps/HeatmapView'

export default function MiniHeatmap() {
  const navigate = useNavigate()

  return (
    <GlassCard className="p-0 overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-white/5">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <Map className="w-4 h-4 text-red-400" /> Garbage Hotspots
        </h3>
        <button onClick={() => navigate('/heatmap')}
          className="text-xs text-white/40 hover:text-white flex items-center gap-1 transition-colors">
          Full Map <ChevronRight className="w-3 h-3" />
        </button>
      </div>
      <div className="p-4">
        <HeatmapView height="250px" showControls={false} />
      </div>
    </GlassCard>
  )
}
