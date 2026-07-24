import { useState } from 'react'

export default function AuthForm({ mode, loading, error, onSubmit, onToggleMode }) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit(email, password)
  }

  return (
    <div className="min-h-screen bg-base-200 flex items-center justify-center px-4">
      <div className="card w-full max-w-md shadow-xl bg-base-100">
        <div className="card-body">
          <h2 className="card-title justify-center text-2xl">
            {mode === 'login' ? 'Welcome back' : 'Create account'}
          </h2>
          <p className="text-center text-base-content/70">
            {mode === 'login' ? 'Sign in to continue' : 'Sign up with your email and password'}
          </p>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <input
              type="email"
              placeholder="Email"
              className="input input-bordered w-full"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <input
              type="password"
              placeholder="Password"
              className="input input-bordered w-full"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
            {error ? <p className="text-sm text-error">{error}</p> : null}
            <button className="btn btn-primary w-full" disabled={loading}>
              {loading ? 'Please wait...' : mode === 'login' ? 'Login' : 'Sign up'}
            </button>
          </form>
          <div className="divider">or</div>
          <button className="btn btn-ghost" onClick={onToggleMode}>
            {mode === 'login' ? 'Create a new account' : 'Already have an account?'}
          </button>
        </div>
      </div>
    </div>
  )
}
