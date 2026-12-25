import { BrowserRouter, Navigate, Route, Routes, useNavigate } from 'react-router'
import { AdminAuthProvider, useAdminAuth } from './auth/AdminAuthProvider.jsx'
import RequireAdmin from './auth/RequireAdmin.jsx'
import AdminDashboardPage from './pages/AdminDashboardPage.jsx'
import LoginPage from './pages/LoginPage.jsx'

function AppRoutes() {
  const { session, logout, updateAdminSession } = useAdminAuth()
  const navigate = useNavigate()

  function handleSignOut() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <Routes>
      <Route path="/" element={<Navigate to={session ? '/admin/dashboard' : '/login'} replace />} />
      <Route path="/login" element={session ? <Navigate to="/admin/dashboard" replace /> : <LoginPage />} />
      <Route path="/admin" element={<RequireAdmin />}>
        <Route index element={<Navigate to="dashboard" replace />} />
      <Route path=":section" element={<AdminDashboardPage session={session} onSignOut={handleSignOut} onSessionUpdate={updateAdminSession} />} />
      </Route>
      <Route path="*" element={<Navigate to={session ? '/admin/dashboard' : '/login'} replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AdminAuthProvider>
        <AppRoutes />
      </AdminAuthProvider>
    </BrowserRouter>
  )
}
