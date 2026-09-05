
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

/*
|--------------------------------------------------------------------------
| Automation Pages
|--------------------------------------------------------------------------
*/

import EmailAutomationPage from './pages/EmailAutomationPage'
import SMSAutomationPage from './pages/SMSAutomationPage'

import AuthForm from './components/AuthForm'


/*
|--------------------------------------------------------------------------
| Protected Route
|--------------------------------------------------------------------------
*/

function ProtectedRoute({ children }) {
  const { isAuthenticated } = useAuth()

  return isAuthenticated ? (
    children
  ) : (
    <Navigate
      to="/login"
      replace
    />
  )
}


/*
|--------------------------------------------------------------------------
| Application Routes
|--------------------------------------------------------------------------
*/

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
  |--------------------------------------------------------------------------
  | LOGIN / AUTHENTICATION
  |--------------------------------------------------------------------------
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
          element={
            <Navigate
              to="/login"
              replace
            />
          }
        />

      </Routes>
    )
  }


  /*
  |--------------------------------------------------------------------------
  | PROTECTED APPLICATION
  |--------------------------------------------------------------------------
  */

  return (
    <Routes>

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >

        {/* =========================================================
            DASHBOARD
        ========================================================= */}

        <Route
          path="/"
          element={<HomePage />}
        />


        {/* =========================================================
            OVERVIEW
        ========================================================= */}

        <Route
          path="/studio"
          element={<StudioPage />}
        />

        <Route
          path="/analytics"
          element={<AnalyticsPage />}
        />


        {/* =========================================================
            MANAGE
        ========================================================= */}

        <Route
          path="/leads"
          element={<LeadsPage />}
        />

        <Route
          path="/product-catalogue"
          element={
            <ProductCataloguePage />
          }
        />

        <Route
          path="/comment-moderation"
          element={
            <CommentModerationPage />
          }
        />


        {/* =========================================================
            EMAIL MARKETING
        ========================================================= */}

        <Route
          path="/email-automation"
          element={
            <EmailAutomationPage />
          }
        />


        {/* =========================================================
            SMS CUSTOMER FOLLOW-UP
        ========================================================= */}

        <Route
          path="/sms-automation"
          element={
            <SMSAutomationPage />
          }
        />


        {/* =========================================================
            SYSTEM
        ========================================================= */}

        <Route
          path="/settings"
          element={<SettingsPage />}
        />

        <Route
          path="/help"
          element={<UserManualPage />}
        />

      </Route>


      {/* =========================================================
          UNKNOWN PROTECTED ROUTE
      ========================================================= */}

      <Route
        path="*"
        element={
          <Navigate
            to="/"
            replace
          />
        }
      />

    </Routes>
  )
}
