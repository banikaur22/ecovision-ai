import { useQuery } from '@tanstack/react-query'
import { BarChart3 } from 'lucide-react'
import { analyticsAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import WasteTrendChart from '@/components/charts/WasteTrendChart'
import WasteTypeDonut from '@/components/charts/WasteTypeDonut'
import ZoneHeatTable from '@/components/admin/ZoneHeatTable'
import StatCard from '@/components/ui/StatCard'
import { TrendingUp, MapPin, Users, Cpu } from 'lucide-react'

export default function Analytics() {
  const { data } = useQuery({ queryKey: ['city-stats'], queryFn: () => analyticsAPI.getCityStats().then(r => r.data) })

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
        <BarChart3 className="w-6 h-6 text-cyber-400" /> Smart City Analytics
      </h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Resolution Rate" value={87}   unit="%" icon={TrendingUp} color="green"  />
        <StatCard title="Hotspot Zones"   value={12}       icon={MapPin}     color="red"    />
        <StatCard title="Active Users"    value={2847}     icon={Users}      color="blue"   />
        <StatCard title="Bins Online"     value={487}      icon={Cpu}        color="purple" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2"><WasteTrendChart /></div>
        <WasteTypeDonut />
      </div>
      <ZoneHeatTable />
    </div>
  )
}
