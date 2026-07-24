import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { FileBarChart, Sparkles, Download, RefreshCw } from 'lucide-react'
import { aiAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import AIInsights from '@/components/admin/AIInsights'
import toast from 'react-hot-toast'

export default function Reports() {
  const [report, setReport] = useState(null)
  const { mutate: generate, isPending } = useMutation({
    mutationFn: (type) => aiAPI.generateReport({ type }),
    onSuccess: (data) => { setReport(data.data); toast.success('Report generated!') },
  })

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <FileBarChart className="w-6 h-6 text-eco-400" /> AI Reports
        </h1>
        <div className="flex gap-2">
          {['weekly', 'monthly', 'insights'].map(t => (
            <button key={t} onClick={() => generate(t)} disabled={isPending}
              className="btn-secondary text-xs capitalize flex items-center gap-1.5">
              <Sparkles className="w-3 h-3" />{t}
            </button>
          ))}
        </div>
      </div>

      {report && (
        <GlassCard className="p-6" style={{ border: '1px solid rgba(0,255,136,0.2)' }}>
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white font-semibold flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-eco-400" /> AI Generated Report
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-eco-500/20 text-eco-400">Gemini</span>
            </h3>
            <button className="btn-secondary text-xs flex items-center gap-1.5">
              <Download className="w-3 h-3" /> Export PDF
            </button>
          </div>
          <p className="text-white/70 leading-relaxed">{report.summary}</p>
        </GlassCard>
      )}

      <AIInsights />
    </div>
  )
}
