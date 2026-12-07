import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)

    const form = new FormData(event.currentTarget)

    try {
      await login({
        organization_slug: String(form.get('organization_slug')),
        email: String(form.get('email')),
        password: String(form.get('password')),
      })
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-brand">Relay<span>OS</span></div>
        <p className="auth-eyebrow">BUSINESS OPERATIONS PLATFORM</p>
        <h1>Welcome back</h1>
        <p className="auth-description">
          Sign in to your company's RelayOS workspace.
        </p>

        <label>Company workspace ID</label>
        <input
          name="organization_slug"
          placeholder="e.g. relay-os"
          autoComplete="organization"
          required
        />

        <label>Work email address</label>
        <input
          name="email"
          type="email"
          placeholder="you@company.com"
          autoComplete="username"
          required
        />

        <label>Password</label>
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
        />

        {error && <p className="auth-error">{error}</p>}

        <button className="auth-submit" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </button>

        <p className="auth-footer">
          New company to RelayOS? <Link to="/register">Register your company</Link>
        </p>
      </form>
    </main>
  )
}
