import { useEffect, useState } from 'react'
import { closeTrip, getTrips, me } from '../api'

export default function MyTrips() {
  const [trips, setTrips] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    Promise.all([me(), getTrips()])
      .then(([user, list]) => { if (active) setTrips(list.filter((t) => t.courierId === user.id)) })
      .catch((err) => { if (active) setError(err.message) })
    return () => { active = false }
  }, [])

  async function close(id) {
    if (!window.confirm('Fermer ce trajet ? Plus personne ne pourra commander.')) return
    try {
      setError('')
      await closeTrip(id)
      setTrips((current) => current.filter((t) => t.id !== id))
    } catch (err) {
      setError(err.message)
    }
  }

  if (!trips.length && !error) return null

  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xl font-bold">Mes trajets ouverts</h2>
      {error && <p role="alert" className="mb-2 text-sm text-red-700">{error}</p>}
      {trips.map((trip) => (
        <article key={trip.id} className="ticket mb-3 flex overflow-hidden bg-white">
          <div className="ticket-stub bg-[#24163F] text-white">
            <span className="text-xs text-white/80">Ferme</span>
            <span className="text-2xl font-extrabold leading-tight text-[#FFC542]">
              {new Date(trip.closesAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="text-xs text-white/80">
              {new Date(trip.closesAt).toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric' })}
            </span>
          </div>
          <div className="min-w-0 flex-1 p-4">
            <p className="font-bold">{trip.shops.join(', ')}</p>
            <button type="button" onClick={() => close(trip.id)}
              className="mt-3 min-h-11 w-full rounded-2xl border border-red-200 text-sm font-bold text-red-700">
              Fermer le trajet
            </button>
          </div>
        </article>
      ))}
    </section>
  )
}