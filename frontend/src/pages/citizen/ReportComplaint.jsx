import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { useDropzone } from 'react-dropzone'
import { Upload, Camera, Mic, MicOff, MapPin, Brain, Loader2, CheckCircle, X, AlertTriangle, Sparkles } from 'lucide-react'
import { useMutation } from '@tanstack/react-query'
import { complaintsAPI, aiAPI } from '@/lib/api'
import { useAuthStore } from '@/store/authStore'
import toast from 'react-hot-toast'
import GlassCard from '@/components/ui/GlassCard'
import WasteTypeBadge from '@/components/ui/WasteTypeBadge'
import LocationPicker from '@/components/maps/LocationPicker'

const WASTE_TYPES = ['plastic', 'organic', 'hazardous', 'ewaste', 'mixed']
const SEVERITY    = ['low', 'medium', 'high', 'critical']

export default function ReportComplaint() {
  const { user } = useAuthStore()
  const navigate = useNavigate()

  const [step, setStep]           = useState(1) // 1=media, 2=details, 3=location, 4=review
  const [files, setFiles]         = useState([])
  const [previews, setPreviews]   = useState([])
  const [aiResult, setAiResult]   = useState(null)
  const [aiLoading, setAiLoading] = useState(false)
  const [isListening, setIsListening] = useState(false)
  const [form, setForm] = useState({
    title:       '',
    description: '',
    waste_type:  '',
    severity:    'medium',
    location:    null,
    address:     '',
  })

  // Dropzone
  const onDrop = useCallback(async (acceptedFiles) => {
    setFiles(acceptedFiles)
    const newPreviews = acceptedFiles.map((f) => URL.createObjectURL(f))
    setPreviews(newPreviews)

    // Auto-run AI detection
    if (acceptedFiles.length > 0) {
      setAiLoading(true)
      try {
        const fd = new FormData()
        fd.append('file', acceptedFiles[0])
        const { data } = await aiAPI.detectWaste(fd)
        setAiResult(data)
        if (data.waste_type) {
          setForm((f) => ({
            ...f,
            waste_type:  data.waste_type,
            severity:    data.severity || 'medium',
            title:       data.suggested_title || f.title,
            description: data.suggested_description || f.description,
          }))
        }
        toast.success('AI analysis complete! 🤖')
      } catch {
        // AI failed — pre-fill with sensible defaults so user isn't blocked
        setAiResult({
          waste_type: 'mixed',
          confidence: 0.5,
          severity: 'medium',
          objects_detected: ['garbage'],
          suggested_title: 'Garbage issue reported',
          suggested_description: 'Waste found at this location. Please verify and take action.',
        })
        setForm((f) => ({
          ...f,
          waste_type:  f.waste_type  || 'mixed',
          severity:    f.severity    || 'medium',
          title:       f.title       || 'Garbage issue reported',
          description: f.description || 'Waste found at this location. Please verify and take action.',
        }))
        toast('AI auto-detection unavailable — defaults applied. You can edit them.', { icon: 'ℹ️' })
      } finally {
        setAiLoading(false)
      }
    }
  }, [])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { 'image/*': [], 'video/*': [] },
    maxFiles: 5,
    maxSize: 50 * 1024 * 1024,
  })

  // Voice input
  const startVoice = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast.error('Voice input not supported in this browser')
      return
    }
    const recognition = new window.webkitSpeechRecognition()
    recognition.lang = 'en-IN'
    recognition.continuous = false
    recognition.interimResults = false
    recognition.onstart  = () => setIsListening(true)
    recognition.onend    = () => setIsListening(false)
    recognition.onresult = (e) => {
      const transcript = e.results[0][0].transcript
      setForm((f) => ({ ...f, description: f.description + ' ' + transcript }))
      toast.success('Voice captured!')
    }
    recognition.start()
  }

  // Submit
  const { mutate: submit, isPending } = useMutation({
    mutationFn: async () => {
      const fd = new FormData()
      files.forEach((f) => fd.append('files', f))
      Object.entries(form).forEach(([k, v]) => {
        if (v !== null && v !== undefined) {
          fd.append(k, typeof v === 'object' ? JSON.stringify(v) : v)
        }
      })
      return complaintsAPI.create(fd)
    },
    onSuccess: ({ data }) => {
      toast.success(`Complaint filed! +50 EcoPoints earned 🌿`)
      navigate(`/complaint/${data.id}`)
    },
    onError: () => toast.error('Failed to submit complaint'),
  })

  const steps = [
    { n: 1, label: 'Upload Media' },
    { n: 2, label: 'Details' },
    { n: 3, label: 'Location' },
    { n: 4, label: 'Review' },
  ]

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-display font-bold text-white">Report Garbage Issue</h1>
        <p className="text-white/40 text-sm mt-1">AI-powered complaint filing with automatic waste detection</p>
      </div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={s.n} className="flex items-center gap-2 flex-1">
            <button
              onClick={() => step > s.n && setStep(s.n)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                step === s.n ? 'text-white' : step > s.n ? 'text-eco-400 cursor-pointer' : 'text-white/30'
              }`}
              style={step === s.n ? { background: 'rgba(0,255,136,0.15)', border: '1px solid rgba(0,255,136,0.3)' } : {}}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                step > s.n ? 'bg-eco-500 text-[#0a0f1e]' : step === s.n ? 'bg-eco-500/20 text-eco-400' : 'bg-white/10 text-white/30'
              }`}>
                {step > s.n ? '✓' : s.n}
              </span>
              <span className="hidden sm:block">{s.label}</span>
            </button>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-px ${step > s.n ? 'bg-eco-500/50' : 'bg-white/10'}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Media Upload */}
      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <GlassCard className="p-6" animate={false}>
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Camera className="w-5 h-5 text-eco-400" /> Upload Photos / Videos
              </h2>

              {/* Dropzone */}
              <div {...getRootProps()} className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
                isDragActive ? 'border-eco-400 bg-eco-500/10' : 'border-white/20 hover:border-white/40 hover:bg-white/5'
              }`}>
                <input {...getInputProps()} />
                <Upload className="w-10 h-10 text-white/30 mx-auto mb-3" />
                <p className="text-white/60 font-medium">Drop images/videos here or click to browse</p>
                <p className="text-white/30 text-xs mt-1">Supports JPG, PNG, MP4 • Max 50MB • Up to 5 files</p>
              </div>

              {/* Previews */}
              {previews.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-3">
                  {previews.map((p, i) => (
                    <div key={i} className="relative aspect-square rounded-xl overflow-hidden">
                      <img src={p} alt="" className="w-full h-full object-cover" />
                      <button
                        onClick={() => { setFiles(f => f.filter((_, j) => j !== i)); setPreviews(p => p.filter((_, j) => j !== i)) }}
                        className="absolute top-1 right-1 w-6 h-6 rounded-full bg-black/60 flex items-center justify-center text-white hover:bg-red-500/80 transition-colors"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {/* AI Result */}
              {aiLoading && (
                <div className="mt-4 flex items-center gap-3 p-4 rounded-xl"
                  style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.2)' }}>
                  <Loader2 className="w-5 h-5 text-eco-400 animate-spin" />
                  <div>
                    <p className="text-eco-400 text-sm font-medium">AI analyzing image...</p>
                    <p className="text-white/40 text-xs">YOLOv8 + TensorFlow waste detection</p>
                  </div>
                </div>
              )}

              {aiResult && !aiLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-4 p-4 rounded-xl"
                  style={{ background: 'rgba(0,255,136,0.05)', border: '1px solid rgba(0,255,136,0.2)' }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles className="w-4 h-4 text-eco-400" />
                    <span className="text-eco-400 text-sm font-semibold">AI Detection Results</span>
                    <span className="ml-auto text-xs text-white/40">{Math.round((aiResult.confidence || 0.9) * 100)}% confidence</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <span className="text-white/40">Waste Type:</span>
                      <div className="mt-1"><WasteTypeBadge type={aiResult.waste_type} /></div>
                    </div>
                    <div>
                      <span className="text-white/40">Severity:</span>
                      <div className={`mt-1 inline-block px-2 py-1 rounded-lg text-xs font-medium ${
                        aiResult.severity === 'critical' ? 'badge-critical' :
                        aiResult.severity === 'high'     ? 'badge-pending' : 'badge-inprogress'
                      }`}>{aiResult.severity}</div>
                    </div>
                    {aiResult.objects_detected && (
                      <div className="col-span-2">
                        <span className="text-white/40">Detected:</span>
                        <p className="text-white/70 text-xs mt-1">{aiResult.objects_detected.join(', ')}</p>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}

              <button
                onClick={() => setStep(2)}
                className="btn-primary w-full mt-6"
              >
                {files.length > 0 ? 'Continue to Details →' : 'Skip & Continue →'}
              </button>
            </GlassCard>
          </motion.div>
        )}

        {/* Step 2: Details */}
        {step === 2 && (
          <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <GlassCard className="p-6" animate={false}>
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                <Brain className="w-5 h-5 text-cyber-400" /> Complaint Details
              </h2>

              <div className="space-y-4">
                {/* Title */}
                <div>
                  <label className="text-white/60 text-sm mb-1.5 block">Title *</label>
                  <input
                    className="input-glass"
                    placeholder="Brief description of the issue"
                    value={form.title}
                    onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  />
                </div>

                {/* Description with Voice */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-white/60 text-sm">Description *</label>
                    <button
                      onClick={startVoice}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                        isListening ? 'text-red-400 bg-red-500/10 border border-red-500/30' : 'text-white/50 hover:text-white bg-white/5'
                      }`}
                    >
                      {isListening ? <MicOff className="w-3 h-3" /> : <Mic className="w-3 h-3" />}
                      {isListening ? 'Listening...' : 'Voice Input'}
                    </button>
                  </div>
                  <textarea
                    className="input-glass resize-none"
                    rows={4}
                    placeholder="Describe the garbage issue in detail..."
                    value={form.description}
                    onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                  />
                </div>

                {/* Waste Type */}
                <div>
                  <label className="text-white/60 text-sm mb-2 block">Waste Type *</label>
                  <div className="flex flex-wrap gap-2">
                    {WASTE_TYPES.map((t) => (
                      <button
                        key={t}
                        onClick={() => setForm((f) => ({ ...f, waste_type: t }))}
                        className={`px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                          form.waste_type === t ? 'ring-2 ring-eco-400 scale-105' : 'opacity-60 hover:opacity-100'
                        }`}
                      >
                        <WasteTypeBadge type={t} />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Severity */}
                <div>
                  <label className="text-white/60 text-sm mb-2 block">Severity *</label>
                  <div className="grid grid-cols-4 gap-2">
                    {SEVERITY.map((s) => (
                      <button
                        key={s}
                        onClick={() => setForm((f) => ({ ...f, severity: s }))}
                        className={`py-2 rounded-lg text-xs font-semibold capitalize transition-all ${
                          form.severity === s
                            ? s === 'critical' ? 'bg-red-500/30 text-red-400 border border-red-500/50' :
                              s === 'high'     ? 'bg-orange-500/30 text-orange-400 border border-orange-500/50' :
                              s === 'medium'   ? 'bg-yellow-500/30 text-yellow-400 border border-yellow-500/50' :
                                                 'bg-eco-500/30 text-eco-400 border border-eco-500/50'
                            : 'bg-white/5 text-white/40 hover:bg-white/10'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(1)} className="btn-secondary flex-1">← Back</button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!form.title || !form.description || !form.waste_type}
                  className="btn-primary flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Add Location →
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Step 3: Location */}
        {step === 3 && (
          <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <GlassCard className="p-6" animate={false}>
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-red-400" /> Pin Location
              </h2>
              <LocationPicker
                value={form.location}
                onChange={(loc) => setForm((f) => ({ ...f, location: loc.coords, address: loc.address }))}
              />
              {form.address && (
                <div className="mt-3 p-3 rounded-xl text-sm text-white/60"
                  style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>
                  📍 {form.address}
                </div>
              )}
              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(2)} className="btn-secondary flex-1">← Back</button>
                <button
                  onClick={() => setStep(4)}
                  disabled={!form.location}
                  className="btn-primary flex-1 disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Review →
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}

        {/* Step 4: Review */}
        {step === 4 && (
          <motion.div key="step4" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
            <GlassCard className="p-6" animate={false}>
              <h2 className="text-white font-semibold mb-4 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-eco-400" /> Review & Submit
              </h2>

              <div className="space-y-4">
                {previews[0] && (
                  <img src={previews[0]} alt="" className="w-full h-48 object-cover rounded-xl" />
                )}
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <div className="text-white/40 text-xs mb-1">Title</div>
                    <div className="text-white font-medium">{form.title}</div>
                  </div>
                  <div className="p-3 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <div className="text-white/40 text-xs mb-1">Waste Type</div>
                    <WasteTypeBadge type={form.waste_type} />
                  </div>
                  <div className="p-3 rounded-xl col-span-2" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <div className="text-white/40 text-xs mb-1">Description</div>
                    <div className="text-white/70">{form.description}</div>
                  </div>
                  <div className="p-3 rounded-xl col-span-2" style={{ background: 'rgba(255,255,255,0.04)' }}>
                    <div className="text-white/40 text-xs mb-1">Location</div>
                    <div className="text-white/70">📍 {form.address}</div>
                  </div>
                </div>

                {/* EcoPoints preview */}
                <div className="p-4 rounded-xl flex items-center gap-3"
                  style={{ background: 'rgba(251,191,36,0.08)', border: '1px solid rgba(251,191,36,0.2)' }}>
                  <span className="text-2xl">⭐</span>
                  <div>
                    <div className="text-yellow-400 font-semibold">+50 EcoPoints on verification</div>
                    <div className="text-white/40 text-xs">Government reviews within 5 days</div>
                  </div>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <button onClick={() => setStep(3)} className="btn-secondary flex-1">← Back</button>
                <button
                  onClick={() => submit()}
                  disabled={isPending}
                  className="btn-primary flex-1 flex items-center justify-center gap-2"
                >
                  {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                  {isPending ? 'Submitting...' : 'Submit Report'}
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
