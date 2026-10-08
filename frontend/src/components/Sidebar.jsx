import { NavLink } from 'react-router-dom'

const navigation = [
  {
    label: 'Overview',
    items: [
      {
        name: 'Dashboard',
        path: '/',
        icon: 'grid',
      },
      {
        name: 'AI Studio',
        path: '/studio',
        icon: 'sparkles',
      },
      {
        name: 'Analytics',
        path: '/analytics',
        icon: 'chart',
      },
    ],
  },
  {
    label: 'Manage',
    items: [
      {
        name: 'Leads',
        path: '/leads',
        icon: 'users',
      },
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
      {
        name: 'Email Marketing',
        path: '/email-automation',
        icon: 'mail',
      },
      {
        name: 'Explore',
        path: '/explore',
        icon: 'sparkles',
      },
    ],
  },
]

function Icon({ type }) {
  const common = {
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.7,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
  }
  const icons = {
    grid: (
      <svg {...common}>
        <rect x="3.5" y="3.5" width="7" height="7" rx="2" />
        <rect x="13.5" y="3.5" width="7" height="7" rx="2" />
        <rect x="3.5" y="13.5" width="7" height="7" rx="2" />
        <rect x="13.5" y="13.5" width="7" height="7" rx="2" />
      </svg>
    ),

    sparkles: (
      <svg {...common}>
        <path d="M12 3.5l1.5 4.8 4.8 1.5-4.8 1.5L12 16.1l-1.5-4.8L5.7 9.8l4.8-1.5L12 3.5z" />
        <path d="M18.8 14.4l.7 2.2 2.2.7-2.2.7-.7 2.2-.7-2.2-2.2-.7 2.2-.7.7-2.2z" />
      </svg>
    ),

    chart: (
      <svg {...common}>
        <path d="M4 19V5" />
        <path d="M4 19h16" />
        <path d="M7.5 14.5l3.2-3.2 2.6 1.8 5-6" />
        <circle cx="18.3" cy="7.1" r="1.1" fill="currentColor" stroke="none" />
      </svg>
    ),

    users: (
      <svg {...common}>
        <path d="M15.5 20v-1.6a3.4 3.4 0 00-3.4-3.4H6.4A3.4 3.4 0 003 18.4V20" />
        <circle cx="9.2" cy="7.4" r="3.4" />
        <path d="M21 20v-1.6a3.4 3.4 0 00-2.6-3.3" />
        <path d="M15.8 4.2a3.4 3.4 0 010 6.5" />
      </svg>
    ),

    box: (
      <svg {...common}>
        <path d="M20.5 8.2l-8-4.4-8 4.4 8 4.4 8-4.4z" />
        <path d="M3.5 8.2v7.6l8 4.4 8-4.4V8.2" />
        <path d="M11.5 12.6v7.6" />
      </svg>
    ),

    message: (
      <svg {...common}>
        <path d="M20.5 11.6a7.7 7.7 0 01-8.3 7.7 8.8 8.8 0 01-3.4-.7L4 20.5l1.7-4.1a7.6 7.6 0 01-1.2-4.8 7.8 7.8 0 018.1-7.6 7.8 7.8 0 017.9 7.6z" />
      </svg>
    ),

    mail: (
      <svg {...common}>
        <rect x="3.5" y="5.5" width="17" height="13" rx="2.5" />
        <path d="M4.5 8l7.5 5 7.5-5" />
      </svg>
    ),

    settings: (
      <svg {...common}>
        <circle cx="12" cy="12" r="3" />
        <path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.4 1.4M16.6 16.6L18 18M18 6l-1.4 1.4M7.4 16.6L6 18" />
      </svg>
    ),

    help: (
      <svg {...common}>
        <path d="M5.5 5A2.5 2.5 0 018 2.5h10.5v15H8A2.5 2.5 0 005.5 20V5z" />
        <path d="M5.5 5v15M9.5 7h6M9.5 11h6" />
      </svg>
    ),
  }

  return (
    <span className="nav-icon" aria-hidden>
      {icons[type]}
    </span>
  )
}

