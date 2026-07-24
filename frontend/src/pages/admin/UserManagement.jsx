import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Users, Search, Shield } from 'lucide-react'
import { adminAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import { formatDistanceToNow } from 'date-fns'

export default function UserManagement() {
  const [search, setSearch] = useState('')
  const { data, isLoading } = useQuery({
    queryKey: ['admin-users', search],
    queryFn: () => adminAPI.getUsers({ search, limit: 20 }).then(r => r.data),
  })

  const users = data?.users || []

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
        <Users className="w-6 h-6 text-cyber-400" /> User Management
      </h1>

      <div className="flex items-center gap-2 px-3 py-2 rounded-xl max-w-sm"
        style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
        <Search className="w-4 h-4 text-white/30" />
        <input className="bg-transparent text-white text-sm outline-none flex-1 placeholder-white/30"
          placeholder="Search users..." value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      <GlassCard className="p-0 overflow-hidden" animate={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                {['User', 'Role', 'EcoPoints', 'Reports', 'Joined', 'Status'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u, i) => (
                <tr key={u.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${u.email}`}
                        alt="" className="w-8 h-8 rounded-full border border-white/10" />
                      <div>
                        <div className="text-white font-medium text-sm">{u.name}</div>
                        <div className="text-white/30 text-xs">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold capitalize ${
                      u.role === 'admin' ? 'bg-purple-500/20 text-purple-400' :
                      u.role === 'municipality' ? 'bg-blue-500/20 text-blue-400' :
                      u.role === 'ngo' ? 'bg-eco-500/20 text-eco-400' : 'bg-white/10 text-white/50'
                    }`}>{u.role}</span>
                  </td>
                  <td className="px-4 py-3 text-yellow-400 font-mono text-sm">{u.eco_points}</td>
                  <td className="px-4 py-3 text-white/60">{u.total_reports}</td>
                  <td className="px-4 py-3 text-white/40 text-xs">
                    {u.created_at && formatDistanceToNow(new Date(u.created_at), { addSuffix: true })}
                  </td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs ${u.is_active ? 'badge-resolved' : 'badge-critical'}`}>
                      {u.is_active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  )
}
