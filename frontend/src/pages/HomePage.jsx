import { useAuth } from '../hooks/useAuth'

export default function HomePage() {
  const { session } = useAuth()

  return (
    <div className="space-y-4">
      <div className="card bg-base-100 shadow-md">
        <div className="card-body">
          <h2 className="card-title">Home</h2>
          <p>Welcome back, {session?.user?.email || 'friend'}.</p>
          <p className="text-sm opacity-70">This is your protected dashboard area.</p>
        </div>
      </div>
    </div>
  )
}
