import Tour from '../components/Tour'
import AdminFeedback from '../components/AdminFeedback'
import AdminCatalog from '../components/AdminCatalog'
import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { getShops, getTrips } from '../api'
import Icon from '../components/Icon'
import Header from '../components/Header'
import NotifButton from '../components/NotifButton'
import TripCard from '../components/TripCard'
import Reorder from '../components/Reorder'
import AdminCouriers from '../components/AdminCouriers'
import BecomeCourier from '../components/BecomeCourier'
import ProductSearch from '../components/ProductSearch'
import PendingPayment from '../components/PendingPayment'
import ShopCard from '../components/ShopCard'
import CourierShortcut from '../components/CourierShortcut'
import TripDetails from './TripDetails'
import MyOrders from './MyOrders'
import CourierTrips from './CourierTrips'

export default function Home({ user, onLogout }) {
  const [shops, setShops] = useState([])
  const [allTrips, setTrips] = useState([])
  const trips = allTrips.filter((trip) => trip.courierId !== user?.id)
  const [selectedShop, setSelectedShop] = useState(null)
  const [chosenTrip, setChosenTrip] = useState(null)
  const [reorder, setReorder] = useState(null)
  useEffect(() => { if (!selectedShop) setReorder(null) }, [selectedShop])
  const [activeTab, setActiveTab] = useState('trips')
  const [showCourier, setShowCourier] = useState(false)
  const [refreshOrders, setRefreshOrders] = useState(0)
  const [refreshTrips, setRefreshTrips] = useState(0)
  const [refreshShops, setRefreshShops] = useState(0)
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
  }, [refreshShops])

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
    setChosenTrip(null)
    setSelectedShop(null)
    setRefreshOrders((value) => value + 1)
  }

  const firstName = user?.firstName || 'toi'

  return (
    <div ref={ref} className="min-h-dvh bg-[#FFFAF6] pb-28 text-[#24163F]">
      <Header user={user} onLogout={onLogout} onBecomeCourier={!user?.courier && !user?.admin ? () => { setSelectedShop(null); setActiveTab('trips'); setShowCourier(true); window.scrollTo(0, 0) } : null} />
      <NotifButton />
      <Tour user={user} />

      {selectedShop ? (
        <TripDetails
          shop={selectedShop}
          trips={trips}
          user={user}
          onBack={returnToHome}
          initialTripId={chosenTrip?.id}
          initialQuantities={reorder?.shopId === selectedShop.id ? reorder.quantities : undefined}
          onOrderCreated={() => setRefreshOrders((value) => value + 1)}
        />
      ) : (
        <>
          {activeTab === 'trips' ? (
            <main className="mx-auto max-w-6xl px-4 pb-8 pt-5 sm:px-8 lg:px-10">

              {showCourier && <div className="mb-6"><BecomeCourier /></div>}

              <PendingPayment onOpen={() => setActiveTab('orders')} />
              {user?.courier && <CourierShortcut onOpen={() => setActiveTab('courier')} />}

              <section className="js-home-hero hero mb-4">
                <div className="relative z-10 max-w-[68%]">
                  <p className="text-sm text-white/75">Bonjour {firstName}</p>
                  <h1 className="mt-1 text-3xl font-extrabold leading-[1.08] sm:text-5xl">
                    {'Qu\u2019est-ce qu\u2019on te livre ?'}
                  </h1>
                </div>
                <div className="hero-plate" aria-hidden="true">
                  {shops[0] && (
                    <img key={shops[0].id} src={`/api/photos/shop/${shops[0].id}`} alt=""
                      onError={(e) => { e.currentTarget.style.display = 'none' }} />
                  )}
                </div>
              </section>

              <ProductSearch
                shops={shops}
                onSelect={(shop) => {
                  if (!chosenTrip?.shops?.includes(shop.name)) setChosenTrip(null)
                  setSelectedShop(shop)
                }}
              />

              <Reorder
                shops={shops}
                onReorder={(shop, quantities) => {
                  setChosenTrip(null)
                  setReorder({ shopId: shop.id, quantities })
                  setSelectedShop(shop)
                }}
              />

              <section id="available-trips" className="mb-10 scroll-mt-6">
                <div className="mb-5 flex items-end justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                      Trajets en cours
                    </h2>
                  </div>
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
                      className="mt-4 rounded-xl bg-[#24163F] px-5 py-3 text-sm font-semibold text-white"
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
                            setChosenTrip(trip)
                            const served = shops.filter((s) => trip.shops?.includes(s.name))
                            if (served.length === 1) setSelectedShop(served[0])
                            else document.getElementById('shops')?.scrollIntoView({ behavior: 'smooth' })
                          }}
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-[#F1E6F0] bg-white px-5 py-10 text-center">
                    <Icon name="bike" className="mx-auto size-9 text-brand" />
                    <h3 className="mt-3 font-bold">Aucun trajet pour le moment</h3>
                    <p className="mt-2 text-sm text-[#6F6682]">
                      Les prochains trajets publiés apparaîtront ici.
                    </p>
                  </div>
                )}
              </section>

              <section id="shops" className="mb-12 scroll-mt-6">
                <div className="mb-5 flex items-end justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight sm:text-2xl">
                      {chosenTrip ? 'Choisis une boutique' : 'Boutiques'}
                    </h2>
                    {chosenTrip && (
                      <button type="button" onClick={() => setChosenTrip(null)} className="py-2 text-sm font-semibold text-brand underline">
                        Voir toutes
                      </button>
                    )}
                  </div>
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
                    {shops.filter((shop) => !chosenTrip || chosenTrip.shops?.includes(shop.name)).map((shop) => (
                      <ShopCard
                        key={shop.id}
                        shop={shop}
                        openTrips={loading || error ? null : trips.filter((t) => t.status === 'OPEN' && new Date(t.closesAt) > new Date() && t.shops?.includes(shop.name)).length}
                        onSelect={() => setSelectedShop(shop)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="rounded-3xl border border-[#F1E6F0] bg-white px-5 py-10 text-center">
                    <Icon name="bag" className="mx-auto size-9 text-brand" />
                    <h3 className="mt-3 font-bold">Aucune boutique pour le moment</h3>
                    <p className="mt-2 text-sm text-[#6F6682]">
                      Les boutiques disponibles apparaîtront ici.
                    </p>
                  </div>
                )}
              </section>

              
              
            </main>
          ) : activeTab === 'admin' ? (
            <main className="mx-auto max-w-3xl px-4 pt-5">
              <header className="hero mb-6">
                <h1 className="text-3xl font-extrabold">Administration</h1>
                <p className="mt-1 text-sm text-white/75">Livreurs, boutiques et retours.</p>
              </header>
              <AdminCouriers />
              <AdminCatalog onChanged={() => setRefreshShops((value) => value + 1)} />
              <AdminFeedback />
            </main>
          ) : activeTab === 'orders' ? (
            <MyOrders refreshKey={refreshOrders} />
          ) : (
            <CourierTrips
              onCreated={() => setRefreshTrips((value) => value + 1)}
            />
          )}

          <nav data-tour="nav" className="fixed inset-x-4 bottom-[max(12px,env(safe-area-inset-bottom))] z-30 mx-auto max-w-md rounded-full border border-[#F1E6F0] bg-white/90 p-1.5 shadow-xl shadow-black/10 backdrop-blur-xl">
            <div className="mx-auto flex max-w-lg items-center justify-around">
              <button
                type="button"
                onClick={() => {
                  setSelectedShop(null)
                  setActiveTab('trips')
                }}
                className={`flex min-h-12 min-w-24 flex-col items-center gap-0.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                  activeTab === 'trips' ? 'bg-brand/10 text-brand' : 'text-[#6F6682]'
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
                  activeTab === 'orders' ? 'bg-brand/10 text-brand' : 'text-[#6F6682]'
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
                    activeTab === 'courier' ? 'bg-brand/10 text-brand' : 'text-[#6F6682]'
                  }`}
                >
                  <Icon name="bike" />
                  Livreur
                </button>
              )}
              {user?.admin && (
                <button
                  type="button"
                  onClick={() => { setSelectedShop(null); setActiveTab('admin') }}
                  className={`flex min-h-12 min-w-24 flex-col items-center gap-0.5 rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                    activeTab === 'admin' ? 'bg-brand/10 text-brand' : ''
                  }`}
                >
                  <Icon name="list" />
                  Admin
                </button>
              )}
            </div>
          </nav>
        </>
      )}
    </div>
  )
}