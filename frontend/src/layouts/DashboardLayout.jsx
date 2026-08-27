import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../hooks/useAuth'

export default function DashboardLayout() {
  const { session, logout } = useAuth()
  const [isSidebarHovered, setIsSidebarHovered] = useState(false)

  return (
    <div className="min-h-screen bg-[#f6f7fb] text-slate-900">

      {/* ================= FIXED HOVER-EXPANDING SIDEBAR ================= */}
      <aside
        onMouseEnter={() => setIsSidebarHovered(true)}
        onMouseLeave={() => setIsSidebarHovered(false)}
        className={`fixed inset-y-0 left-0 z-50 h-screen border-r border-slate-200/80 bg-white transition-[width] duration-300 ease-in-out ${
          isSidebarHovered ? 'w-[260px] shadow-2xl' : 'w-[68px]'
        }`}
      >
        <Sidebar
          user={session?.user}
          onLogout={logout}
          isExpanded={isSidebarHovered}
        />
      </aside>

      {/* ================= MAIN CONTENT AREA (OFFSET BY SIDEBAR, CENTERED) ================= */}
      <div
        className={`min-h-screen transition-[margin-left] duration-300 ease-in-out ${
          isSidebarHovered ? 'ml-[260px]' : 'ml-[68px]'
        }`}
      >
        <main className="px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-[1600px]">
            <Outlet />
          </div>
        </main>
      </div>

    </div>
  )
}