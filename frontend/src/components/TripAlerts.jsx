import { useEffect, useState } from 'react'
import { getTripAlerts, setTripAlerts } from '../api'
import { loadKey, pushSupported, subscribe } from '../push'

export default function TripAlerts() {
  const [key, setKey] = useState('')
  const [on, setOn] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!pushSupported()) return
    Promise.all([loadKey(), getTripAlerts()])
      .then(([value, state]) => { setKey(value); setOn(state.enabled) })
      .catch(() => {})
  }, [])

  async function toggle() {
    try {
      setError('')
      if (!on) {
        if (await Notification.requestPermission() !== 'granted') {
          setError('Notifications bloqu\u00e9es.')
          return
        }
        await subscribe(key)
      }
      await setTripAlerts(!on)
      setOn(!on)
    } catch {
      setError('Impossible pour le moment.')
    }
  }

  if (!key) return null

  return (
    <>
      <button type="button" role="switch" aria-checked={on} onClick={toggle}
        className="flex min-h-12 w-full items-center justify-between gap-4 whitespace-nowrap rounded-xl px-4 text-sm font-semibold">
        Alertes trajets
        <span aria-hidden="true" className={`flex h-6 w-11 rounded-full p-0.5 ${on ? 'justify-end bg-brand' : 'justify-start bg-[#D8D3E0]'}`}>
          <span className="size-5 rounded-full bg-white" />
        </span>
      </button>
      {error && <p role="alert" className="px-4 pb-2 text-xs text-red-700">{error}</p>}
    </>
  )
}