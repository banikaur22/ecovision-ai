import { Navigate, Outlet } from 'react-router-dom'
import { useEffect } from 'react'
import { useAuthStore } from '@/store/authStore'
import LoadingScreen from '@/components/ui/LoadingScreen'

export default function ProtectedRoute() {
  const { user, token, loading, init } = useAuthStore()

  useEffect(() => {
    const unsubscribe = init()
    return () => { if (typeof unsubscribe === 'function') unsubscribe() }
  }, [])

  // If we have persisted user+token, allow through immediately
  if (user && token) return <Outlet />
  if (loading)       return <LoadingScreen />
  return <Navigate to="/login" replace />
}
