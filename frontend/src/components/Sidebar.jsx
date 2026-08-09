import { Link } from 'react-router-dom'

export default function Sidebar({ user, onLogout }) {
  return (
    <aside className="menu bg-base-100 w-80 p-4 min-h-screen text-base-content">
      <div className="mb-6 px-2">
        <h2 className="text-xl font-semibold">Navigation</h2>
        <p className="text-sm opacity-70">{user?.email}</p>
      </div>
      <ul>
        <li><Link to="/" className="rounded-lg">Home</Link></li>
        <li><Link to="/comment-moderation" className="rounded-lg">Comment Moderation</Link></li>
        <li><Link to="/studio" className="rounded-lg">Studio</Link></li>
        <li><Link to="/analytics" className="rounded-lg">Analytics</Link></li>
        <li><Link to="/leads" className="rounded-lg">Leads</Link></li>
        <li><Link to="/product-catalogue" className="rounded-lg">Product Catalogue</Link></li>
        <li><Link to="/settings" className="rounded-lg">Settings</Link></li>
      </ul>
      <div className="mt-6 px-2">
        <button className="btn btn-outline btn-sm w-full" onClick={onLogout}>Logout</button>
      </div>
    </aside>
  )
}
