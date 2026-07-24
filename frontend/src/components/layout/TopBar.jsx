import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, Bell, Search, Wifi, WifiOff, ChevronDown, User, Settings, LogOut } from 'lucide-react'
import { useAuthStore } from '@/store/authStore'
import { useIoTStore } from '@/store/iotStore'
import { formatDistanceToNow } from 'date-fns'

export default function TopBar({ onMenuClick, sidebarOpen }) {
  const { user, logout } = useAuthStore()
  const { connected, alerts } = useIoTStore()
  const [showNotifications, setShowNotifications] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const navigate = useNavigate()

  const unreadAlerts = alerts.filter((a) => !a.read).length

  return (
    <header className="flex items-center justify-between px-4 lg:px-6 py-3 border-b border-white/5"
      style={{ background: 'rgba(10,15,30,0.8)', backdropFilter: 'blur(20px)' }}>

      {/* Left */}
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick}
          className="p-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition-all">
          <Menu className="w-5 h-5" />
        </button>

        {/* Search */}
        <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl text-white/40 text-sm"
          style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <Search className="w-4 h-4" />
          <span>Search complaints, zones...</span>
          <kbd className="ml-4 px-1.5 py-0.5 rounded text-[10px] font-mono"
            style={{ background: 'rgba(255,255,255,0.08)' }}>⌘K</kbd>
        </div>
      </div>

      {/* Right */}
      <div className="flex items-center gap-2">
        {/* IoT Connection Status */}
        <div className={`hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium ${
          connected ? 'text-eco-400' : 'text-red-400'
        }`} style={{ background: connected ? 'rgba(0,255,136,0.1)' : 'rgba(255,68,68,0.1)' }}>
          {connected ? <Wifi className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
          <span>{connected ? 'Live' : 'Offline'}</span>
          {connected && <span className="w-1.5 h-1.5 rounded-full bg-eco-400 animate-pulse" />}
        </div>

        {/* Notifications */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-xl text-white/60 hover:text-white hover:bg-white/5 transition-all"
          >
            <Bell className="w-5 h-5" />
            {unreadAlerts > 0 && (
              <span className="absolute top-1 right-1 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #ff4444, #ff6b35)', color: 'white' }}>
                {unreadAlerts > 9 ? '9+' : unreadAlerts}
              </span>
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                className="absolute right-0 top-12 w-80 glass-card p-2 z-50"
              >
                <div className="px-3 py-2 border-b border-white/5 mb-2">
                  <span className="text-sm font-semibold text-white">Notifications</span>
                </div>
                {alerts.length === 0 ? (
                  <div className="px-3 py-6 text-center text-white/40 text-sm">No new alerts</div>
                ) : (
                  alerts.slice(0, 5).map((alert) => (
                    <div key={alert.id} className="px-3 py-2.5 rounded-lg hover:bg-white/5 cursor-pointer transition-colors">
                      <div className="text-sm text-white/80">{alert.message}</div>
                      <div className="text-xs text-white/30 mt-1">
                        {formatDistanceToNow(new Date(alert.timestamp), { addSuffix: true })}
                      </div>
                    </div>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Profile */}
        <div className="relative">
          <button
            onClick={() => setShowProfile(!showProfile)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-white/5 transition-all"
          >
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`}
              alt={user?.name}
              className="w-7 h-7 rounded-full border border-eco-500/30"
            />
            <span className="hidden sm:block text-sm text-white/80 font-medium">{user?.name?.split(' ')[0]}</span>
            <ChevronDown className="w-3 h-3 text-white/40" />
          </button>

          <AnimatePresence>
            {showProfile && (
              <motion.div
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
                className="absolute right-0 top-12 w-52 glass-card p-2 z-50"
              >
                <div className="px-3 py-2 border-b border-white/5 mb-2">
                  <div className="text-sm font-semibold text-white">{user?.name}</div>
                  <div className="text-xs text-white/40">{user?.email}</div>
                </div>
                <button onClick={() => { navigate('/profile'); setShowProfile(false) }}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all">
                  <User className="w-4 h-4" /> Profile
                </button>
                <button onClick={() => { navigate('/profile'); setShowProfile(false) }}
                  className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-white/70 hover:text-white hover:bg-white/5 transition-all">
                  <Settings className="w-4 h-4" /> Settings
                </button>
                <div className="border-t border-white/5 mt-2 pt-2">
                  <button onClick={logout}
                    className="flex items-center gap-2 w-full px-3 py-2 rounded-lg text-sm text-red-400/70 hover:text-red-400 hover:bg-red-500/10 transition-all">
                    <LogOut className="w-4 h-4" /> Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </header>
  )
}
