import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

export default function RegisterPage() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError('')
    setLoading(true)

    const form = new FormData(event.currentTarget)
    const data = Object.fromEntries(
      [...form.entries()].map(([key, value]) => [key, String(value)]),
    )

    try {
      await register(data)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <div className="auth-brand">Relay<span>OS</span></div>
        <p className="auth-eyebrow">GET STARTED WITH RELAYOS</p>
        <h1>Register your company</h1>
        <p className="auth-description">
          Create your company's private workspace and administrator account.
        </p>

        <label>Company name</label>
        <input
          name="organization_name"
          minLength={2}
          placeholder="Your company name"
          autoComplete="organization"
          required
        />

        <label>Company workspace ID</label>
        <input
          name="organization_slug"
          minLength={3}
          pattern="[a-z0-9-]+"
          title="Use lowercase letters, numbers and hyphens only."
          placeholder="e.g. relay-os"
          required
        />
        <small className="auth-description">
          Choose a unique ID for your company's RelayOS workspace.
        </small>

        <label>Administrator first name</label>
        <input name="first_name" autoComplete="given-name" required />

        <label>Administrator last name</label>
        <input name="last_name" autoComplete="family-name" required />

        <label>Work email address</label>
        <input
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@company.com"
          required
        />

        <label>Administrator password (minimum 12 characters)</label>
        <input
          name="password"
          type="password"
          minLength={12}
          autoComplete="new-password"
          required
        />

        {error && <p className="auth-error">{error}</p>}

        <button className="auth-submit" disabled={loading}>
          {loading ? 'Creating company workspace...' : 'Create company workspace'}
        </button>

        <p className="auth-description">
          The first account becomes the company administrator. You can then add
          employees and managers to your workspace.
        </p>

        <p className="auth-footer">
          Already have a company workspace? <Link to="/login">Sign in</Link>
        </p>
      </form>
    </main>
  )
}
