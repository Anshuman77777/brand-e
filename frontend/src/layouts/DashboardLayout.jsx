import { useEffect, useLayoutEffect, useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { useAuth } from '../hooks/useAuth'

const PAGE_META = {
  '/': { section: 'Overview', title: 'Dashboard', subtitle: 'AI Marketing Platform', context: 'Workspace' },
  '/studio': { section: 'Overview', title: 'AI Content Studio', subtitle: 'Ideas, captions & campaigns', context: 'Create' },
  '/analytics': { section: 'Overview', title: 'Analytics', subtitle: 'Instagram performance intelligence', context: 'Measure' },
  '/leads': { section: 'Manage', title: 'Leads', subtitle: 'Conversations & pipeline', context: 'People' },
  '/product-catalogue': { section: 'Manage', title: 'Product Catalogue', subtitle: 'Products & categories', context: 'Inventory' },
  '/comment-moderation': { section: 'Manage', title: 'Comment Moderation', subtitle: 'Rules & automated safety', context: 'Safety' },
  '/email-automation': { section: 'Manage', title: 'Email Marketing', subtitle: 'Campaigns & audiences', context: 'Outreach' },
  '/explore': { section: 'Manage', title: 'Explore', subtitle: 'Trending content discovery', context: 'Discovery' },
  '/settings': { section: 'System', title: 'Settings', subtitle: 'Assistant & notifications', context: 'Preferences' },
  '/help': { section: 'System', title: 'Help Center', subtitle: 'User manual & guides', context: 'Support' },
}

function getPageMeta(pathname) {
  return PAGE_META[pathname] || {
    section: 'Brand-E',
    title: 'Workspace',
    subtitle: 'AI Marketing Platform',
    context: 'Explore',
  }
}

export default function DashboardLayout() {
  const { session, logout } = useAuth()
  const { pathname } = useLocation()
  const [isSidebarHovered, setIsSidebarHovered] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const meta = getPageMeta(pathname)

  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  useLayoutEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return

    const targets = document.querySelectorAll(
      '.hero-glass, .section-open, .chart-glass, .studio-canvas, .metric-rail, .welcome-hero, .ai-signature'
    )
    if (!targets.length) return undefined

    const observeLater = []

    targets.forEach((el) => {
      // Only skip sections that are already visible. A section that carries
      // .motion-reveal without .is-revealed is still hidden (opacity: 0) and
      // MUST be re-observed by this run — its previous observer was already
      // torn down by the cleanup above (React Strict Mode runs
      // setup -> cleanup -> setup on mount), so skipping it would leave the
      // section permanently invisible on the first visit.
      if (el.classList.contains('is-revealed')) return

      const rect = el.getBoundingClientRect()
      const inView = rect.top < window.innerHeight * 0.92 && rect.bottom > 48

      if (inView) {
        el.classList.add('motion-reveal', 'is-revealed')
        return
      }

      el.classList.add('motion-reveal')
      observeLater.push(el)
    })

    if (!observeLater.length) return undefined

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return
          entry.target.classList.add('is-revealed')
          observer.unobserve(entry.target)
        })
      },
      { threshold: 0.12, rootMargin: '0px 0px -36px 0px' }
    )
    observeLater.forEach((el) => observer.observe(el))

    return () => observer.disconnect()
  }, [pathname])

  return (
    <div className="min-h-screen text-[var(--text-primary)]">
      {/* Layer 1 — atmospheric orbs */}
      <div className="liquid-orbs" aria-hidden>
        <div className="liquid-orb liquid-orb--violet" />
        <div className="liquid-orb liquid-orb--blue" />
        <div className="liquid-orb liquid-orb--pink" />
        <div className="liquid-orb liquid-orb--peach" />
      </div>

      {/* Layer 2 — floating glass navigation slab */}
      <aside
        onMouseEnter={() => setIsSidebarHovered(true)}
        onMouseLeave={() => setIsSidebarHovered(false)}
        className={`hidden lg:block fixed inset-y-0 left-0 z-50 h-screen transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${isSidebarHovered ? 'w-[268px]' : 'w-[80px]'}`}
      >
        <div className="h-full py-3 pl-3 pr-1">
          <div className="h-full overflow-hidden rounded-[24px] border border-white/10 shadow-[0_2px_4px_rgba(0,0,0,0.25),0_24px_60px_-16px_rgba(0,0,0,0.35),0_48px_100px_-40px_rgba(124,58,237,0.22)]">
            <Sidebar user={session?.user} onLogout={logout} isExpanded={isSidebarHovered} />
          </div>
        </div>
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 animate-fade-in">
          <button className="absolute inset-0 bg-slate-900/20 backdrop-blur-sm" onClick={() => setMobileOpen(false)} aria-label="Close menu" />
          <div className="absolute left-0 top-0 bottom-0 w-[284px] p-3 animate-slide-in">
            <div className="sheet-glass h-full overflow-hidden rounded-[24px]">
              <Sidebar user={session?.user} onLogout={logout} isExpanded />
            </div>
          </div>
        </div>
      )}

      {/* Main column — header in normal document flow above page content */}
      <div className="min-h-screen lg:ml-[80px]">
        <div className="px-3 lg:px-5 pt-3 lg:pt-4">
          <header className="dashboard-header max-w-[1600px] mx-auto">
            <div className="header-left">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="mobile-menu-button"
                aria-label="Open menu"
                aria-expanded={mobileOpen}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M4 7h16M4 12h16M4 17h16" /></svg>
              </button>
              <div key={pathname} className="header-context">
                <p className="header-breadcrumb">
                  <span>Brand-E</span>
                  <span className="crumb-sep" aria-hidden>/</span>
                  <span>{meta.section}</span>
                  <span className="crumb-sep" aria-hidden>/</span>
                  <span className="crumb-current">{meta.context}</span>
                </p>
                <p className="page-title">{meta.title}</p>
                <p className="page-subtitle hidden sm:block">{meta.subtitle}</p>
              </div>
              <span className="header-divider hidden lg:block" aria-hidden />
              <span className="pill-glass hidden lg:inline-flex">
                <span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.75)]" />
                Live workspace
              </span>
            </div>
            <div className="header-right">
              <button className="header-icon-button" aria-label="Notifications" type="button">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M18 8a6 6 0 00-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" /><path d="M10 21h4" /></svg>
                <span className="notification-dot" />
              </button>
              <div className="header-user" title={session?.user?.email || 'Account'}>
                <span className="header-avatar">{(session?.user?.email?.[0] || 'U').toUpperCase()}</span>
                <div className="hidden sm:block">
                  <p className="header-user-name">{session?.user?.email?.split('@')[0] || 'User'}</p>
                  <p className="header-user-role">Admin</p>
                </div>
              </div>
            </div>
          </header>
        </div>

        <main className="px-3 lg:px-5 pt-4 pb-6 lg:pt-5 lg:pb-7">
          <div key={pathname} className="mx-auto max-w-[1560px] page-transition">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
