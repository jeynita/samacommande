import { useEffect, useState } from 'react'
import { closeTrip, getTrips, me } from '../api'

const time = (date) => new Date(date).toLocaleString('fr-FR',
  { weekday: 'short', hour: '2-digit', minute: '2-digit' })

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
        <article key={trip.id} className="mb-3 rounded-3xl bg-white p-5 shadow-sm">
          <p className="font-bold">{trip.shops.join(', ')}</p>
          <p className="text-sm text-[#6F6682]">{`Commandes jusqu\u2019\u00e0 ${time(trip.closesAt)}`}</p>
          <button type="button" onClick={() => close(trip.id)}
            className="mt-3 w-full rounded-2xl border border-red-200 py-3 text-sm font-bold text-red-700">
            Fermer le trajet
          </button>
        </article>
      ))}
    </section>
  )
}