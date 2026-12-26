import PayLogo from '../components/PayLogo'
import { useEffect, useState } from 'react'
import { createOrder, getPaymentMethods, getProducts } from '../api'
import { formatPrice } from '../lib/format'
import ProductPhoto from '../components/ProductPhoto'

const LABELS = { WAVE: 'Wave', ORANGE_MONEY: 'Orange Money' }
const KEY = 'payment'

function lastMethod() {
  try { return localStorage.getItem(KEY) || 'WAVE' } catch { return 'WAVE' }
}

export default function TripDetails({ shop, trips, user, onBack, onOrderCreated, initialTripId, initialQuantities }) {
  const [products, setProducts] = useState([])
  const [quantities, setQuantities] = useState(initialQuantities || {})
  const [tripId, setTripId] = useState(initialTripId)
  const [methods, setMethods] = useState(['WAVE', 'ORANGE_MONEY'])
  const [provider, setProvider] = useState(lastMethod)
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [order, setOrder] = useState(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    let active = true
    getProducts(shop.id)
      .then((data) => { if (active) setProducts(data) })
      .catch((err) => { if (active) setError(err.message) })
      .finally(() => { if (active) setLoading(false) })
    return () => { active = false }
  }, [shop.id])

  const available = trips.filter((t) => t.shops?.includes(shop.name))
  const trip = available.find((t) => t.id === tripId) || (available.length === 1 ? available[0] : null)

  useEffect(() => {
    if (!trip) return
    let active = true
    getPaymentMethods(trip.courierId)
      .then((list) => { if (active && list.length) setMethods(list) })
      .catch(() => {})
    return () => { active = false }
  }, [trip?.courierId])

  const payment = methods.includes(provider) ? provider : methods[0]
  const items = products.filter((p) => quantities[p.id] > 0)
  const count = items.reduce((sum, p) => sum + quantities[p.id], 0)
  const total = items.reduce((sum, p) => sum + p.price * quantities[p.id], 0) + (trip?.deliveryFee || 0)

  const change = (id, step) => setQuantities((old) => ({ ...old, [id]: Math.max(0, (old[id] || 0) + step) }))

  async function submit() {
    if (!trip) {
      document.getElementById('trajets')?.scrollIntoView({ block: 'start' })
      return
    }
    const match = String(user?.room || '').match(/^(\d+)([A-Z])$/i)
    if (!match) {
      setError('V\u00e9rifie ta chambre dans ton profil.')
      return
    }
    try {
      setSending(true)
      setError('')
      const created = await createOrder({
        tripId: trip.id,
        shopId: shop.id,
        deliveryPavilion: match[2].toUpperCase(),
        deliveryRoom: Number(match[1]),
        paymentProvider: payment,
        items: items.map((p) => ({ productId: p.id, quantity: quantities[p.id] })),
      })
      try { localStorage.setItem(KEY, payment) } catch {}
      setOrder(created)
      window.scrollTo(0, 0)
      onOrderCreated?.()
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(order.paymentNumber)
      setCopied(true)
    } catch {}
  }

  if (order) {
    return (
      <main className="mx-auto max-w-md px-4 pb-10 pt-8 text-center">
        <h1 className="text-2xl font-bold">{'Commande envoy\u00e9e'}</h1>
        <p className="mt-6 text-sm text-[#6F6682]">Envoie par <PayLogo method={order.paymentProvider} className="h-6" /></p>
        <p className="text-4xl font-extrabold">{formatPrice(order.total)}</p>
        <p className="mt-4 select-all text-3xl font-bold tracking-wide">{order.paymentNumber}</p>
        <button type="button" onClick={copy}
          className="mt-4 w-full rounded-2xl bg-brand py-4 font-bold text-white">
          {copied ? 'Num\u00e9ro copi\u00e9' : 'Copier le num\u00e9ro'}
        </button>
        <button type="button" onClick={onBack} className="mt-2 min-h-12 w-full font-bold">
          {'Termin\u00e9'}
        </button>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-3xl px-4 pb-40 pt-5">
      <button type="button" onClick={onBack} className="min-h-11 text-sm font-bold text-brand">
        {'\u2190 Retour'}
      </button>
      <h1 className="mb-4 text-3xl font-bold">{shop.name}</h1>

      {loading && <p className="text-sm">Chargement...</p>}
      {!loading && !products.length && <p className="text-sm">Aucun produit pour le moment.</p>}

      <div className="grid gap-3">
        {products.map((product) => (
          <article key={product.id} className="flex items-center gap-3 rounded-3xl bg-white p-3">
            <ProductPhoto id={product.id} name={product.name} />
            <div className="min-w-0 flex-1">
              <p className="font-bold">{product.name}</p>
              <p className="text-sm text-[#6F6682]">{formatPrice(product.price)}</p>
            </div>
            {quantities[product.id] > 0 && (
              <>
                <button type="button" aria-label="Retirer" onClick={() => change(product.id, -1)}
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-[#F6F4FA] font-bold">
                  {'\u2212'}
                </button>
                <span className="font-bold">{quantities[product.id]}</span>
              </>
            )}
            <button type="button" aria-label="Ajouter" onClick={() => change(product.id, 1)}
              className="grid size-11 shrink-0 place-items-center rounded-full bg-brand/10 font-bold text-brand">+</button>
          </article>
        ))}
      </div>

      {count > 0 && (
        <>
          <h2 id="trajets" className="mb-2 mt-7 text-xl font-bold">Livreur</h2>
          {!available.length && <p className="text-sm">Aucun trajet pour cette boutique.</p>}
          <div className="grid gap-2">
            {available.map((t) => (
              <button key={t.id} type="button" aria-pressed={trip?.id === t.id} onClick={() => setTripId(t.id)}
                className={`flex min-h-14 items-center justify-between rounded-2xl border-2 bg-white px-4 text-left font-bold ${trip?.id === t.id ? 'border-brand' : 'border-transparent'}`}>
                <span>{t.courierFirstName}</span>
                <span>{formatPrice(t.deliveryFee)}</span>
              </button>
            ))}
          </div>

          {trip && (
            <>
              <h2 className="mb-2 mt-6 text-xl font-bold">Paiement</h2>
              <div className="grid grid-cols-2 gap-2">
                {methods.map((method) => (
                  <button key={method} type="button" aria-pressed={payment === method} onClick={() => setProvider(method)}
                    className={`min-h-14 rounded-2xl font-bold ${payment === method ? 'border-2 border-brand bg-white' : 'border-2 border-transparent bg-white'}`}>
                    <PayLogo method={method} />
                  </button>
                ))}
              </div>
            </>
          )}
        </>
      )}

      {(count > 0 || error) && (
        <div className="fixed inset-x-4 bottom-[max(12px,env(safe-area-inset-bottom))] z-30 mx-auto max-w-md">
          {error && <p role="alert" className="mb-2 rounded-2xl bg-red-50 p-3 text-sm text-red-700">{error}</p>}
          {count > 0 && (
            <button type="button" onClick={submit} disabled={sending || !available.length}
              className="min-h-14 w-full rounded-2xl bg-brand font-bold text-white shadow-xl disabled:opacity-50">
              {sending ? 'Envoi...' : trip ? `Commander \u00b7 ${formatPrice(total)}` : 'Choisir un livreur'}
            </button>
          )}
        </div>
      )}
    </main>
  )
}