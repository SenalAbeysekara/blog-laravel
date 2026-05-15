import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest, getErrorMessage } from '../services/api'

const initialRegisterForm = { name: '', email: '', password: '', password_confirmation: '' }
const linkButtonStyles = {
  background: 'none',
  border: 'none',
  color: '#204038',
  cursor: 'pointer',
  textDecoration: 'underline',
  padding: 0,
  font: 'inherit',
}

export default function RegisterPage({ setUser, onSwitchToLogin }) {
  const [registerForm, setRegisterForm] = useState(initialRegisterForm)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleRegister = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      const response = await apiRequest('/register', 'POST', registerForm)
      setRegisterForm(initialRegisterForm)
      setSuccessMessage('Registration successful.')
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
    setRegisterForm({ ...registerForm, [field]: value })
  }

  return (
    <main className="app-shell auth-shell">
      <header className="hero-block">
        <h1>Blog Website</h1>
      </header>

      {error && <p className="notice error">{error}</p>}
      {successMessage && <p className="notice success">{successMessage}</p>}

      <section className="card auth-card">
        <form className="form-grid" onSubmit={handleRegister}>
          <h2>Create Account</h2>
          <input
            type="text"
            placeholder="Name"
            value={registerForm.name}
            onChange={(e) => updateField('name', e.target.value)}
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={registerForm.email}
            onChange={(e) => updateField('email', e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={registerForm.password}
            onChange={(e) => updateField('password', e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={registerForm.password_confirmation}
            onChange={(e) => updateField('password_confirmation', e.target.value)}
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
          <p style={{ textAlign: 'center', margin: '16px 0 0 0' }}>
            Already have an account?{' '}
            <button type="button" onClick={() => navigate('/login')} style={linkButtonStyles}>
              Sign in
            </button>
          </p>
        </form>
      </section>
    </main>
  )
}
