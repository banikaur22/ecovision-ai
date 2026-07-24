import { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { motion, AnimatePresence } from 'framer-motion'
import { Rss, Heart, Share2, MessageSquare, Plus, X, Send } from 'lucide-react'
import { socialAPI } from '@/lib/api'
import GlassCard from '@/components/ui/GlassCard'
import toast from 'react-hot-toast'
import { formatDistanceToNow } from 'date-fns'

export default function SocialFeed() {
  const qc = useQueryClient()
  const [showPost, setShowPost] = useState(false)
  const [postContent, setPostContent] = useState('')
  const [postType, setPostType] = useState('awareness')

  const { data } = useQuery({
    queryKey: ['social-feed'],
    queryFn: () => socialAPI.getFeed().then(r => r.data),
  })
  const posts = data?.posts || []

  const { mutate: likePost } = useMutation({
    mutationFn: (id) => socialAPI.likePost(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['social-feed'] }),
    onError: () => toast.error('Could not like post'),
  })

  const { mutate: createPost, isPending } = useMutation({
    mutationFn: () => {
      const fd = new FormData()
      fd.append('content', postContent)
      fd.append('post_type', postType)
      return socialAPI.createPost(fd)
    },
    onSuccess: () => {
      toast.success('Post shared! 🌿')
      setPostContent('')
      setShowPost(false)
      qc.invalidateQueries({ queryKey: ['social-feed'] })
    },
    onError: () => toast.error('Failed to post'),
  })

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-display font-bold text-white flex items-center gap-2">
          <Rss className="w-6 h-6 text-orange-400" /> Eco Social Feed
        </h1>
        <button onClick={() => setShowPost(true)} className="btn-primary text-sm flex items-center gap-2">
          <Plus className="w-4 h-4" /> Post
        </button>
      </div>

      {/* Create Post Modal */}
      <AnimatePresence>
        {showPost && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
          >
            <GlassCard className="p-5" animate={false}>
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-white font-semibold">Share with Community</h3>
                <button onClick={() => setShowPost(false)} className="text-white/40 hover:text-white">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <textarea
                className="input-glass resize-none w-full mb-3"
                rows={3}
                placeholder="Share your eco story, tip, or cleanup update..."
                value={postContent}
                onChange={(e) => setPostContent(e.target.value)}
              />
              <div className="flex items-center gap-3">
                <div className="flex gap-2">
                  {['awareness', 'cleanup', 'tip'].map((t) => (
                    <button key={t} onClick={() => setPostType(t)}
                      className={`px-3 py-1 rounded-full text-xs font-medium capitalize transition-all ${
                        postType === t ? 'bg-eco-500/20 text-eco-400 border border-eco-500/30' : 'text-white/40 bg-white/5'
                      }`}>{t}</button>
                  ))}
                </div>
                <button
                  onClick={() => createPost()}
                  disabled={!postContent.trim() || isPending}
                  className="btn-primary ml-auto flex items-center gap-2 text-sm disabled:opacity-40"
                >
                  <Send className="w-3 h-3" />
                  {isPending ? 'Posting...' : 'Share'}
                </button>
              </div>
            </GlassCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Posts */}
      <div className="space-y-4">
        {posts.map((post, i) => (
          <motion.div key={post.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}>
            <GlassCard className="p-5" animate={false}>
              <div className="flex items-center gap-3 mb-3">
                <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${post.user?.name || post.id}`}
                  alt="" className="w-10 h-10 rounded-full border border-white/10" />
                <div>
                  <div className="text-white font-medium text-sm">{post.user?.name || 'EcoVision User'}</div>
                  <div className="text-white/30 text-xs">{formatDistanceToNow(new Date(post.created_at), { addSuffix: true })}</div>
                </div>
                <span className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                  post.post_type === 'cleanup' ? 'bg-eco-500/20 text-eco-400' : 'bg-orange-500/20 text-orange-400'
                }`}>{post.post_type}</span>
              </div>
              <p className="text-white/80 text-sm leading-relaxed mb-4">{post.content}</p>
              <div className="flex items-center gap-4 text-white/40 text-sm">
                <button onClick={() => likePost(post.id)} className="flex items-center gap-1.5 hover:text-red-400 transition-colors">
                  <Heart className="w-4 h-4" />{post.likes_count}
                </button>
                <button className="flex items-center gap-1.5 hover:text-cyber-400 transition-colors">
                  <MessageSquare className="w-4 h-4" />Comment
                </button>
                <button
                  onClick={() => { navigator.clipboard.writeText(window.location.href); toast.success('Link copied!') }}
                  className="flex items-center gap-1.5 hover:text-eco-400 transition-colors ml-auto"
                >
                  <Share2 className="w-4 h-4" />{post.shares_count}
                </button>
              </div>
            </GlassCard>
          </motion.div>
        ))}
      </div>
    </div>
  )
}
