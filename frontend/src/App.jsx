import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/store/authStore'
import { AnimatePresence } from 'framer-motion'

// Layouts
import DashboardLayout from '@/layouts/DashboardLayout'
import AuthLayout from '@/layouts/AuthLayout'

// Pages — Public
import LandingPage from '@/pages/LandingPage'
import LoginPage from '@/pages/auth/LoginPage'

// Pages — Citizen
import CitizenDashboard from '@/pages/citizen/Dashboard'
import ReportComplaint from '@/pages/citizen/ReportComplaint'
import MyComplaints from '@/pages/citizen/MyComplaints'
import EcoPoints from '@/pages/citizen/EcoPoints'
import Leaderboard from '@/pages/citizen/Leaderboard'
import Challenges from '@/pages/citizen/Challenges'
import EcoBot from '@/pages/citizen/EcoBot'
import SocialFeed from '@/pages/citizen/SocialFeed'
import GreenImpact from '@/pages/citizen/GreenImpact'

// Pages — Admin / Municipality
import AdminDashboard from '@/pages/admin/Dashboard'
import ComplaintManagement from '@/pages/admin/ComplaintManagement'
import Analytics from '@/pages/admin/Analytics'
import RouteOptimization from '@/pages/admin/RouteOptimization'
import IoTBins from '@/pages/admin/IoTBins'
import NGOPortal from '@/pages/admin/NGOPortal'
import Reports from '@/pages/admin/Reports'
import UserManagement from '@/pages/admin/UserManagement'

// Pages — Shared
import HeatmapPage from '@/pages/shared/HeatmapPage'
import ComplaintDetail from '@/pages/shared/ComplaintDetail'
import ProfilePage from '@/pages/shared/ProfilePage'
import NotFound from '@/pages/NotFound'

// Guards
import ProtectedRoute from '@/components/auth/ProtectedRoute'
import RoleGuard from '@/components/auth/RoleGuard'

export default function App() {
  const { user } = useAuthStore()

  return (
    <AnimatePresence mode="wait">
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        {/* Citizen Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<DashboardLayout role="citizen" />}>
            <Route path="/dashboard" element={<CitizenDashboard />} />
            <Route path="/report" element={<ReportComplaint />} />
            <Route path="/my-complaints" element={<MyComplaints />} />
            <Route path="/eco-points" element={<EcoPoints />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/challenges" element={<Challenges />} />
            <Route path="/ecobot" element={<EcoBot />} />
            <Route path="/social-feed" element={<SocialFeed />} />
            <Route path="/green-impact" element={<GreenImpact />} />
            <Route path="/heatmap" element={<HeatmapPage />} />
            <Route path="/complaint/:id" element={<ComplaintDetail />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>
        </Route>

        {/* Admin / Municipality Routes */}
        <Route element={<ProtectedRoute />}>
          <Route element={<RoleGuard roles={['admin', 'municipality', 'ngo']} />}>
            <Route element={<DashboardLayout role="admin" />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/complaints" element={<ComplaintManagement />} />
              <Route path="/admin/analytics" element={<Analytics />} />
              <Route path="/admin/routes" element={<RouteOptimization />} />
              <Route path="/admin/iot-bins" element={<IoTBins />} />
              <Route path="/admin/ngo" element={<NGOPortal />} />
              <Route path="/admin/reports" element={<Reports />} />
              <Route path="/admin/users" element={<UserManagement />} />
              <Route path="/admin/heatmap" element={<HeatmapPage />} />
              <Route path="/admin/complaint/:id" element={<ComplaintDetail />} />
            </Route>
          </Route>
        </Route>

        {/* Fallback */}
        <Route path="/404" element={<NotFound />} />
        <Route path="*" element={<Navigate to="/404" replace />} />
      </Routes>
    </AnimatePresence>
  )
}
