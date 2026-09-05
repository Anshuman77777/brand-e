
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
        name: 'SMS Automation',
        path: '/sms-automation',
        icon: 'sms',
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

    // Email Marketing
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
        <path d="M3 7l9 6 9-6" />
      </svg>
    ),

    // SMS Automation
    sms: (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
        <path d="M20 11.5a7.5 7.5 0 01-7.5 7.5H8l-4 2 1.5-4A7.5 7.5 0 1112.5 4H13a7.5 7.5 0 017 7.5z" />
        <path d="M8 10h8" />
        <path d="M8 14h5" />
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
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
      >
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
          <div className="brand-logo-mark shrink-0">
            ✦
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
                      } ${
                        !isExpanded
                          ? 'justify-center px-0'
                          : ''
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

            <div className="space-y-1">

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
