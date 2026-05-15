import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest, getErrorMessage } from '../services/api'

const initialLoginForm = { email: '', password: '' }
const linkButtonStyles = {
  background: 'none',
  border: 'none',
  color: '#204038',
  cursor: 'pointer',
  textDecoration: 'underline',
  padding: 0,
  font: 'inherit',
}

export default function LoginPage({ setUser, onSwitchToRegister }) {
  const [loginForm, setLoginForm] = useState(initialLoginForm)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleLogin = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      const response = await apiRequest('/login', 'POST', loginForm)
      setLoginForm(initialLoginForm)
      setSuccessMessage('Login successful.')
      localStorage.setItem('user-info', JSON.stringify(response.user))
      localStorage.setItem('auth_token', response.token)
      setUser(response.user)
      navigate('/', { replace: true })
    } catch (err) {
      setError(getErrorMessage(err))
    } finally {
      setLoading(false)
    }
  }

  const updateField = (field, value) => {
    setLoginForm({ ...loginForm, [field]: value })
  }

  return (
    <main className="app-shell auth-shell">
      <header className="hero-block">
        <h1>Blog Website</h1>
      </header>

      {error && <p className="notice error">{error}</p>}
      {successMessage && <p className="notice success">{successMessage}</p>}

      <section className="card auth-card">
        <form className="form-grid" onSubmit={handleLogin}>
          <h2>Sign In</h2>
          <input
            type="email"
            placeholder="Email"
            value={loginForm.email}
            onChange={(e) => updateField('email', e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={loginForm.password}
            onChange={(e) => updateField('password', e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
          <p style={{ textAlign: 'center', margin: '16px 0 0 0' }}>
            Don't have an account?{' '}
            <button type="button" onClick={() => navigate('/register')} style={linkButtonStyles}>
              Register
            </button>
          </p>
        </form>
      </section>
    </main>
  )
}
