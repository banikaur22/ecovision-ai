import { useParams, useNavigate } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { motion } from 'framer-motion'
import { ArrowLeft, MapPin, Clock, ThumbsUp, MessageSquare, Sparkles } from 'lucide-react'
import { complaintsAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import StatusBadge from '@/components/ui/StatusBadge'
import WasteTypeBadge from '@/components/ui/WasteTypeBadge'
import { formatDistanceToNow } from 'date-fns'

export default function ComplaintDetail() {
  const { id } = useParams()
  const navigate = useNavigate()

  const { data: complaint, isLoading } = useQuery({
    queryKey: ['complaint', id],
    queryFn: () => complaintsAPI.getById(id).then((r) => r.data),
  })

  if (isLoading) return (
    <div className="space-y-4">
      <div className="skeleton h-8 w-48 rounded" />
      <div className="skeleton h-64 w-full rounded-2xl" />
    </div>
  )

  if (!complaint) return <div className="text-white/40 text-center py-20">Complaint not found</div>

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <GlassCard className="p-6">
        <div className="flex items-start justify-between gap-4 mb-4">
          <h1 className="text-xl font-bold text-white">{complaint.title}</h1>
          <StatusBadge status={complaint.status} />
        </div>

        <div className="flex flex-wrap gap-2 mb-4">
          <WasteTypeBadge type={complaint.waste_type} />
          <span className={`px-2 py-1 rounded-lg text-xs font-medium ${
            complaint.severity === 'critical' ? 'badge-critical' : 'badge-pending'
          }`}>{complaint.severity}</span>
        </div>

        {complaint.media?.[0]?.url && (
          <img src={complaint.media[0].url} alt="" className="w-full h-64 object-cover rounded-xl mb-4" />
        )}

        <p className="text-white/70 leading-relaxed mb-4">{complaint.description}</p>

        <div className="grid grid-cols-2 gap-3 text-sm">
          <div className="flex items-center gap-2 text-white/50">
            <MapPin className="w-4 h-4" /> {complaint.address || 'Location not specified'}
          </div>
          <div className="flex items-center gap-2 text-white/50">
            <Clock className="w-4 h-4" />
            {complaint.created_at && formatDistanceToNow(new Date(complaint.created_at), { addSuffix: true })}
          </div>
          <div className="flex items-center gap-2 text-white/50">
            <ThumbsUp className="w-4 h-4" /> {complaint.upvotes} upvotes
          </div>
        </div>

        {complaint.ai_summary && (
          <div className="mt-4 p-4 rounded-xl"
            style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.2)' }}>
            <div className="flex items-center gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-eco-400" />
              <span className="text-eco-400 text-sm font-semibold">AI Summary</span>
            </div>
            <p className="text-white/70 text-sm">{complaint.ai_summary}</p>
          </div>
        )}
      </GlassCard>
    </div>
  )
}
