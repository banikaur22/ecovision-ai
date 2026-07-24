import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Leaf, ArrowRight, MapPin, Brain, Trophy, Zap, Shield, Globe, ChevronDown } from 'lucide-react'

const features = [
  { icon: Brain,  title: 'AI Waste Detection',    desc: 'YOLOv8-powered real-time garbage detection and classification from images/videos.',  color: 'green' },
  { icon: MapPin, title: 'Smart City Heatmaps',   desc: 'Google Maps integration with live garbage hotspot heatmaps and optimized truck routes.', color: 'blue' },
  { icon: Trophy, title: 'EcoPoints Rewards',     desc: 'Gamified civic engagement — earn points, climb leaderboards, win real rewards.',       color: 'yellow' },
  { icon: Zap,    title: 'IoT Bin Simulation',    desc: 'Virtual smart bin network with real-time fill monitoring and predictive overflow alerts.', color: 'purple' },
  { icon: Shield, title: 'Fake Complaint AI',     desc: 'ML-powered fake complaint detection to ensure data integrity and fair rewards.',         color: 'red' },
  { icon: Globe,  title: 'Gemini AI Assistant',   desc: 'Conversational AI for recycling guidance, waste education, and environmental awareness.', color: 'cyan' },
]

const stats = [
  { value: '2.4M+', label: 'Complaints Resolved' },
  { value: '847',   label: 'Cities Connected' },
  { value: '98.2%', label: 'AI Accuracy' },
  { value: '₹12Cr', label: 'Rewards Distributed' },
]

export default function LandingPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#0a0f1e] text-white overflow-x-hidden">
      {/* Background */}
      <div className="fixed inset-0 bg-grid opacity-20 pointer-events-none" />
      <div className="fixed top-0 left-1/4 w-[600px] h-[600px] rounded-full blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,255,136,0.08) 0%, transparent 70%)' }} />
      <div className="fixed bottom-0 right-1/4 w-[600px] h-[600px] rounded-full blur-3xl pointer-events-none"
        style={{ background: 'radial-gradient(circle, rgba(0,212,255,0.08) 0%, transparent 70%)' }} />

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 lg:px-12 py-4"
        style={{ background: 'rgba(10,15,30,0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg, #00ff88, #00d4ff)' }}>
            <Leaf className="w-5 h-5 text-[#0a0f1e]" />
          </div>
          <span className="font-display font-bold text-lg">EcoVision <span className="text-neon-green">AI</span></span>
        </div>
        <div className="hidden md:flex items-center gap-8 text-sm text-white/60">
          <a href="#features" className="hover:text-white transition-colors">Features</a>
          <a href="#stats" className="hover:text-white transition-colors">Impact</a>
          <a href="#how" className="hover:text-white transition-colors">How It Works</a>
        </div>
        <button onClick={() => navigate('/login')} className="btn-primary text-sm">
          Get Started
        </button>
      </nav>

      {/* Hero */}
      <section className="relative min-h-screen flex items-center justify-center px-6 pt-20">
        <div className="text-center max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold mb-8"
              style={{ background: 'rgba(0,255,136,0.1)', border: '1px solid rgba(0,255,136,0.2)', color: '#00ff88' }}>
              <span className="w-2 h-2 rounded-full bg-eco-400 animate-pulse" />
              AI-Powered Smart City Waste Management Platform
            </div>

            <h1 className="text-5xl md:text-7xl lg:text-8xl font-display font-black leading-none mb-6">
              <span className="text-white">The Future of</span>
              <br />
              <span className="text-gradient">Waste Management</span>
              <br />
              <span className="text-white">is Here</span>
            </h1>

            <p className="text-lg md:text-xl text-white/50 max-w-2xl mx-auto mb-10 leading-relaxed">
              AI-powered smart city platform combining YOLOv8 detection, Gemini AI, IoT simulation,
              and civic gamification to build cleaner, greener cities.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <button onClick={() => navigate('/login')}
                className="btn-primary flex items-center gap-2 text-base px-8 py-4">
                Launch Platform <ArrowRight className="w-5 h-5" />
              </button>
              <button onClick={() => navigate('/login')}
                className="btn-secondary flex items-center gap-2 text-base px-8 py-4">
                Watch Demo
              </button>
            </div>
          </motion.div>

          {/* Floating Cards */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto"
          >
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5 + i * 0.1 }}
                className="glass-card p-4 text-center"
              >
                <div className="text-2xl font-display font-black text-gradient">{s.value}</div>
                <div className="text-xs text-white/40 mt-1">{s.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/30"
        >
          <ChevronDown className="w-6 h-6" />
        </motion.div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-display font-black mb-4">
              Powered by <span className="text-gradient">Next-Gen AI</span>
            </h2>
            <p className="text-white/40 text-lg max-w-xl mx-auto">
              Every feature is designed to make waste management smarter, faster, and more engaging.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="glass-card-hover p-6 group"
              >
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-transform duration-300 group-hover:scale-110`}
                  style={{
                    background: f.color === 'green' ? 'rgba(0,255,136,0.1)' :
                                f.color === 'blue'  ? 'rgba(0,212,255,0.1)' :
                                f.color === 'yellow'? 'rgba(251,191,36,0.1)' :
                                f.color === 'purple'? 'rgba(139,92,246,0.1)' :
                                f.color === 'red'   ? 'rgba(255,68,68,0.1)' :
                                                      'rgba(6,182,212,0.1)',
                    border: `1px solid ${
                      f.color === 'green' ? 'rgba(0,255,136,0.2)' :
                      f.color === 'blue'  ? 'rgba(0,212,255,0.2)' :
                      f.color === 'yellow'? 'rgba(251,191,36,0.2)' :
                      f.color === 'purple'? 'rgba(139,92,246,0.2)' :
                      f.color === 'red'   ? 'rgba(255,68,68,0.2)' :
                                            'rgba(6,182,212,0.2)'
                    }`,
                  }}>
                  <f.icon className="w-6 h-6" style={{
                    color: f.color === 'green' ? '#00ff88' : f.color === 'blue' ? '#00d4ff' :
                           f.color === 'yellow' ? '#fbbf24' : f.color === 'purple' ? '#8b5cf6' :
                           f.color === 'red' ? '#ff4444' : '#06b6d4'
                  }} />
                </div>
                <h3 className="text-white font-semibold text-lg mb-2">{f.title}</h3>
                <p className="text-white/40 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="glass-card p-12"
            style={{ border: '1px solid rgba(0,255,136,0.2)', boxShadow: '0 0 60px rgba(0,255,136,0.1)' }}
          >
            <h2 className="text-4xl font-display font-black mb-4">
              Join <span className="text-gradient">2.4 Million+</span> Citizens
            </h2>
            <p className="text-white/50 mb-8">
              Making India cleaner, one report at a time. Sign in with Google and start earning EcoPoints today.
            </p>
            <button onClick={() => navigate('/login')} className="btn-primary text-base px-10 py-4 flex items-center gap-2 mx-auto">
              <Leaf className="w-5 h-5" />
              Start Your EcoJourney
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8 px-6 text-center text-white/30 text-sm">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Leaf className="w-4 h-4 text-eco-500" />
          <span className="font-display font-bold text-white/60">EcoVision AI</span>
        </div>
      </footer>
    </div>
  )
}
