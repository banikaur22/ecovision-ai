import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Send, Mic, MicOff, Sparkles, Leaf, RefreshCw, Copy, ThumbsUp } from 'lucide-react'
import { aiAPI } from '@/lib/api'
import toast from 'react-hot-toast'
import GlassCard from '@/components/ui/GlassCard'

const SUGGESTIONS = [
  'How do I recycle plastic bottles?',
  'What is e-waste and how to dispose it?',
  'How can I reduce household waste?',
  'What are the benefits of composting?',
  'How to identify hazardous waste?',
  'What is the carbon footprint of landfills?',
]

const SYSTEM_INTRO = {
  id: 'intro',
  role: 'assistant',
  content: `Hello! I'm **EcoBot**, your AI environmental assistant powered by Google Gemini. 🌿

I can help you with:
- ♻️ **Recycling guidance** for all waste types
- 🌍 **Environmental awareness** and sustainability tips
- 🗑️ **Waste disposal** best practices
- 📊 **Carbon footprint** reduction strategies
- 🏙️ **Smart city** waste management insights

What would you like to know today?`,
  timestamp: new Date(),
}

export default function EcoBot() {
  const [messages, setMessages] = useState([SYSTEM_INTRO])
  const [input, setInput]       = useState('')
  const [loading, setLoading]   = useState(false)
  const [isListening, setIsListening] = useState(false)
  const bottomRef = useRef(null)
  const inputRef  = useRef(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = async (text = input) => {
    if (!text.trim() || loading) return
    const userMsg = { id: Date.now(), role: 'user', content: text, timestamp: new Date() }
    setMessages((m) => [...m, userMsg])
    setInput('')
    setLoading(true)

    try {
      const history = messages
        .filter((m) => m.id !== 'intro')
        .map((m) => ({ role: m.role, content: m.content }))
      history.push({ role: 'user', content: text })

      const { data } = await aiAPI.chatWithEcoBot(history)
      const botMsg = {
        id:        Date.now() + 1,
        role:      'assistant',
        content:   data.response,
        timestamp: new Date(),
        sources:   data.sources,
      }
      setMessages((m) => [...m, botMsg])
    } catch {
      setMessages((m) => [...m, {
        id:        Date.now() + 1,
        role:      'assistant',
        content:   'Sorry, I encountered an error. Please try again.',
        timestamp: new Date(),
        error:     true,
      }])
    } finally {
      setLoading(false)
    }
  }

  const startVoice = () => {
    if (!('webkitSpeechRecognition' in window)) {
      toast.error('Voice not supported')
      return
    }
    const r = new window.webkitSpeechRecognition()
    r.lang = 'en-IN'
    r.onstart  = () => setIsListening(true)
    r.onend    = () => setIsListening(false)
    r.onresult = (e) => {
      const t = e.results[0][0].transcript
      setInput(t)
      sendMessage(t)
    }
    r.start()
  }

  const formatContent = (text) => {
    return text
      .replace(/\*\*(.*?)\*\*/g, '<strong class="text-eco-400">$1</strong>')
      .replace(/\*(.*?)\*/g, '<em>$1</em>')
      .replace(/\n/g, '<br/>')
  }

  return (
    <div className="max-w-3xl mx-auto h-[calc(100vh-140px)] flex flex-col gap-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-eco-400" />
            EcoBot AI Assistant
          </h1>
          <p className="text-white/40 text-sm mt-1">Powered by Google Gemini • Environmental Intelligence</p>
        </div>
        <button
          onClick={() => setMessages([SYSTEM_INTRO])}
          className="btn-secondary flex items-center gap-2 text-xs"
        >
          <RefreshCw className="w-3 h-3" /> New Chat
        </button>
      </div>

      {/* Chat Window */}
      <GlassCard className="flex-1 flex flex-col overflow-hidden p-0" animate={false}>
        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <AnimatePresence>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
              >
                {/* Avatar */}
                <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                  msg.role === 'assistant'
                    ? 'bg-gradient-to-br from-eco-500 to-cyber-500'
                    : 'bg-gradient-to-br from-purple-500 to-blue-500'
                }`}>
                  {msg.role === 'assistant' ? <Leaf className="w-4 h-4 text-white" /> : '👤'}
                </div>

                {/* Bubble */}
                <div className={`max-w-[80%] ${msg.role === 'user' ? 'items-end' : 'items-start'} flex flex-col gap-1`}>
                  <div
                    className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'text-white rounded-tr-sm'
                        : 'text-white/85 rounded-tl-sm'
                    } ${msg.error ? 'border border-red-500/30' : ''}`}
                    style={msg.role === 'user'
                      ? { background: 'linear-gradient(135deg, rgba(0,255,136,0.2), rgba(0,212,255,0.2))', border: '1px solid rgba(0,255,136,0.2)' }
                      : { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }
                    }
                    dangerouslySetInnerHTML={{ __html: formatContent(msg.content) }}
                  />
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-white/25">
                      {msg.timestamp?.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {msg.role === 'assistant' && !msg.error && (
                      <button
                        onClick={() => { navigator.clipboard.writeText(msg.content); toast.success('Copied!') }}
                        className="text-white/20 hover:text-white/50 transition-colors"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Loading */}
          {loading && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-eco-500 to-cyber-500 flex items-center justify-center">
                <Leaf className="w-4 h-4 text-white" />
              </div>
              <div className="px-4 py-3 rounded-2xl rounded-tl-sm"
                style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.08)' }}>
                <div className="flex gap-1">
                  {[0, 1, 2].map((i) => (
                    <motion.div
                      key={i}
                      className="w-2 h-2 rounded-full bg-eco-400"
                      animate={{ opacity: [0.3, 1, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Suggestions */}
        {messages.length <= 1 && (
          <div className="px-4 pb-3">
            <p className="text-white/30 text-xs mb-2">Suggested questions:</p>
            <div className="flex flex-wrap gap-2">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => sendMessage(s)}
                  className="px-3 py-1.5 rounded-full text-xs text-white/60 hover:text-white transition-all"
                  style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="p-4 border-t border-white/5">
          <div className="flex gap-2">
            <input
              ref={inputRef}
              className="input-glass flex-1"
              placeholder="Ask about recycling, waste management, sustainability..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
            />
            <button
              onClick={startVoice}
              className={`p-3 rounded-xl transition-all ${
                isListening ? 'text-red-400 bg-red-500/10 border border-red-500/30' : 'text-white/50 hover:text-white bg-white/5 border border-white/10'
              }`}
            >
              {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            </button>
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim() || loading}
              className="btn-primary px-4 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}
