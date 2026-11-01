import { useRef } from 'react'
import { TRIPS } from '../data/trips'
import { useReveal } from '../hooks/useReveal'
import Header from '../components/Header'
import TripCard from '../components/TripCard'

export default function Home({ user, onLogout }) {
  const ref = useRef(null)
  useReveal(ref)

  return (
    <div ref={ref} className="pb-10">
      <Header user={user} onLogout={onLogout} />

      <section className="mx-4 rounded-3xl bg-gradient-to-br from-brand to-sun p-6 lg:mx-10 lg:p-10">
        <p className="text-sm font-bold opacity-80">Salut {user.firstName} 👋</p>
        <h1 className="mt-1 text-3xl font-extrabold leading-tight lg:text-5xl">
          Qui part en course aujourd’hui ?
        </h1>
      </section>

      <main className="grid gap-3 px-4 py-5 lg:px-10">
        {TRIPS.map((trip) => (
          <TripCard key={trip.id} trip={trip} onOrder={(t) => console.log('commander', t.id)} />
        ))}

        <button
          data-reveal
          className="h-14 rounded-2xl border-2 border-dashed border-ink/20 font-bold text-ink/60"
        >
          🙋 Personne ne va où je veux : demander une course
        </button>
      </main>
    </div>
  )
}