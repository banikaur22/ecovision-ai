import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { MapPin, FileText, Star, Trophy, Target, TrendingUp, AlertTriangle, CheckCircle, Clock, Zap } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { analyticsAPI, complaintsAPI, rewardsAPI } from '@/lib/api'
import StatCard from '@/components/ui/StatCard'
import GlassCard from '@/components/ui/GlassCard'
import RecentComplaints from '@/components/dashboard/RecentComplaints'
import EcoPointsWidget from '@/components/dashboard/EcoPointsWidget'
import QuickActions from '@/components/dashboard/QuickActions'
import MiniHeatmap from '@/components/dashboard/MiniHeatmap'
import ActiveChallenges from '@/components/dashboard/ActiveChallenges'
import IoTBinStatus from '@/components/dashboard/IoTBinStatus'

export default function CitizenDashboard() {
  const { user } = useAuthStore()

  const { data: stats } = useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => analyticsAPI.getDashboard().then((r) => r.data),
    refetchInterval: 30000,
  })

  const { data: myStats } = useQuery({
    queryKey: ['my-complaint-stats'],
    queryFn: () => complaintsAPI.getStats().then((r) => r.data),
  })

  const { data: points } = useQuery({
    queryKey: ['eco-points'],
    queryFn: () => rewardsAPI.getMyPoints().then((r) => r.data),
  })

  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
      >
        <div>
          <h1 className="text-2xl font-display font-bold text-white">
            {greeting}, <span className="text-gradient">{user?.name?.split(' ')[0]}</span> 👋
          </h1>
          <p className="text-white/40 text-sm mt-1">
            {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* EcoPoints Badge */}
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
          style={{ background: 'rgba(251,191,36,0.1)', border: '1px solid rgba(251,191,36,0.2)' }}>
          <Star className="w-5 h-5 text-yellow-400" />
          <div>
            <div className="text-yellow-400 font-bold text-lg leading-none">{points?.total || user?.eco_points || 0}</div>
            <div className="text-yellow-400/60 text-xs">EcoPoints</div>
          </div>
          <div className="text-xs text-white/40 border-l border-white/10 pl-3">
            Rank <span className="text-white font-semibold">#{points?.rank || '—'}</span>
          </div>
        </div>
      </motion.div>

      {/* Quick Actions */}
      <QuickActions />

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="My Reports"
          value={myStats?.total || 0}
          icon={FileText}
          color="blue"
          trend="up"
          trendValue="+3 this week"
          delay={0}
        />
        <StatCard
          title="Resolved"
          value={myStats?.resolved || 0}
          icon={CheckCircle}
          color="green"
          subtitle={`${myStats?.resolution_rate || 0}% rate`}
          delay={0.1}
        />
        <StatCard
          title="Pending"
          value={myStats?.pending || 0}
          icon={Clock}
          color="orange"
          delay={0.2}
        />
        <StatCard
          title="City Reports Today"
          value={stats?.reports_today || 0}
          icon={AlertTriangle}
          color="red"
          trend="up"
          trendValue="vs yesterday"
          delay={0.3}
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Complaints — 2 cols */}
        <div className="lg:col-span-2">
          <RecentComplaints />
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          <EcoPointsWidget points={points} />
          <ActiveChallenges />
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <MiniHeatmap />
        <IoTBinStatus />
      </div>

      {/* City Stats Banner */}
      <GlassCard className="p-6" delay={0.5}>
        <div className="flex items-center gap-3 mb-4">
          <TrendingUp className="w-5 h-5 text-eco-400" />
          <h3 className="text-white font-semibold">City Impact Today</h3>
          <span className="ml-auto text-xs text-white/30">Live</span>
          <span className="w-2 h-2 rounded-full bg-eco-400 animate-pulse" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Waste Collected',  value: `${stats?.waste_collected_kg || 0} kg`,  color: '#00ff88' },
            { label: 'CO₂ Reduced',      value: `${stats?.co2_reduced_kg || 0} kg`,       color: '#00d4ff' },
            { label: 'Bins Emptied',     value: stats?.bins_emptied || 0,                  color: '#8b5cf6' },
            { label: 'Active Citizens',  value: stats?.active_citizens || 0,               color: '#fbbf24' },
          ].map((item) => (
            <div key={item.label} className="text-center p-3 rounded-xl"
              style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <div className="text-xl font-bold font-mono" style={{ color: item.color }}>{item.value}</div>
              <div className="text-xs text-white/40 mt-1">{item.label}</div>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
