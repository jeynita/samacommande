import { useState } from 'react'
import AuthLayout from './components/AuthLayout'
import Login from './pages/Login'
import Register from './pages/Register'

export default function App() {
  const [user, setUser] = useState(null)
  const [mode, setMode] = useState('login')

  if (user) {
    return (
      <main className="grid min-h-dvh place-items-center p-6 text-center">
        <h1 className="text-3xl font-extrabold">
          Bienvenue {user.firstName} 👋 <span className="block text-brand">Chambre {user.room}</span>
        </h1>
      </main>
    )
  }

  return (
    <AuthLayout mode={mode} onChange={setMode}>
      {mode === 'login' ? <Login onSuccess={setUser} /> : <Register onSuccess={setUser} />}
    </AuthLayout>
  )
}