import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { AlertTriangle, CheckCircle, Clock, Truck, Cpu, Users, TrendingUp, MapPin, Zap, FileBarChart } from 'lucide-react'
import { analyticsAPI, iotAPI } from '@/lib/api'
import StatCard from '@/components/ui/StatCard'
import GlassCard from '@/components/ui/GlassCard'
import WasteTrendChart from '@/components/charts/WasteTrendChart'
import WasteTypeDonut from '@/components/charts/WasteTypeDonut'
import ZoneHeatTable from '@/components/admin/ZoneHeatTable'
import IoTBinGrid from '@/components/admin/IoTBinGrid'
import RecentAlerts from '@/components/admin/RecentAlerts'
import AIInsights from '@/components/admin/AIInsights'

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () => analyticsAPI.getDashboard().then((r) => r.data),
    refetchInterval: 15000,
  })

  const { data: cityStats } = useQuery({
    queryKey: ['city-stats'],
    queryFn: () => analyticsAPI.getCityStats().then((r) => r.data),
  })

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Municipality Dashboard</h1>
          <p className="text-white/40 text-sm mt-1">Real-time smart city waste management analytics</p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium text-eco-400"
          style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.2)' }}>
          <span className="w-2 h-2 rounded-full bg-eco-400 animate-pulse" />
          Live Data
        </div>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Complaints"   value={stats?.total_complaints || 0}   icon={AlertTriangle} color="orange" trend="up"   trendValue="+12% this week" delay={0}   />
        <StatCard title="Resolved Today"     value={stats?.resolved_today || 0}     icon={CheckCircle}   color="green"  trend="up"   trendValue="+8% vs yesterday" delay={0.1} />
        <StatCard title="Pending Review"     value={stats?.pending || 0}            icon={Clock}         color="yellow" trend="down" trendValue="-5% this week"  delay={0.2} />
        <StatCard title="Active IoT Bins"    value={stats?.active_bins || 0}        icon={Cpu}           color="blue"   subtitle="of 500 total"                  delay={0.3} />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Trucks Deployed"    value={stats?.trucks_deployed || 0}    icon={Truck}         color="purple" delay={0}   />
        <StatCard title="Citizens Active"    value={stats?.active_citizens || 0}    icon={Users}         color="cyan"   delay={0.1} />
        <StatCard title="Waste Collected"    value={stats?.waste_collected_kg || 0} icon={TrendingUp}    color="green"  unit=" kg"  delay={0.2} />
        <StatCard title="Critical Zones"     value={stats?.critical_zones || 0}     icon={MapPin}        color="red"    delay={0.3} />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <WasteTrendChart />
        </div>
        <WasteTypeDonut />
      </div>

      {/* AI Insights + Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <AIInsights />
        <RecentAlerts />
      </div>

      {/* IoT Bins Overview */}
      <IoTBinGrid />

      {/* Zone Analysis */}
      <ZoneHeatTable />

      {/* Quick Actions */}
      <GlassCard className="p-6">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-yellow-400" /> Quick Actions
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {[
            { label: 'Generate AI Report',  icon: FileBarChart, color: '#00ff88', to: '/admin/reports' },
            { label: 'Optimize Routes',     icon: Truck,        color: '#00d4ff', to: '/admin/routes' },
            { label: 'Review Rewards',      icon: CheckCircle,  color: '#fbbf24', action: 'review' },
            { label: 'Export Analytics',    icon: TrendingUp,   color: '#8b5cf6', to: '/admin/analytics' },
          ].map((a) => (
            <button key={a.label}
              className="flex flex-col items-center gap-2 p-4 rounded-xl transition-all hover:scale-105"
              style={{ background: `${a.color}10`, border: `1px solid ${a.color}20` }}>
              <a.icon className="w-6 h-6" style={{ color: a.color }} />
              <span className="text-xs text-white/70 text-center">{a.label}</span>
            </button>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