export default function Sidebar({
  user,
  onLogout,
  isExpanded = false,
}) {
  return (
    <div className="brand-sidebar flex h-screen flex-col justify-between overflow-hidden">

      {/* ================= TOP SECTION ================= */}
      <div className="flex flex-1 flex-col overflow-hidden min-h-0">

        {/* ================= LOGO ================= */}
          <div className="brand-logo flex items-center gap-3 overflow-hidden px-1 shrink-0">

          <div className="brand-logo-mark shrink-0" aria-hidden>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3.5l1.6 5.2 5.2 1.6-5.2 1.6L12 17.1l-1.6-5.2L5.2 10.3l5.2-1.6L12 3.5z" />
              <path d="M18.5 15.2l.7 2.3 2.3.7-2.3.7-.7 2.3-.7-2.3-2.3-.7 2.3-.7.7-2.3z" opacity="0.9" />
            </svg>
          </div>

          <div
            className={`min-w-0 flex-1 transition-all duration-300 ease-in-out ${
              isExpanded
                ? 'opacity-100 w-auto translate-x-0'
                : 'opacity-0 w-0 -translate-x-4 pointer-events-none hidden'
            }`}
          >
            <div className="brand-name whitespace-nowrap">
              Brand-E
            </div>

            <div className="brand-subtitle whitespace-nowrap">
              AI Marketing Platform
            </div>
          </div>
        </div>

        {/* ================= NAVIGATION ================= */}
        <nav className="flex-1 overflow-y-auto overflow-x-hidden pr-0.5">

          {navigation.map((section) => (
            <div
              key={section.label}
              className="nav-section mb-4"
            >

              {/* Section title */}
              <p
                className={`nav-section-title whitespace-nowrap transition-all duration-200 ${
                  isExpanded
                    ? 'opacity-100 h-auto mb-1.5'
                    : 'opacity-0 h-0 mb-0 overflow-hidden'
                }`}
              >
                {section.label}
              </p>

              <div className="space-y-1.5">

                {section.items.map((item) => (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    end={item.path === '/'}
                    className={({ isActive }) =>
                      `nav-link ${isActive ? 'nav-link-active' : ''} ${
                        !isExpanded ? 'justify-center px-0' : ''
                      }`
                    }
                    title={item.name}
                  >
                    <Icon type={item.icon} />

                    <span
                      className={`whitespace-nowrap transition-all duration-300 ease-in-out ${
                        isExpanded
                          ? 'opacity-100 w-auto translate-x-0'
                          : 'opacity-0 w-0 -translate-x-2 pointer-events-none hidden'
                      }`}
                    >
                      {item.name}
                    </span>
                  </NavLink>
                ))}

              </div>
            </div>
          ))}

          {/* ================= SYSTEM SECTION ================= */}
          <div className="nav-section mb-3">

            <p
              className={`nav-section-title whitespace-nowrap transition-all duration-200 ${
                isExpanded
                  ? 'opacity-100 h-auto mb-1.5'
                  : 'opacity-0 h-0 mb-0 overflow-hidden'
              }`}
            >
              System
            </p>

            <div className="space-y-1.5">

              {/* ================= SETTINGS ================= */}
              <NavLink
                to="/settings"
                className={({ isActive }) =>
                  `nav-link ${
                    isActive
                      ? 'nav-link-active'
                      : ''
                  } ${
                    !isExpanded
                      ? 'justify-center px-0'
                      : ''
                  }`
                }
                title="Settings"
              >
                <Icon type="settings" />

                <span
                  className={`whitespace-nowrap transition-all duration-300 ease-in-out ${
                    isExpanded
                      ? 'opacity-100 w-auto translate-x-0'
                      : 'opacity-0 w-0 -translate-x-2 pointer-events-none hidden'
                  }`}
                >
                  Settings
                </span>
              </NavLink>

              {/* ================= HELP CENTER ================= */}
              <NavLink
                to="/help"
                className={({ isActive }) =>
                  `nav-link ${
                    isActive
                      ? 'nav-link-active'
                      : ''
                  } ${
                    !isExpanded
                      ? 'justify-center px-0'
                      : ''
                  }`
                }
                title="Help Center"
              >
                <Icon type="help" />

                <span
                  className={`whitespace-nowrap transition-all duration-300 ease-in-out ${
                    isExpanded
                      ? 'opacity-100 w-auto translate-x-0'
                      : 'opacity-0 w-0 -translate-x-2 pointer-events-none hidden'
                  }`}
                >
                  Help Center
                </span>
              </NavLink>

            </div>
          </div>
        </nav>
      </div>

      {/* ================= USER FOOTER ================= */}
      <div
        className={`sidebar-user shrink-0 overflow-hidden ${
          !isExpanded
            ? 'justify-center px-0'
            : ''
        }`}
      >

        {/* Avatar */}
        <div className="user-avatar shrink-0">
          {(user?.email?.[0] || 'U').toUpperCase()}
        </div>

        {/* User Information */}
        <div
          className={`min-w-0 flex-1 transition-all duration-300 ease-in-out ${
            isExpanded
              ? 'opacity-100 w-auto translate-x-0'
              : 'opacity-0 w-0 -translate-x-2 pointer-events-none hidden'
          }`}
        >
          <p className="user-name whitespace-nowrap truncate">
            {user?.email?.split('@')[0] || 'User'}
          </p>

          <p className="user-email whitespace-nowrap truncate">
            {user?.email || 'Account'}
          </p>
        </div>

        {/* Logout */}
        {isExpanded && (
          <button
            onClick={onLogout}
            className="logout-button shrink-0"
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
        )}

      </div>

    </div>
  )
}