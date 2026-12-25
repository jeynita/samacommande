import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { getShops, getTrips } from '../api'
import Icon from '../components/Icon'
import Header from '../components/Header'
import TripCard from '../components/TripCard'
import TripDetails from './TripDetails'
import MyOrders from './MyOrders'
import CourierTrips from './CourierTrips'

export default function Home({ user, onLogout }) {
  const [shops, setShops] = useState([])
  const [trips, setTrips] = useState([])
  const [selectedShop, setSelectedShop] = useState(null)
  const [activeTab, setActiveTab] = useState('trips')
  const [refreshOrders, setRefreshOrders] = useState(0)
  const [refreshTrips, setRefreshTrips] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadingShops, setLoadingShops] = useState(true)
  const [error, setError] = useState('')
  const [shopError, setShopError] = useState('')
  const ref = useRef(null)

  useEffect(() => {
    let active = true

    async function loadData() {
      setLoading(true)
      setError('')

      try {
        const data = await getTrips()
        if (active) setTrips(data)
      } catch (err) {
        if (active) setError(err.message || 'Impossible de charger les trajets.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadData()
    return () => { active = false }
  }, [refreshTrips])

  useEffect(() => {
    let active = true

    async function loadShops() {
      setLoadingShops(true)
      setShopError('')

      try {
        const data = await getShops()
        if (active) setShops(data)
      } catch (err) {
        if (active) setShopError(err.message || 'Impossible de charger les boutiques.')
      } finally {
        if (active) setLoadingShops(false)
      }
    }

    loadShops()
    return () => { active = false }
  }, [])

  useGSAP(() => {
    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches

    if (reducedMotion) return

    gsap.fromTo(
      '.js-home-hero',
      { y: 20, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out' }
    )

    gsap.fromTo(
      '.js-shop-card',
      { y: 15, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        stagger: 0.07,
        delay: 0.15,
        ease: 'power2.out',
        clearProps: 'transform,opacity',
      }
    )
  }, {
    scope: ref,
    dependencies: [activeTab, loadingShops, shops.length, selectedShop],
    revertOnUpdate: true,
  })

  useEffect(() => { window.scrollTo(0, 0) }, [activeTab, selectedShop])

  function returnToHome() {
    setSelectedShop(null)
    setRefreshOrders((value) => value + 1)
  }

  const firstName = user?.firstName || 'toi'

  return (
    <div ref={ref} className="min-h-dvh bg-[#F8F7F4] pb-28 text-[#252421]">
      <Header user={user} onLogout={onLogout} />

      {selectedShop ? (
        <TripDetails
          shop={selectedShop}
          trips={trips}
          user={user}
          onBack={returnToHome}
          onOrderCreated={() => setRefreshOrders((value) => value + 1)}
        />
      ) : (
        <>
          {activeTab === 'trips' ? (
            <main className="mx-auto max-w-6xl px-4 pb-8 pt-5 sm:px-8 lg:px-10">

              <section className="js-home-hero relative isolate mb-9 overflow-hidden rounded-[30px] bg-[#292721] px-6 py-8 text-white sm:px-9 sm:py-10">
                <div className="pointer-events-none absolute -right-12 -top-16 -z-10 h-64 w-64 rounded-full bg-brand/25 blur-3xl" />
                <div className="relative z-10 max-w-xl">
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-medium text-[#F4D9C6]">
                    <span className="h-2 w-2 rounded-full bg-[#E99A65]" />
                    La vie étudiante, en plus simple
                  </div>

                  <p className="text-sm text-white/65">
                    Bonjour {firstName}
                  </p>

                  <h1 className="mt-2 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
                    Tes envies,
                    <br />
                    <span className="text-[#F0A477]">on s'en occupe.</span>
                  </h1>

                  <p className="mt-4 max-w-md text-sm leading-6 text-white/65 sm:text-base">
                    Découvre tes boutiques préférées, choisis tes produits
                    et fais-toi livrer directement sur le campus.
                  </p>

                  <button
                    type="button"
                    onClick={() => document.getElementById('shops')?.scrollIntoView({
                      behavior: 'smooth',
                      block: 'start',
                    })}
                    className="mt-7 rounded-full bg-brand px-5 py-3 text-sm font-bold text-[#251F1B] transition hover:bg-[#F0A477] active:scale-95"
                  >
                    Découvrir les boutiques →
                  </button>
                </div>

                <Icon name="bag" className="pointer-events-none absolute -bottom-6 -right-4 size-48 text-white/10" />
              </section>

              <section id="shops" className="mb-12 scroll-mt-6">
                <div className="mb-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-[0.15em] text-[#C17B50]">
                      Fais ton choix
                    </p>
                    <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                      Boutiques à découvrir
                    </h2>
                    <p className="mt-1 text-sm text-[#89857D]">
                      Trouve ce qui te fait envie.
                    </p>
                  </div>

                  {!loadingShops && !shopError && (
                    <span className="shrink-0 rounded-full bg-[#F0E9E0] px-3 py-1.5 text-xs font-bold text-[#8B654B]">
                      {shops.length} boutique{shops.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {loadingShops ? (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                    {[1, 2, 3, 4].map((item) => (
                      <div key={item} className="h-36 animate-pulse rounded-3xl bg-white" />
                    ))}
                  </div>
                ) : shopError ? (
                  <div className="rounded-3xl border border-[#F0D9CF] bg-white p-6 text-center">
                    <p className="text-sm text-red-700">{shopError}</p>
                  </div>
                ) : shops.length > 0 ? (
                  <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 py-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-4">
                    {shops.map((shop) => (
                      <button
                        key={shop.id}
                        type="button"
                        onClick={() => setSelectedShop(shop)}
                        className="js-shop-card group w-40 shrink-0 snap-start sm:w-auto rounded-3xl border border-[#ECE8E0] bg-white p-5 text-left transition duration-200 hover:-translate-y-1 hover:border-brand/50 hover:shadow-lg hover:shadow-[#292721]/5"
                      >
                        <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-[#FCEBDD] text-brand transition group-hover:scale-105">
                          <Icon name="bag" />
                        </div>
                        <h3 className="font-bold leading-snug">{shop.name}</h3>
                        <p className="mt-2 text-xs font-medium text-[#A96843]">
                          {shop.partner ? 'Boutique partenaire' : 'Voir les produits'} →
                        </p>
                      </button>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-[#ECE8E0] bg-white px-5 py-10 text-center">
                    <Icon name="bag" className="mx-auto size-9 text-brand" />
                    <h3 className="mt-3 font-bold">Aucune boutique pour le moment</h3>
                    <p className="mt-2 text-sm text-[#89857D]">
                      Les boutiques disponibles apparaîtront ici.
                    </p>
                  </div>
                )}
              </section>

              <section id="available-trips" className="scroll-mt-6">
                <div className="mb-5 flex items-end justify-between gap-3">
                  <div>
                    <p className="mb-1 text-xs font-semibold uppercase tracking-[0.15em] text-[#C17B50]">
                      Livraison sur le campus
                    </p>
                    <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                      Trajets disponibles
                    </h2>
                    <p className="mt-1 text-sm text-[#89857D]">
                      Consulte les trajets proposés par les étudiants.
                    </p>
                  </div>

                  {!loading && !error && (
                    <span className="shrink-0 rounded-full bg-[#F0E9E0] px-3 py-1.5 text-xs font-bold text-[#8B654B]">
                      {trips.length} trajet{trips.length > 1 ? 's' : ''}
                    </span>
                  )}
                </div>

                {loading ? (
                  <div className="grid gap-4">
                    {[1, 2].map((item) => (
                      <div key={item} className="h-36 animate-pulse rounded-3xl bg-white" />
                    ))}
                  </div>
                ) : error ? (
                  <div className="rounded-3xl border border-[#F0D9CF] bg-white p-6 text-center">
                    <p className="text-sm text-red-700">{error}</p>
                    <button
                      type="button"
                      onClick={() => setRefreshTrips((value) => value + 1)}
                      className="mt-4 rounded-xl bg-[#292721] px-5 py-3 text-sm font-semibold text-white"
                    >
                      Réessayer
                    </button>
                  </div>
                ) : trips.length > 0 ? (
                  <div className="grid gap-4">
                    {trips.map((trip) => (
                      <div key={trip.id} className="reveal">
                        <TripCard
                          trip={trip}
                          onOrder={() => {
                            const firstShop = shops.find(
                              (shop) => trip.shops?.includes(shop.name)
                            )
                            if (firstShop) setSelectedShop(firstShop)
                          }}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-[#ECE8E0] bg-white px-5 py-10 text-center">
                    <Icon name="bike" className="mx-auto size-9 text-brand" />
                    <h3 className="mt-3 font-bold">Aucun trajet pour le moment</h3>
                    <p className="mt-2 text-sm text-[#89857D]">
                      Les prochains trajets publiés apparaîtront ici.
                    </p>
                  </div>
                )}
              </section>
            </main>
          ) : activeTab === 'orders' ? (
            <MyOrders refreshKey={refreshOrders} />
          ) : (
            <CourierTrips
              onCreated={() => setRefreshTrips((value) => value + 1)}
            />
          )}

          <nav className="fixed inset-x-4 bottom-[max(12px,env(safe-area-inset-bottom))] z-30 mx-auto max-w-md rounded-full border border-[#EAE7E0] bg-white/90 p-1.5 shadow-xl shadow-black/10 backdrop-blur-xl">
            <div className="mx-auto flex max-w-lg items-center justify-around">
              <button
                type="button"
                onClick={() => {
                  setSelectedShop(null)
                  setActiveTab('trips')
                }}
                className={`flex min-h-12 min-w-24 flex-col items-center gap-0.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'trips' ? 'bg-brand/10 text-brand' : 'text-[#77746E]'
                }`}
              >
                <Icon name="home" />
                Découvrir
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelectedShop(null)
                  setActiveTab('orders')
                }}
                className={`flex min-h-12 min-w-24 flex-col items-center gap-0.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'orders' ? 'bg-brand/10 text-brand' : 'text-[#77746E]'
                }`}
              >
                <Icon name="list" />
                Commandes
              </button>

              {user?.courier && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedShop(null)
                    setActiveTab('courier')
                  }}
                  className={`flex min-h-12 min-w-24 flex-col items-center gap-0.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    activeTab === 'courier' ? 'bg-brand/10 text-brand' : 'text-[#77746E]'
                  }`}
                >
                  <Icon name="bike" />
                  Livreur
                </button>
              )}
            </div>
          </nav>
        </>
      )}
    </div>
  )
}
