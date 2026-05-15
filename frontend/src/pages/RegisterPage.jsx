import { useState } from 'react'
import { apiRequest, getErrorMessage } from '../services/api'

const initialRegisterForm = {
  name: '',
  email: '',
  password: '',
  password_confirmation: '',
}

export default function RegisterPage({ onRegisterSuccess, onSwitchToLogin }) {
  const [registerForm, setRegisterForm] = useState(initialRegisterForm)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [loading, setLoading] = useState(false)

  const handleRegister = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    setSuccessMessage('')

    try {
      const response = await apiRequest('/register', 'POST', registerForm)
      setRegisterForm(initialRegisterForm)
      setSuccessMessage('Registration successful.')
      onRegisterSuccess(response.token, response.user)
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
        <form className="form-grid" onSubmit={handleRegister}>
          <h2>Create Account</h2>
          <input
            type="text"
            placeholder="Name"
            value={registerForm.name}
            onChange={(event) =>
              setRegisterForm({ ...registerForm, name: event.target.value })
            }
            required
          />
          <input
            type="email"
            placeholder="Email"
            value={registerForm.email}
            onChange={(event) =>
              setRegisterForm({ ...registerForm, email: event.target.value })
            }
            required
          />
          <input
            type="password"
            placeholder="Password"
            value={registerForm.password}
            onChange={(event) =>
              setRegisterForm({ ...registerForm, password: event.target.value })
            }
            required
          />
          <input
            type="password"
            placeholder="Confirm Password"
            value={registerForm.password_confirmation}
            onChange={(event) =>
              setRegisterForm({
                ...registerForm,
                password_confirmation: event.target.value,
              })
            }
            required
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
          <p style={{ textAlign: 'center', margin: '16px 0 0 0' }}>
            Already have an account?{' '}
            <button
              type="button"
              className="link-button"
              onClick={onSwitchToLogin}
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
              Sign in 
            </button>
          </p>
        </form>
      </section>
    </main>
  )
}
