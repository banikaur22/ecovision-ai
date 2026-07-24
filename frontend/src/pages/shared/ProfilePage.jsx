import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { User, Star, FileText, Trophy, Settings, Camera } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { useAuthStore } from '@/store/authStore'
import { authAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import StatCard from '@/components/ui/StatCard'
import toast from 'react-hot-toast'

export default function ProfilePage() {
  const { user, updateUser } = useAuthStore()
  const [editing, setEditing] = useState(false)

  // Refs so we can read current input values on save
  const nameRef  = useRef(null)
  const cityRef  = useRef(null)
  const stateRef = useRef(null)

  const { mutate: saveProfile, isPending } = useMutation({
    mutationFn: (data) => authAPI.updateProfile(data),
    onSuccess: ({ data }) => {
      updateUser(data)
      setEditing(false)
      toast.success('Profile updated!')
    },
    onError: () => toast.error('Failed to save profile'),
  })

  const handleSave = () => {
    saveProfile({
      name:  nameRef.current?.value  || user?.name,
      city:  cityRef.current?.value  || '',
      state: stateRef.current?.value || '',
    })
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <h1 className="text-2xl font-display font-bold text-white">Profile & Settings</h1>

      {/* Profile Card */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-4">
          <div className="relative">
            <img
              src={user?.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user?.email}`}
              alt={user?.name}
              className="w-20 h-20 rounded-2xl border-2 border-eco-500/30"
            />
            <button className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full flex items-center justify-center"
              style={{ background: 'linear-gradient(135deg, #00ff88, #00d4ff)' }}>
              <Camera className="w-3.5 h-3.5 text-[#0a0f1e]" />
            </button>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-white">{user?.name}</h2>
            <p className="text-white/50 text-sm">{user?.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-eco-500/20 text-eco-400 capitalize">
                {user?.role}
              </span>
              <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-yellow-500/20 text-yellow-400">
                {user?.eco_tier || 'Bronze'} Tier
              </span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-yellow-400">{user?.eco_points || 0}</div>
            <div className="text-white/40 text-xs">EcoPoints</div>
          </div>
        </div>
      </GlassCard>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4">
        <StatCard title="Total Reports"    value={user?.total_reports || 0}    icon={FileText} color="blue"   />
        <StatCard title="Verified Reports" value={user?.verified_reports || 0} icon={Trophy}   color="green"  />
      </div>

      {/* Settings */}
      <GlassCard className="p-6">
        <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
          <Settings className="w-4 h-4" /> Account Settings
        </h3>
        <div className="space-y-3">
          {[
            { label: 'Name',  value: user?.name,        type: 'text', ref: nameRef  },
            { label: 'City',  value: user?.city  || '',  type: 'text', ref: cityRef  },
            { label: 'State', value: user?.state || '',  type: 'text', ref: stateRef },
          ].map((f) => (
            <div key={f.label}>
              <label className="text-white/50 text-xs mb-1 block">{f.label}</label>
              <input
                className="input-glass"
                type={f.type}
                defaultValue={f.value}
                ref={f.ref}
                disabled={!editing}
              />
            </div>
          ))}
        </div>
        <div className="flex gap-3 mt-4">
          {editing ? (
            <>
              <button onClick={() => setEditing(false)} className="btn-secondary flex-1">Cancel</button>
              <button onClick={handleSave} disabled={isPending} className="btn-primary flex-1 disabled:opacity-50">
                {isPending ? 'Saving…' : 'Save Changes'}
              </button>
            </>
          ) : (
            <button onClick={() => setEditing(true)} className="btn-secondary w-full">Edit Profile</button>
          )}
        </div>
      </GlassCard>
    </div>
  )
}
