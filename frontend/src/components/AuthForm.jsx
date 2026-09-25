import { useState } from 'react'

export default function AuthForm({
  mode,
  loading,
  error,
  onSubmit,
  onToggleMode,
}) {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')

  const handleSubmit = (event) => {
    event.preventDefault()
    onSubmit(email, password)
  }

  const isLogin = mode === 'login'

  return (
    <div className="flex min-h-screen items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">

        {/* Brand / Logo */}
        <div className="mb-8 text-center">
          <div className="brand-logo-mark !h-14 !w-14 !rounded-2xl mx-auto">
            <svg
              className="h-7 w-7"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path d="M12 3v18" />
              <path d="M5 8h14" />
              <path d="M7 8v5a5 5 0 0 0 10 0V8" />
              <path d="M8 21h8" />
            </svg>
          </div>

          <h1 className="mt-4 text-2xl font-bold tracking-tight text-slate-900">
            Brand E
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            AI-powered brand management
          </p>
        </div>

        {/* Auth Card */}
        <div className="glass-panel rounded-[28px] p-6 sm:p-8">

          {/* Heading */}
          <div className="text-center">
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              {isLogin ? 'Welcome back' : 'Create your account'}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {isLogin
                ? 'Sign in to continue to your dashboard.'
                : 'Get started with your brand management workspace.'}
            </p>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="mt-7 space-y-5"
          >
            {/* Email */}
            <div>
              <label
                htmlFor="auth-email"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Email address
              </label>

              <input
                id="auth-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
                className="input-glass"
              />
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="auth-password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <input
                id="auth-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete={isLogin ? 'current-password' : 'new-password'}
                className="input-glass"
              />
            </div>

            {/* Error */}
            {error ? (
              <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3">
                <p className="text-sm leading-5 text-red-600">
                  {error}
                </p>
              </div>
            ) : null}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="btn-glass-primary w-full justify-center rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-4 focus:ring-violet-200/70 disabled:opacity-45"
            >
              {loading ? (
                <span className="flex items-center gap-2">
                  <svg
                    className="h-4 w-4 animate-spin"
                    viewBox="0 0 24 24"
                    fill="none"
                  >
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="2"
                      className="opacity-30"
                    />
                    <path
                      d="M21 12a9 9 0 0 0-9-9"
                      stroke="currentColor"
                      strokeWidth="2"
                    />
                  </svg>

                  Please wait...
                </span>
              ) : (
                isLogin ? 'Sign in' : 'Create account'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="my-6 flex items-center gap-3">
            <div className="h-px flex-1 bg-white/55" />
            <span className="text-xs font-medium text-slate-400">
              OR
            </span>
            <div className="h-px flex-1 bg-white/55" />
          </div>

          {/* Toggle */}
          <div className="text-center">
            <p className="text-sm text-slate-500">
              {isLogin
                ? "Don't have an account?"
                : 'Already have an account?'}
            </p>

            <button
              type="button"
              onClick={onToggleMode}
              className="mt-1 text-sm font-semibold text-violet-600 transition hover:text-violet-700 hover:underline"
            >
              {isLogin
                ? 'Create a new account'
                : 'Sign in instead'}
            </button>
          </div>
        </div>

        {/* Footer */}
        <p className="mt-6 text-center text-xs text-slate-400">
          Manage your brand. Understand your audience. Grow smarter.
        </p>
      </div>
    </div>
  )
}