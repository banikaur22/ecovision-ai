import { Cpu } from 'lucide-react'
import IoTBinGrid from '@/components/admin/IoTBinGrid'
import RecentAlerts from '@/components/admin/RecentAlerts'
import StatCard from '@/components/ui/StatCard'
import { useIoTStore } from '@/store/iotStore'

export default function IoTBins() {
  const { getCriticalBins, getAverageFill } = useIoTStore()
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
        <Cpu className="w-6 h-6 text-cyber-400" /> IoT Smart Bin Network
      </h1>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Bins"    value={24}                    color="blue"   />
        <StatCard title="Online"        value={22}                    color="green"  />
        <StatCard title="Critical"      value={getCriticalBins().length || 3} color="red" />
        <StatCard title="Avg Fill"      value={getAverageFill() || 62} unit="%" color="orange" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <IoTBinGrid />
        <RecentAlerts />
      </div>
    </div>
  )
}
