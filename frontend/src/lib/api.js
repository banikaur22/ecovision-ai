import axios from 'axios'
import { useAuthStore } from '@/store/authStore'

const DEMO_TOKEN = 'demo_jwt_token_ecovision_2024'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api/v1',
  timeout: 8000,
  headers: { 'Content-Type': 'application/json' },
})

// Request interceptor — attach JWT
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token
    if (token) config.headers.Authorization = `Bearer ${token}`
    return config
  },
  (error) => Promise.reject(error)
)

// Response interceptor — handle 401 + network errors gracefully
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const token = useAuthStore.getState().token
      // Don't logout in demo mode
      if (token !== DEMO_TOKEN) {
        useAuthStore.getState().logout()
        window.location.href = '/login'
      }
    }
    // Network error — backend not running
    if (!error.response) {
      console.warn('Backend offline — API call failed:', error.config?.url)
    }
    return Promise.reject(error)
  }
)

// ─── Auth ────────────────────────────────────────────────────────────────────
export const authAPI = {
  googleLogin:  (idToken) => api.post('/auth/google', { id_token: idToken }),
  getProfile:   ()        => api.get('/auth/me'),
  updateProfile:(data)    => api.put('/auth/me', data),
}

// ─── Complaints ───────────────────────────────────────────────────────────────
export const complaintsAPI = {
  create:       (data)    => api.post('/complaints', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getAll:       (params)  => api.get('/complaints', { params }),
  getById:      (id)      => api.get(`/complaints/${id}`),
  getMine:      (params)  => api.get('/complaints/mine', { params }),
  update:       (id, data)=> api.put(`/complaints/${id}`, data),
  delete:       (id)      => api.delete(`/complaints/${id}`),
  upvote:       (id)      => api.post(`/complaints/${id}/upvote`),
  addComment:   (id, text)=> api.post(`/complaints/${id}/comments`, { text }),
  getHotspots:  ()        => api.get('/complaints/hotspots'),
  getStats:     ()        => api.get('/complaints/stats'),
}

// ─── AI Services ─────────────────────────────────────────────────────────────
export const aiAPI = {
  detectWaste:      (formData) => api.post('/ai/detect', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  classifyWaste:    (formData) => api.post('/ai/classify', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  generateSummary:  (data)     => api.post('/ai/summary', data),
  chatWithEcoBot:   (messages) => api.post('/ai/chat', { messages }),
  detectFake:       (data)     => api.post('/ai/fake-detect', data),
  predictOverflow:  (binId)    => api.get(`/ai/predict/overflow/${binId}`),
  generateReport:   (params)   => api.post('/ai/report', params),
  voiceToText:      (audio)    => api.post('/ai/voice', audio, { headers: { 'Content-Type': 'multipart/form-data' } }),
}

// ─── EcoPoints & Rewards ──────────────────────────────────────────────────────
export const rewardsAPI = {
  getMyPoints:      ()        => api.get('/rewards/points'),
  getHistory:       ()        => api.get('/rewards/history'),
  getLeaderboard:   (type)    => api.get(`/rewards/leaderboard/${type}`),
  claimReward:      (id)      => api.post(`/rewards/claim/${id}`),
  getAvailableRewards: ()     => api.get('/rewards/available'),
}

// ─── Analytics ────────────────────────────────────────────────────────────────
export const analyticsAPI = {
  getDashboard:     ()        => api.get('/analytics/dashboard'),
  getHeatmapData:   (params)  => api.get('/analytics/heatmap', { params }),
  getWasteTrends:   (params)  => api.get('/analytics/trends', { params }),
  getCityStats:     ()        => api.get('/analytics/city-stats'),
  getZoneAnalysis:  (zone)    => api.get(`/analytics/zones/${zone}`),
  getImpactMetrics: ()        => api.get('/analytics/impact'),
}

// ─── IoT Bins ─────────────────────────────────────────────────────────────────
export const iotAPI = {
  getAllBins:        ()        => api.get('/iot/bins'),
  getBinById:        (id)      => api.get(`/iot/bins/${id}`),
  getBinHistory:     (id)      => api.get(`/iot/bins/${id}/history`),
  updateBinStatus:   (id, data)=> api.put(`/iot/bins/${id}`, data),
  getAlerts:         ()        => api.get('/iot/alerts'),
  getRoutes:         ()        => api.get('/iot/routes'),
  optimizeRoutes:    ()        => api.post('/iot/routes/optimize'),
}

// ─── Challenges ───────────────────────────────────────────────────────────────
export const challengesAPI = {
  getAll:           ()        => api.get('/challenges'),
  getById:          (id)      => api.get(`/challenges/${id}`),
  join:             (id)      => api.post(`/challenges/${id}/join`),
  submit:           (id, data)=> api.post(`/challenges/${id}/submit`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  getMyProgress:    ()        => api.get('/challenges/my-progress'),
}

// ─── Social Feed ──────────────────────────────────────────────────────────────
export const socialAPI = {
  getFeed:          (params)  => api.get('/social/feed', { params }),
  createPost:       (data)    => api.post('/social/posts', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  likePost:         (id)      => api.post(`/social/posts/${id}/like`),
  commentPost:      (id, text)=> api.post(`/social/posts/${id}/comments`, { text }),
  sharePost:        (id)      => api.post(`/social/posts/${id}/share`),
}

// ─── NGO ──────────────────────────────────────────────────────────────────────
export const ngoAPI = {
  getAll:           ()        => api.get('/ngo'),
  getById:          (id)      => api.get(`/ngo/${id}`),
  collaborate:      (id, data)=> api.post(`/ngo/${id}/collaborate`, data),
  getCleanupEvents: ()        => api.get('/ngo/events'),
  joinEvent:        (id)      => api.post(`/ngo/events/${id}/join`),
}

// ─── Admin ────────────────────────────────────────────────────────────────────
export const adminAPI = {
  getUsers:         (params)  => api.get('/admin/users', { params }),
  updateUserRole:   (id, role)=> api.put(`/admin/users/${id}/role`, { role }),
  getSystemStats:   ()        => api.get('/admin/stats'),
  reviewRewards:    ()        => api.post('/admin/rewards/review'),
  exportData:       (params)  => api.get('/admin/export', { params, responseType: 'blob' }),
}

export default api
