import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import DashboardLayout from './layouts/DashboardLayout'
import HomePage from './pages/HomePage'
import SettingsPage from './pages/SettingsPage'
import AuthForm from './components/AuthForm'

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? children : <Navigate to="/login" replace />
}

export default function AppRoutes() {
  const { mode, loading, error, submitAuth, toggleMode, isAuthenticated, session } = useAuth()

  if (!session && !isAuthenticated) {
    return (
      <Routes>
        <Route path="/login" element={<AuthForm mode={mode} loading={loading} error={error} onSubmit={submitAuth} onToggleMode={toggleMode} />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    )
  }

  return (
    <Routes>
      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/" element={<HomePage />} />
        <Route path="/settings" element={<SettingsPage />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
