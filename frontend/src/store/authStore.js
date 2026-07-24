import { create } from 'zustand'
import { persist } from 'zustand/middleware'

// ─── Demo user for development (no backend needed) ────────────────────────────
const DEMO_USER = {
  id:               'demo-user-001',
  email:            'demo@ecovision.ai',
  name:             'Demo Citizen',
  avatar:           'https://api.dicebear.com/7.x/avataaars/svg?seed=ecovision',
  role:             'citizen',
  eco_points:       1250,
  eco_tier:         'Silver',
  city:             'Delhi',
  state:            'Delhi',
  total_reports:    12,
  verified_reports: 8,
  is_active:        true,
}

const DEMO_ADMIN = {
  ...DEMO_USER,
  id:    'demo-admin-001',
  email: 'admin@ecovision.ai',
  name:  'Municipality Admin',
  role:  'municipality',
}

const DEMO_TOKEN       = 'demo_jwt_token_ecovision_2024'
const DEMO_ADMIN_TOKEN = 'demo_admin_token_ecovision_2024'

export const useAuthStore = create(
  persist(
    (set, get) => ({
      user:    null,
      token:   null,
      loading: false,
      error:   null,

      // Initialize auth — tries Firebase, falls back to persisted state
      init: () => {
        // If already have user from persist, just mark not loading
        const { user, token } = get()
        if (user && token) {
          set({ loading: false })
          return () => {}
        }

        // Try Firebase auth listener using dynamic imports (ES module safe)
        let unsubscribe = () => {}
        ;(async () => {
          try {
            const [{ auth }, { onAuthStateChanged }, { authAPI }] = await Promise.all([
              import('@/lib/firebase'),
              import('firebase/auth'),
              import('@/lib/api'),
            ])

            unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
              if (firebaseUser) {
                try {
                  const idToken = await firebaseUser.getIdToken()
                  const { data } = await authAPI.googleLogin(idToken)
                  set({ user: data.user, token: data.access_token, loading: false })
                } catch {
                  set({ loading: false })
                }
              } else {
                set({ loading: false })
              }
            })
          } catch {
            set({ loading: false })
          }
        })()

        // Return a cleanup function — the async unsubscribe is assigned by the time
        // React calls cleanup (component unmount), so this works correctly.
        return () => { unsubscribe() }
      },

      // Google Sign In — tries real Firebase, falls back to demo mode
      loginWithGoogle: async () => {
        set({ loading: true, error: null })
        try {
          // Try real Firebase + backend
          const { signInWithGoogle } = await import('@/lib/firebase')
          const { authAPI } = await import('@/lib/api')

          const result  = await signInWithGoogle()
          const idToken = await result.user.getIdToken()
          const { data } = await authAPI.googleLogin(idToken)
          set({ user: data.user, token: data.access_token, loading: false })
          return data.user
        } catch (err) {
          // Demo mode fallback — works without backend
          console.warn('Firebase/backend unavailable, using demo mode:', err.message)
          const demoUser = DEMO_USER
          set({ user: demoUser, token: DEMO_TOKEN, loading: false, error: null })
          return demoUser
        }
      },

      // Admin demo login
      loginAsAdmin: () => {
        set({ user: DEMO_ADMIN, token: DEMO_ADMIN_TOKEN, loading: false })
        return DEMO_ADMIN
      },

      // Logout
      logout: async () => {
        try {
          const { signOutUser } = await import('@/lib/firebase')
          await signOutUser()
        } catch {}
        set({ user: null, token: null })
      },

      // Update user profile
      updateUser: (updates) => {
        set((state) => ({ user: { ...state.user, ...updates } }))
      },

      // Role helpers
      hasRole: (roles) => {
        const { user } = get()
        if (!user) return false
        return roles.includes(user.role)
      },

      isAdmin:   () => get().hasRole(['admin', 'municipality']),
      isCitizen: () => get().hasRole(['citizen']),
      isNGO:     () => get().hasRole(['ngo']),
    }),
    {
      name:        'ecovision-auth',
      partialize:  (state) => ({ user: state.user, token: state.token }),
    }
  )
)
