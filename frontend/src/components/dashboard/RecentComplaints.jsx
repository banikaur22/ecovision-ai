import { useQuery } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FileText, ChevronRight, MapPin } from 'lucide-react'
import { complaintsAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import StatusBadge from '@/components/ui/StatusBadge'
import WasteTypeBadge from '@/components/ui/WasteTypeBadge'
import { formatDistanceToNow } from 'date-fns'

export default function RecentComplaints() {
  const navigate = useNavigate()

  const { data, isLoading } = useQuery({
    queryKey: ['recent-complaints'],
    queryFn: () => complaintsAPI.getMine({ limit: 5 }).then((r) => r.data),
    placeholderData: {
      complaints: Array.from({ length: 5 }, (_, i) => ({
        id: `demo-${i}`,
        title: ['Garbage pile near park', 'Overflowing bin on MG Road', 'Plastic waste in drain', 'E-waste dumped illegally', 'Organic waste near school'][i],
        waste_type: ['plastic', 'mixed', 'plastic', 'ewaste', 'organic'][i],
        status: ['pending', 'inprogress', 'resolved', 'pending', 'resolved'][i],
        address: ['Sector 12, Delhi', 'MG Road, Bangalore', 'Andheri, Mumbai', 'Whitefield, Bangalore', 'Anna Nagar, Chennai'][i],
        created_at: new Date(Date.now() - i * 86400000 * 2).toISOString(),
        upvotes: Math.floor(Math.random() * 20),
      })),
    },
  })

  const complaints = data?.complaints || []

  return (
    <GlassCard className="p-0 overflow-hidden">
      <div className="flex items-center justify-between p-5 border-b border-white/5">
        <h3 className="text-white font-semibold flex items-center gap-2">
          <FileText className="w-4 h-4 text-cyber-400" /> My Recent Reports
        </h3>
        <button onClick={() => navigate('/my-complaints')}
          className="text-xs text-white/40 hover:text-white flex items-center gap-1 transition-colors">
          View all <ChevronRight className="w-3 h-3" />
        </button>
      </div>

      <div className="divide-y divide-white/5">
        {isLoading ? (
          Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4">
              <div className="skeleton w-10 h-10 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="skeleton h-4 w-48 rounded" />
                <div className="skeleton h-3 w-32 rounded" />
              </div>
              <div className="skeleton h-6 w-20 rounded-full" />
            </div>
          ))
        ) : complaints.length === 0 ? (
          <div className="p-8 text-center text-white/30">
            <FileText className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p className="text-sm">No complaints yet</p>
            <button onClick={() => navigate('/report')} className="btn-primary text-xs mt-3 px-4 py-2">
              Report First Issue
            </button>
          </div>
        ) : (
          complaints.map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => navigate(`/complaint/${c.id}`)}
              className="flex items-center gap-4 p-4 hover:bg-white/5 cursor-pointer transition-colors group"
            >
              {/* Thumbnail / Icon */}
              <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                style={{ background: 'rgba(255,255,255,0.05)' }}>
                {c.thumbnail ? (
                  <img src={c.thumbnail} alt="" className="w-full h-full object-cover rounded-xl" />
                ) : (
                  <span className="text-lg">
                    {c.waste_type === 'plastic' ? '🧴' : c.waste_type === 'organic' ? '🌿' :
                     c.waste_type === 'hazardous' ? '☢️' : c.waste_type === 'ewaste' ? '💻' : '🗑️'}
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="text-white text-sm font-medium truncate group-hover:text-eco-400 transition-colors">
                  {c.title}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <MapPin className="w-3 h-3 text-white/30 flex-shrink-0" />
                  <span className="text-white/40 text-xs truncate">{c.address}</span>
                </div>
              </div>

              {/* Right */}
              <div className="flex flex-col items-end gap-1.5 flex-shrink-0">
                <StatusBadge status={c.status} />
                <span className="text-white/30 text-[10px]">
                  {formatDistanceToNow(new Date(c.created_at), { addSuffix: true })}
                </span>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </GlassCard>
  )
}
