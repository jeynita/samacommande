import { useEffect, useState } from 'react'
import { loadKey, pushSupported, subscribe } from '../push'

export default function NotifButton() {
  const [key, setKey] = useState('')
  const [permission, setPermission] = useState(() => pushSupported() ? Notification.permission : 'unsupported')
  const [error, setError] = useState('')

  useEffect(() => {
    if (!pushSupported()) return
    loadKey()
      .then((value) => {
        setKey(value)
        if (value && Notification.permission === 'granted') return subscribe(value)
      })
      .catch(() => {})
  }, [])

  async function enable() {
    try {
      setError('')
      const result = await Notification.requestPermission()
      if (result === 'granted') await subscribe(key)
      setPermission(result)
    } catch {
      setError('Activation impossible sur ce téléphone.')
    }
  }

  if (!key || permission === 'denied' || (permission === 'granted' && !error)) return null

  return (
    <div className="mx-auto max-w-6xl px-4 pt-4 sm:px-8 lg:px-10">
      <button type="button" onClick={enable}
        className="w-full rounded-2xl border border-brand/40 bg-white px-4 py-3 text-sm font-bold text-brand">
        Me prévenir des commandes
      </button>
      {error && <p role="alert" className="mt-1 text-sm text-red-700">{error}</p>}
    </div>
  )
}
