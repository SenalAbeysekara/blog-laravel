import { useState } from 'react'
import { useAuthSession } from './hooks/useAuthSession'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import PostsPage from './pages/PostsPage'
import './App.css'

function App() {
  const [page, setPage] = useState('login')
  const {
    token,
    currentUser,
    loading,
    isAuthenticated,
    handleAuthSuccess,
    handleLogout: logout,
  } = useAuthSession()

  const handleLogout = async () => {
    await logout()
    setPage('login')
  }

  if (loading) {
    return <div className="app-shell"><p>Loading...</p></div>
  }

  if (isAuthenticated) {
    return (
      <PostsPage
        token={token}
        currentUser={currentUser}
        onLogout={handleLogout}
      />
    )
  }

  if (page === 'login') {
    return (
      <LoginPage
        onLoginSuccess={handleAuthSuccess}
        onSwitchToRegister={() => setPage('register')}
      />
    )
  }

  return (
    <RegisterPage
      onRegisterSuccess={handleAuthSuccess}
      onSwitchToLogin={() => setPage('login')}
    />
  )
}

export default App
