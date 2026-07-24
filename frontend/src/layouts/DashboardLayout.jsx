import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../hooks/useAuth'

export default function DashboardLayout() {
  const { session, logout } = useAuth()

  return (
    <div className="min-h-screen bg-base-200">
      <div className="drawer lg:drawer-open">
        <input id="sidebar-drawer" type="checkbox" className="drawer-toggle" />
        <div className="drawer-content flex flex-col">
          <div className="navbar bg-base-100 shadow-sm px-4">
            <label htmlFor="sidebar-drawer" className="btn btn-ghost drawer-button lg:hidden">☰</label>
            <div className="flex-1">
              <span className="text-lg font-semibold">Brand-E Dashboard</span>
            </div>
          </div>
          <main className="p-6">
            <Outlet />
          </main>
        </div>
        <div className="drawer-side">
          <label htmlFor="sidebar-drawer" className="drawer-overlay"></label>
          <Sidebar user={session?.user} onLogout={logout} />
        </div>
      </div>
    </div>
  )
}
