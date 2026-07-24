import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { FileText, Filter, Search, CheckCircle, X, Eye } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { complaintsAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import StatusBadge from '@/components/ui/StatusBadge'
import WasteTypeBadge from '@/components/ui/WasteTypeBadge'
import { formatDistanceToNow } from 'date-fns'
import toast from 'react-hot-toast'

export default function ComplaintManagement() {
  const navigate = useNavigate()
  const qc = useQueryClient()
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['admin-complaints', status, page, search],
    queryFn: () => complaintsAPI.getAll({ status, page, limit: 20, search }).then(r => r.data),
  })

  const { mutate: updateStatus } = useMutation({
    mutationFn: ({ id, status }) => complaintsAPI.update(id, { status }),
    onSuccess: () => { toast.success('Status updated'); qc.invalidateQueries(['admin-complaints']) },
  })

  const complaints = data?.complaints || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-white">Complaint Management</h1>
        <div className="text-white/40 text-sm">{data?.total || 0} total complaints</div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl flex-1 min-w-48"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <Search className="w-4 h-4 text-white/30" />
          <input className="bg-transparent text-white text-sm outline-none flex-1 placeholder-white/30"
            placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)} />
        </div>
        <div className="flex gap-2 flex-wrap">
          {['all', 'pending', 'inprogress', 'resolved', 'critical'].map(s => (
            <button key={s} onClick={() => setStatus(s)}
              className={`px-3 py-2 rounded-xl text-xs font-medium capitalize transition-all ${
                status === s ? 'text-white bg-eco-500/20 border border-eco-500/30' : 'text-white/40 hover:text-white bg-white/5'
              }`}>{s === 'all' ? 'All' : s}</button>
          ))}
        </div>
      </div>

      <GlassCard className="p-0 overflow-hidden" animate={false}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5">
                {['Complaint', 'Type', 'Severity', 'Status', 'Location', 'Date', 'Actions'].map(h => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-white/40 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {isLoading ? Array.from({length: 8}).map((_, i) => (
                <tr key={i}><td colSpan={7} className="px-4 py-3"><div className="skeleton h-4 w-full rounded" /></td></tr>
              )) : complaints.map((c, i) => (
                <motion.tr key={c.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="hover:bg-white/5 transition-colors">
                  <td className="px-4 py-3">
                    <div className="text-white font-medium text-sm truncate max-w-48">{c.title}</div>
                    <div className="text-white/30 text-xs">#{c.id.slice(0, 8)}</div>
                  </td>
                  <td className="px-4 py-3"><WasteTypeBadge type={c.waste_type} showEmoji={false} /></td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium capitalize ${
                      c.severity === 'critical' ? 'text-red-400' : c.severity === 'high' ? 'text-orange-400' : 'text-white/50'
                    }`}>{c.severity}</span>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={c.status} /></td>
                  <td className="px-4 py-3 text-white/50 text-xs truncate max-w-32">{c.address || '—'}</td>
                  <td className="px-4 py-3 text-white/40 text-xs">
                    {c.created_at && formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => navigate(`/admin/complaint/${c.id}`)}
                        className="p-1.5 rounded-lg text-white/40 hover:text-white hover:bg-white/10 transition-all">
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      {c.status !== 'resolved' && (
                        <button onClick={() => updateStatus({ id: c.id, status: 'resolved' })}
                          className="p-1.5 rounded-lg text-eco-400/60 hover:text-eco-400 hover:bg-eco-500/10 transition-all">
                          <CheckCircle className="w-3.5 h-3.5" />
                        </button>
                      )}
                      {c.status !== 'rejected' && (
                        <button onClick={() => updateStatus({ id: c.id, status: 'rejected' })}
                          className="p-1.5 rounded-lg text-red-400/60 hover:text-red-400 hover:bg-red-500/10 transition-all">
                          <X className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </div>
      </GlassCard>
    </div>
  )
}
