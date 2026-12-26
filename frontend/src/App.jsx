import { useEffect, useState } from 'react'
import { getToken, me, logout } from './api'
import AuthLayout from './components/AuthLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'

export default function App() {
  const [user, setUser] = useState(null)
  const [mode, setMode] = useState('login')
  const [checking, setChecking] = useState(() => Boolean(getToken()))

  useEffect(() => {
    if (!getToken()) return
    me()
      .then(setUser)
      .catch((err) => { if (err.status === 401) logout() })
      .finally(() => setChecking(false))
  }, [])

  function leave() {
    logout()
    setUser(null)
  }

  if (checking) {
    return <div className="grid min-h-dvh place-items-center"><div className="size-10 animate-spin rounded-full border-4 border-brand/20 border-t-brand" /></div>
  }

  if (user) return <Home user={user} onLogout={leave} />

  return (
    <AuthLayout mode={mode} onChange={setMode}>
      {mode === 'login' ? <Login onSuccess={setUser} /> : <Register onSuccess={setUser} />}
    </AuthLayout>
  )
}