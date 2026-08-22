import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './hooks/useAuth'
import DashboardLayout from './layouts/DashboardLayout'

import HomePage from './pages/HomePage'
import SettingsPage from './pages/SettingsPage'
import CommentModerationPage from './pages/CommentModerationPage'
import StudioPage from './pages/StudioPage'
import AnalyticsPage from './pages/AnalyticsPage'
import LeadsPage from './pages/LeadsPage'
import ProductCataloguePage from './pages/ProductCataloguePage'
import UserManualPage from './pages/UserManualPage'
import EmailAutomationPage from './pages/EmailAutomationPage'

import AuthForm from './components/AuthForm'

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()

  return isAuthenticated ? (
    children
  ) : (
    <Navigate to="/login" replace />
  )
}

export default function AppRoutes() {
  const {
    mode,
    loading,
    error,
    submitAuth,
    toggleMode,
    isAuthenticated,
    session,
  } = useAuth()

  /*
   * ================================
   * LOGIN / AUTHENTICATION
   * ================================
   */

  if (!session && !isAuthenticated) {
    return (
      <Routes>
        <Route
          path="/login"
          element={
            <AuthForm
              mode={mode}
              loading={loading}
              error={error}
              onSubmit={submitAuth}
              onToggleMode={toggleMode}
            />
          }
        />

        <Route
          path="*"
          element={<Navigate to="/login" replace />}
        />
      </Routes>
    )
  }

  /*
   * ================================
   * PROTECTED APPLICATION
   * ================================
   */

  return (
    <Routes>
      <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
        <Route path="/" element={<HomePage />} />
        <Route path="/comment-moderation" element={<CommentModerationPage />} />
        <Route path="/studio" element={<StudioPage />} />
        <Route path="/analytics" element={<AnalyticsPage />} />
        <Route path="/leads" element={<LeadsPage />} />
        <Route path="/product-catalogue" element={<ProductCataloguePage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/help" element={<UserManualPage />} />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >

        {/* Dashboard */}
        <Route
          path="/"
          element={<HomePage />}
        />

        {/* Instagram / Comment AI */}
        <Route
          path="/comment-moderation"
          element={<CommentModerationPage />}
        />

        {/* AI Studio */}
        <Route
          path="/studio"
          element={<StudioPage />}
        />

        {/* Analytics */}
        <Route
          path="/analytics"
          element={<AnalyticsPage />}
        />

        {/* Leads */}
        <Route
          path="/leads"
          element={<LeadsPage />}
        />

        {/* Product Catalogue */}
        <Route
          path="/product-catalogue"
          element={<ProductCataloguePage />}
        />

        {/* =================================
            EMAIL AUTOMATION
            ================================= */}
        <Route
          path="/email-automation"
          element={<EmailAutomationPage />}
        />

        {/* Settings */}
        <Route
          path="/settings"
          element={<SettingsPage />}
        />

      </Route>

      {/* Unknown protected route */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  )
}