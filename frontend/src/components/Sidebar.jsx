import { NavLink } from 'react-router-dom'

const navigation = [
  {
    label: 'Overview',
    items: [
      { name: 'Dashboard', path: '/', icon: 'grid' },
      { name: 'AI Studio', path: '/studio', icon: 'sparkles' },
      { name: 'Analytics', path: '/analytics', icon: 'chart' },
    ],
  },
  {
    label: 'Manage',
    items: [
      { name: 'Leads', path: '/leads', icon: 'users' },
      {
        name: 'Product Catalogue',
        path: '/product-catalogue',
        icon: 'box',
      },
      {
        name: 'Comment Moderation',
        path: '/comment-moderation',
        icon: 'message',
      },

      // ==============================
      // EMAIL AUTOMATION
      // ==============================
      {
        name: 'Email Automation',
        path: '/email-automation',
        icon: 'mail',
      },
    ],
  },
]

function Icon({ type }) {
  const icons = {
    grid: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    ),

    sparkles: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M12 3l1.4 4.6L18 9l-4.6 1.4L12 15l-1.4-4.6L6 9l4.6-1.4L12 3z" />
        <path d="M19 14l.7 2.3L22 17l-2.3.7L19 20l-.7-2.3L16 17l2.3-.7L19 14z" />
      </svg>
    ),

    chart: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M4 19V5" />
        <path d="M4 19h17" />
        <path d="M7 15l4-4 3 2 6-7" />
      </svg>
    ),

    users: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M16 21v-2a4 4 0 00-4-4H6a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 00-3-3.87" />
        <path d="M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),

    box: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M21 8l-9-5-9 5 9 5 9-5z" />
        <path d="M3 8v8l9 5 9-5V8" />
        <path d="M12 13v8" />
      </svg>
    ),

    message: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M21 11.5a8.4 8.4 0 01-9 8.5 9.8 9.8 0 01-4-.8L3 21l1.8-4.5A8.3 8.3 0 013 11.5 8.5 8.5 0 0112 3a8.5 8.5 0 019 8.5z" />
      </svg>
    ),

    // =================================
    // EMAIL ICON
    // =================================
    mail: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <rect
          x="3"
          y="5"
          width="18"
          height="14"
          rx="2"
        />

        <path d="m3 7 9 6 9-6" />
      </svg>
    ),

    settings: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <circle cx="12" cy="12" r="3" />

        <path d="M19.4 15a1.7 1.7 0 00.3 1.9l.1.1-1.7 1.7-.1-.1a1.7 1.7 0 00-1.9-.3 1.7 1.7 0 00-1 1.6v.1h-2.4v-.1a1.7 1.7 0 00-1-1.6 1.7 1.7 0 00-1.9.3l-.1.1L6 17l.1-.1a1.7 1.7 0 00.3-1.9 1.7 1.7 0 00-1.6-1H4v-2.4h.1a1.7 1.7 0 001.6-1 1.7 1.7 0 00-.3-1.9L5.3 8.6 7 6.9l.1.1a1.7 1.7 0 001.9.3 1.7 1.7 0 001-1.6v-.1h2.4v.1a1.7 1.7 0 001 1.6 1.7 1.7 0 001.9-.3l.1-.1 1.7 1.7-.1.1a1.7 1.7 0 00-.3 1.9 1.7 1.7 0 001.6 1h.1V14h-.1a1.7 1.7 0 00-1.6 1z" />
      </svg>
    ),
    help: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M5 4.5A2.5 2.5 0 017.5 2H20v17H7.5A2.5 2.5 0 015 21.5v-17z" />
        <path d="M5 4.5v17M9 6h7M9 10h7" />
      </svg>
    ),
  }

  return (
    <span className="nav-icon">
      {icons[type]}
    </span>
  )
}

export default function Sidebar({ user, onLogout }) {
  return (
    <aside className="brand-sidebar">

      {/* ================= LOGO ================= */}

      <div className="brand-logo">

        <div className="brand-logo-mark">
          ✦
        </div>

        <div>
          <div className="brand-name">
            Brand-E
          </div>

          <div className="brand-subtitle">
            AI Marketing Platform
          </div>
        </div>

      </div>

      {/* ================= NAVIGATION ================= */}

      <nav className="flex-1">

        {navigation.map((section) => (

          <div
            key={section.label}
            className="nav-section"
          >

            <p className="nav-section-title">
              {section.label}
            </p>

            <div className="space-y-1">

              {section.items.map((item) => (

                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `nav-link ${
                      isActive
                        ? 'nav-link-active'
                        : ''
                    }`
                  }
                  title={item.name}
                >

                  <Icon type={item.icon} />

                  <span>
                    {item.name}
                  </span>

                </NavLink>

              ))}

            </div>

          </div>

        ))}

        {/* ================= SETTINGS ================= */}

        <div className="nav-section">

          <p className="nav-section-title">
            System
          </p>

          <NavLink
            to="/settings"
            className={({ isActive }) =>
              `nav-link ${
                isActive
                  ? 'nav-link-active'
                  : ''
              }`
            }
            title="Settings"
          >

            <Icon type="settings" />

            <span>
              Settings
            </span>

          </NavLink>

          <NavLink
            to="/help"
            className={({ isActive }) =>
              `nav-link ${isActive ? 'nav-link-active' : ''}`
            }
            title="Help Center"
          >
            <Icon type="help" />
            <span>Help Center</span>
          </NavLink>
        </div>

      </nav>

      {/* ================= USER ================= */}

      <div className="sidebar-user">

        <div className="user-avatar">
          {(user?.email?.[0] || 'U').toUpperCase()}
        </div>

        <div className="user-info">

          <p className="user-name">
            {user?.email?.split('@')[0] || 'User'}
          </p>

          <p className="user-email">
            {user?.email || 'Account'}
          </p>

        </div>

        <button
          onClick={onLogout}
          className="logout-button"
          title="Logout"
        >

          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
          >
            <path d="M10 17l5-5-5-5" />
            <path d="M15 12H3" />
            <path d="M21 3v18" />
          </svg>

        </button>

      </div>

    </aside>
  )
}