import { useEffect, useRef, useState } from 'react'
import { getTrips } from '../api'
import { useReveal } from '../hooks/useReveal'
import Header from '../components/Header'
import TripCard from '../components/TripCard'
import TripDetails from './TripDetails'
import MyOrders from './MyOrders'
import CourierTrips from './CourierTrips'

export default function Home({ user, onLogout }) {
  const [trips, setTrips] = useState([])
  const [selectedTrip, setSelectedTrip] = useState(null)
  const [activeTab, setActiveTab] = useState('trips')
  const [refreshOrders, setRefreshOrders] = useState(0)
  const [refreshTrips, setRefreshTrips] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const ref = useRef(null)

  useReveal(ref)

  useEffect(() => {
    let active = true

    async function loadTrips() {
      try {
        setLoading(true)
        setError('')
        const data = await getTrips()
        if (active) setTrips(data)
      } catch (err) {
        if (active) setError(err.message || 'Impossible de charger les trajets.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadTrips()
    return () => { active = false }
  }, [])

  function returnToHome() {
    setSelectedTrip(null)
    setRefreshOrders((value) => value + 1)
  }

  return (
    <div ref={ref} className="min-h-dvh bg-[#F8F6F1] pb-24 text-[#252421]">
      <Header user={user} onLogout={onLogout} />

      {selectedTrip ? (
        <TripDetails
          trip={selectedTrip}
          user={user}
          onBack={returnToHome}
        />
      ) : (
        <>
          {activeTab === 'trips' ? (
            <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:px-10 lg:py-12">
              <section className="mb-10">
                <p className="text-sm text-[#89857D]">
                  Bonjour {user.firstName},
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
                  OÃ¹ veux-tu faire tes courses ?
                </h1>
                <p className="mt-2 text-sm text-[#77746E]">
                  Choisis un trajet et confie tes courses Ã  un Ã©tudiant.
                </p>
              </section>

              <section>
                <div className="mb-5 flex items-center justify-between">
                  <h2 className="text-lg font-bold">Trajets disponibles</h2>
                  {!loading && !error && (
                    <span className="text-xs font-medium text-[#89857D]">
                      {trips.length} trajet{trips.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {loading ? (
                  <div className="py-16 text-center text-sm text-[#89857D]">
                    Chargement des trajets...
                  </div>
                ) : error ? (
                  <div className="rounded-2xl border border-[#EAE7E0] bg-white px-5 py-10 text-center">
                    <p className="font-semibold">Les trajets ne sont pas accessibles.</p>
                    <p className="mt-2 text-sm text-[#89857D]">{error}</p>
                    <button
                      type="button"
                      onClick={() => window.location.reload()}
                      className="mt-5 rounded-xl bg-[#252421] px-5 py-3 text-sm font-semibold text-white"
                    >
                      RÃ©essayer
                    </button>
                  </div>
                ) : trips.length > 0 ? (
                  <div className="grid gap-4">
                    {trips.map((trip) => (
                      <TripCard
                        key={trip.id}
                        trip={trip}
                        onOrder={setSelectedTrip}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[#EAE7E0] bg-white px-5 py-12 text-center">
                    <h3 className="font-semibold">Aucun trajet pour le moment</h3>
                    <p className="mt-2 text-sm text-[#89857D]">
                      Reviens un peu plus tard.
                    </p>
                  </div>
                )}
              </section>
            </main>
          ) : activeTab === 'orders' ? (
            <MyOrders refreshKey={refreshOrders} />
          ) : (
            <CourierTrips onCreated={() => setRefreshTrips((value) => value + 1)} />
          )}

          <nav className="fixed inset-x-0 bottom-0 z-30 border-t border-[#EAE7E0] bg-white/95 px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 backdrop-blur">
            <div className="mx-auto flex max-w-lg items-center justify-around">
              <button
                type="button"
                onClick={() => setActiveTab('trips')}
                className={`flex min-w-28 flex-col items-center gap-1 text-xs font-semibold ${
                  activeTab === 'trips' ? 'text-[#D97945]' : 'text-[#89857D]'
                }`}
              >
                <span className="text-lg">âŒ‚</span>
                Trajets
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedTrip(null)
                  setActiveTab('orders')
                }}
                className={`flex min-w-28 flex-col items-center gap-1 text-xs font-semibold ${
                  activeTab === 'orders' ? 'text-[#D97945]' : 'text-[#89857D]'
                }`}
              >
                <span className="text-lg">â–¤</span>
                Mes commandes
              </button>
              {user.courier && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedTrip(null)
                    setActiveTab('courier')
                  }}
                  className={`flex min-w-28 flex-col items-center gap-1 text-xs font-semibold ${
                    activeTab === 'courier' ? 'text-[#D97945]' : 'text-[#89857D]'
                  }`}
                >
                  <span className="text-lg">+</span>
                  Espace livreur
                </button>
              )}
            </div>
          </nav>
        </>
      )}
    </div>
  )
}
