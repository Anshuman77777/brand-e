import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../hooks/useAuth'

export default function DashboardLayout() {
  const { session, logout } = useAuth()

  return (
    <div className="min-h-screen bg-[#f7f8fc] text-slate-900">
      <div className="drawer lg:drawer-open">
        <input
          id="sidebar-drawer"
          type="checkbox"
          className="drawer-toggle"
        />

        {/* ================= MAIN CONTENT ================= */}
        <div className="drawer-content min-h-screen">

          <main className="min-h-screen px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            <div className="mx-auto max-w-[1600px]">
              <Outlet />
            </div>
          </main>

        </div>

        {/* ================= SIDEBAR ================= */}
        <div className="drawer-side z-50">

          <label
            htmlFor="sidebar-drawer"
            aria-label="close sidebar"
            className="drawer-overlay"
          />

          <Sidebar
            user={session?.user}
            onLogout={logout}
          />

        </div>
      </div>
    </div>
  )
}