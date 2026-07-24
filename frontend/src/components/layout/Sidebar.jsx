import { NavLink, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useAuthStore } from '@/store/authStore'
import {
  LayoutDashboard, MapPin, FileText, Star, Trophy, Target,
  MessageSquare, Rss, Leaf, Map, BarChart3, Truck, Cpu,
  Users, Building2, FileBarChart, Settings, LogOut, X,
  Zap, Shield, Globe
} from 'lucide-react'

const citizenNav = [
  { label: 'Dashboard',       icon: LayoutDashboard, to: '/dashboard' },
  { label: 'Report Issue',    icon: MapPin,           to: '/report',        highlight: true },
  { label: 'My Complaints',   icon: FileText,         to: '/my-complaints' },
  { label: 'EcoPoints',       icon: Star,             to: '/eco-points' },
  { label: 'Leaderboard',     icon: Trophy,           to: '/leaderboard' },
  { label: 'Challenges',      icon: Target,           to: '/challenges' },
  { label: 'EcoBot AI',       icon: MessageSquare,    to: '/ecobot' },
  { label: 'Social Feed',     icon: Rss,              to: '/social-feed' },
  { label: 'Green Impact',    icon: Leaf,             to: '/green-impact' },
  { label: 'City Heatmap',    icon: Map,              to: '/heatmap' },
]

const adminNav = [
  { label: 'Dashboard',       icon: LayoutDashboard, to: '/admin' },
  { label: 'Complaints',      icon: FileText,         to: '/admin/complaints' },
  { label: 'Analytics',       icon: BarChart3,        to: '/admin/analytics' },
  { label: 'Route Optimizer', icon: Truck,            to: '/admin/routes' },
  { label: 'IoT Bins',        icon: Cpu,              to: '/admin/iot-bins' },
  { label: 'NGO Portal',      icon: Building2,        to: '/admin/ngo' },
  { label: 'Reports',         icon: FileBarChart,     to: '/admin/reports' },
  { label: 'City Heatmap',    icon: Map,              to: '/admin/heatmap' },
  { label: 'Users',           icon: Users,            to: '/admin/users' },
]

export default function Sidebar({ role, onClose }) {
  const { user, logout } = useAuthStore()
  const navigate = useNavigate()
  const navItems = role === 'admin' ? adminNav : citizenNav

  const handleLogout = async () => {
    await logout()
    navigate('/login')
  }

  return (
    <div className="w-64 h-full flex flex-col"
      style={{
        background: 'rgba(10,15,30,0.95)',
        borderRight: '1px solid rgba(255,255,255,0.06)',
        backdropFilter: 'blur(20px)',
      }}
    >
      {/* Logo */}
      <div className="flex items-center justify-between px-5 py-5 border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #00ff88, #00d4ff)' }}>
            <Leaf className="w-5 h-5 text-[#0a0f1e]" />
          </div>
          <div>
            <div className="font-display font-bold text-white text-sm leading-none">EcoVision</div>
            <div className="text-[10px] text-neon-green font-mono mt-0.5">AI Platform</div>
          </div>
        </div>
        <button onClick={onClose} className="lg:hidden text-white/40 hover:text-white transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* User Card */}
      <div className="mx-3 mt-4 p-3 rounded-xl"
        style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.1)' }}>
        <div className="flex items-center gap-3">
          <img
            src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`}
            alt={user?.name}
            className="w-9 h-9 rounded-full border-2 border-eco-500/30"
          />
          <div className="flex-1 min-w-0">
            <div className="text-white text-sm font-semibold truncate">{user?.name || 'User'}</div>
            <div className="flex items-center gap-1 mt-0.5">
              <Star className="w-3 h-3 text-yellow-400" />
              <span className="text-yellow-400 text-xs font-mono">{user?.eco_points || 0} pts</span>
            </div>
          </div>
          <div className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
            role === 'admin' ? 'bg-purple-500/20 text-purple-400' : 'bg-eco-500/20 text-eco-400'
          }`}>
            {user?.role || 'citizen'}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto no-scrollbar">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/dashboard' || item.to === '/admin'}
            className={({ isActive }) =>
              `sidebar-item ${isActive ? 'active' : ''} ${item.highlight ? 'relative' : ''}`
            }
          >
            {({ isActive }) => (
              <>
                <item.icon className={`w-4 h-4 flex-shrink-0 ${isActive ? 'text-neon-green' : ''}`} />
                <span>{item.label}</span>
                {item.highlight && (
                  <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold"
                    style={{ background: 'linear-gradient(135deg, #00ff88, #00d4ff)', color: '#0a0f1e' }}>
                    NEW
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Bottom Actions */}
      <div className="px-3 pb-4 space-y-1 border-t border-white/5 pt-3">
        <NavLink to="/profile" className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}>
          <Settings className="w-4 h-4" />
          <span>Settings</span>
        </NavLink>
        <button onClick={handleLogout} className="sidebar-item w-full text-red-400/70 hover:text-red-400 hover:bg-red-500/10">
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Version */}
      <div className="px-5 pb-3 text-[10px] text-white/20 font-mono">
        EcoVision AI v1.0.0 • SIH 2024
      </div>
    </div>
  )
}
