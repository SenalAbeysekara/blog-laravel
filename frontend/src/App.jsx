import React, { useEffect, useState } from 'react'
import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import PostsPage from './pages/PostsPage'

function App() {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('user-info')
    return raw ? JSON.parse(raw) : null
  })

  useEffect(() => {
    if (user) localStorage.setItem('user-info', JSON.stringify(user))
    else localStorage.removeItem('user-info')
  }, [user])

  const handleLogout = () => {
    localStorage.removeItem('user-info')
    localStorage.removeItem('auth_token')
    setUser(null)
  }

  const token = localStorage.getItem('auth_token')

  return (
    <div className="App">
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={user ? <PostsPage token={token} currentUser={user} onLogout={handleLogout} /> : <Navigate to="/login" replace />}
          />
          <Route path="/login" element={<LoginPage setUser={setUser} />} />
          <Route path="/register" element={<RegisterPage setUser={setUser} />} />
          <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  )
}

export default App
