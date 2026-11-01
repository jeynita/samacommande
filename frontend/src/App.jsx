import { useState } from 'react'
import AuthLayout from './components/AuthLayout'
import Login from './pages/Login'
import Register from './pages/Register'
import Home from './pages/Home'

export default function App() {
  const [user, setUser] = useState(null)
  const [mode, setMode] = useState('login')

  if (user) return <Home user={user} />

  return (
    <AuthLayout mode={mode} onChange={setMode}>
      {mode === 'login' ? <Login onSuccess={setUser} /> : <Register onSuccess={setUser} />}
    </AuthLayout>
  )
}