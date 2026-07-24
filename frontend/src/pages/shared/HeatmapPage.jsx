import { motion } from 'framer-motion'
import { Map } from 'lucide-react'
import HeatmapView from '@/components/maps/HeatmapView'

export default function HeatmapPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <Map className="w-6 h-6 text-red-400" /> City Garbage Heatmap
        </h1>
        <p className="text-white/40 text-sm mt-1">Real-time garbage hotspots and complaint density across the city</p>
      </div>
      <HeatmapView height="calc(100vh - 220px)" showControls={true} />
    </div>
  )
}
