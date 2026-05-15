import { useState } from 'react'
import { apiRequest, getErrorMessage } from '../services/api'

const initialLoginForm = {
  email: '',
  password: '',
}

export default function LoginPage({ onLoginSuccess, onSwitchToRegister }) {
  const [loginForm, setLoginForm] = useState(initialLoginForm)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleLogin = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      const response = await apiRequest('/login', 'POST', loginForm)
      setLoginForm(initialLoginForm)
      setSuccessMessage('Login successful.')
      onLoginSuccess(response.token, response.user)
    } catch (requestError) {
      setError(getErrorMessage(requestError))
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="app-shell auth-shell">
      <header className="hero-block">
        <h1>Blog Website</h1>
      </header>

      {error ? <p className="notice error">{error}</p> : null}
      {successMessage ? <p className="notice success">{successMessage}</p> : null}

      <section className="card auth-card">
        <form className="form-grid" onSubmit={handleLogin}>
          <h2>Sign In</h2>
          <input
            type="email"
            placeholder="Email"
            value={loginForm.email}
            onChange={(event) => setLoginForm({ ...loginForm, email: event.target.value })}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={loginForm.password}
            onChange={(event) => setLoginForm({ ...loginForm, password: event.target.value })}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
          <p style={{ textAlign: 'center', margin: '16px 0 0 0' }}>
            Don't have an account?{' '}
            <button
              type="button"
              className="link-button"
              onClick={onSwitchToRegister}
              style={{
                background: 'none',
                border: 'none',
                color: '#204038',
                cursor: 'pointer',
                textDecoration: 'underline',
                padding: 0,
                font: 'inherit',
              }}
            >
              Register
            </button>
          </p>
        </form>
      </section>
    </main>
  )
}
