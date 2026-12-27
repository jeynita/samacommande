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
      <main className="mx-auto max-w-md px-4 pb-10 pt-6 text-center">
        <div className="rounded-[32px] bg-[#24163F] p-6 text-white">
          <h1 className="text-2xl font-bold">{'Commande envoy\u00e9e'}</h1>
          <p className="mt-1 text-sm text-white/75">{'Il reste \u00e0 payer le livreur.'}</p>
          <p className="mt-5 text-5xl font-extrabold text-[#FFC542]">{formatPrice(order.total)}</p>
          <div className="mt-5 rounded-2xl bg-white p-4 text-[#24163F]">
            <PayLogo method={order.paymentProvider} className="h-8" />
            <p className="mt-2 select-all text-3xl font-bold tracking-wide">{order.paymentNumber}</p>
          </div>
        </div>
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
      <header className="relative mb-5 h-40 overflow-hidden rounded-[32px] bg-[#24163F] text-white sm:h-56">
        <img src={`/api/photos/shop/${shop.id}`} alt="" className="h-full w-full object-cover"
          onError={(e) => { e.currentTarget.style.display = 'none' }} />
        <div className="absolute inset-0 bg-gradient-to-t from-[#160D29] via-[#160D29]/40 to-transparent" />
        <button type="button" onClick={onBack}
          className="absolute left-3 top-3 min-h-11 rounded-full bg-white px-4 text-sm font-bold text-[#24163F]">
          Retour
        </button>
        <h1 className="absolute inset-x-5 bottom-4 truncate text-3xl font-extrabold">{shop.name}</h1>
      </header>

      {loading && <p className="text-sm">Chargement...</p>}
      {!loading && !products.length && <p className="text-sm">Aucun produit pour le moment.</p>}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {products.map((product) => (
          <article key={product.id} className="flex min-w-0 flex-col bg-white p-2">
            <ProductPhoto id={product.id} name={product.name} className="aspect-square w-full rounded-[22px] text-5xl" />
            <p className="mt-2 px-1 font-bold leading-snug">{product.name}</p>
            <p className="px-1 text-lg font-extrabold text-[#B93606]">{formatPrice(product.price)}</p>
            <div className="mt-auto pt-2">
              {quantities[product.id] > 0 ? (
                <div className="flex items-center justify-between rounded-full bg-[#24163F] text-white">
                  <button type="button" aria-label={`Retirer ${product.name}`} onClick={() => change(product.id, -1)}
                    className="size-11 text-xl font-bold">{'\u2212'}</button>
                  <span className="font-bold text-[#FFC542]" aria-live="polite">{quantities[product.id]}</span>
                  <button type="button" aria-label={`Ajouter ${product.name}`} onClick={() => change(product.id, 1)}
                    className="size-11 text-xl font-bold">+</button>
                </div>
              ) : (
                <button type="button" aria-label={`Ajouter ${product.name}`} onClick={() => change(product.id, 1)}
                  className="min-h-11 w-full rounded-full bg-brand/10 text-sm font-bold text-[#B93606]">Ajouter</button>
              )}
            </div>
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
                <span>
                  <span className="block">{t.courierFirstName}</span>
                  <span className="block text-sm font-medium text-[#6F6682]">
                    {`Ferme \u00e0 ${new Date(t.closesAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`}
                  </span>
                </span>
                <span>{`Livraison ${formatPrice(t.deliveryFee)}`}</span>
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