import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, Filter, Search, MapPin, Clock, ThumbsUp } from 'lucide-react'
import { complaintsAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import StatusBadge from '@/components/ui/StatusBadge'
import WasteTypeBadge from '@/components/ui/WasteTypeBadge'
import { formatDistanceToNow } from 'date-fns'

export default function MyComplaints() {
  const navigate = useNavigate()
  const [search, setSearch]   = useState('')
  const [status, setStatus]   = useState('all')
  const [page, setPage]       = useState(1)

  const { data, isLoading } = useQuery({
    queryKey: ['my-complaints', status, page, search],
    queryFn: () => complaintsAPI.getMine({ status, page, limit: 10, search }).then((r) => r.data),
    placeholderData: {
      complaints: Array.from({ length: 8 }, (_, i) => ({
        id: `c-${i}`,
        title: ['Garbage pile near park', 'Overflowing bin', 'Plastic waste in drain', 'E-waste dumped', 'Organic waste near school', 'Hazardous chemicals', 'Mixed waste on road', 'Illegal dumping'][i],
        waste_type: ['plastic', 'mixed', 'plastic', 'ewaste', 'organic', 'hazardous', 'mixed', 'plastic'][i],
        status: ['pending', 'inprogress', 'resolved', 'pending', 'resolved', 'critical', 'inprogress', 'resolved'][i],
        address: 'Sector ' + (i + 1) + ', Delhi',
        created_at: new Date(Date.now() - i * 86400000 * 3).toISOString(),
        upvotes: Math.floor(Math.random() * 30),
        eco_points_awarded: [0, 0, 50, 0, 50, 0, 0, 50][i],
      })),
      total: 8,
    },
  })

  const complaints = data?.complaints || []

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">My Complaints</h1>
          <p className="text-white/40 text-sm mt-1">Track all your reported issues</p>
        </div>
        <button onClick={() => navigate('/report')} className="btn-primary text-sm">
          + New Report
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <div className="flex items-center gap-2 px-3 py-2 rounded-xl flex-1 min-w-48"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}>
          <Search className="w-4 h-4 text-white/30" />
          <input
            className="bg-transparent text-white text-sm outline-none flex-1 placeholder-white/30"
            placeholder="Search complaints..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {['all', 'pending', 'inprogress', 'resolved'].map((s) => (
            <button key={s} onClick={() => setStatus(s)}
              className={`px-3 py-2 rounded-xl text-xs font-medium capitalize transition-all ${
                status === s ? 'text-white bg-eco-500/20 border border-eco-500/30' : 'text-white/40 hover:text-white bg-white/5'
              }`}>
              {s === 'all' ? 'All' : s === 'inprogress' ? 'In Progress' : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* List */}
      <GlassCard className="p-0 overflow-hidden" animate={false}>
        <div className="divide-y divide-white/5">
          {isLoading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="flex gap-4 p-5">
                <div className="skeleton w-16 h-16 rounded-xl" />
                <div className="flex-1 space-y-2">
                  <div className="skeleton h-4 w-64 rounded" />
                  <div className="skeleton h-3 w-40 rounded" />
                  <div className="skeleton h-3 w-32 rounded" />
                </div>
              </div>
            ))
          ) : complaints.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.04 }}
              onClick={() => navigate(`/complaint/${c.id}`)}
              className="flex gap-4 p-5 hover:bg-white/5 cursor-pointer transition-colors group"
            >
              {/* Image/Icon */}
              <div className="w-16 h-16 rounded-xl overflow-hidden flex-shrink-0 flex items-center justify-center text-2xl"
                style={{ background: 'rgba(255,255,255,0.05)' }}>
                {c.thumbnail ? <img src={c.thumbnail} alt="" className="w-full h-full object-cover" /> :
                  c.waste_type === 'plastic' ? '🧴' : c.waste_type === 'organic' ? '🌿' :
                  c.waste_type === 'hazardous' ? '☢️' : c.waste_type === 'ewaste' ? '💻' : '🗑️'}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-white font-medium group-hover:text-eco-400 transition-colors truncate">{c.title}</h3>
                  <StatusBadge status={c.status} />
                </div>
                <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                  <WasteTypeBadge type={c.waste_type} />
                  <div className="flex items-center gap-1 text-white/40 text-xs">
                    <MapPin className="w-3 h-3" />{c.address}
                  </div>
                  <div className="flex items-center gap-1 text-white/30 text-xs">
                    <Clock className="w-3 h-3" />
                    {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                  </div>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <div className="flex items-center gap-1 text-white/30 text-xs">
                    <ThumbsUp className="w-3 h-3" />{c.upvotes} upvotes
                  </div>
                  {c.eco_points_awarded > 0 && (
                    <span className="text-yellow-400 text-xs font-semibold">+{c.eco_points_awarded} pts earned</span>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </GlassCard>
    </div>
  )
}
