import { useEffect, useMemo, useState } from 'react'
import { createOrder, getPaymentMethods, getProducts } from '../api'
import { formatPrice } from '../lib/format'
import ProductPhoto from '../components/ProductPhoto'

export default function TripDetails({ shop, trips, user, onBack, onOrderCreated, initialTripId }) {
  const [products, setProducts] = useState([])
  const [quantities, setQuantities] = useState({})
  const [selectedTrip, setSelectedTrip] = useState(null)
  const [paymentProvider, setPaymentProvider] = useState('WAVE')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [paymentDetails, setPaymentDetails] = useState(null)

  useEffect(() => {
    let active = true

    setLoading(true)
    setError('')
    setQuantities({})
    setSelectedTrip(trips.find((trip) => trip.id === initialTripId) || null)

    getProducts(shop.id)
      .then((data) => {
        if (active) setProducts(data)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Impossible de charger les produits.')
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => { active = false }
  }, [shop.id])

  const items = useMemo(
    () => products.filter((product) => (quantities[product.id] || 0) > 0),
    [products, quantities]
  )

  const subtotal = items.reduce(
    (sum, product) => sum + product.price * quantities[product.id],
    0
  )

  const availableTrips = trips.filter(
    (trip) => trip.shops?.includes(shop.name)
  )

  const count = items.reduce((sum, product) => sum + quantities[product.id], 0)

  const [methods, setMethods] = useState(['WAVE', 'ORANGE_MONEY'])

  useEffect(() => {
    if (!selectedTrip) return
    let active = true
    getPaymentMethods(selectedTrip.courierId)
      .then((list) => {
        if (!active || !list.length) return
        setMethods(list)
        setPaymentProvider((current) => list.includes(current) ? current : list[0])
      })
      .catch(() => {})
    return () => { active = false }
  }, [selectedTrip?.courierId])

  function goToNextStep() {
    document.getElementById(selectedTrip ? 'paiement' : 'trajets')
      ?.scrollIntoView({ block: 'start' })
  }

  async function submitOrder() {
    if (!selectedTrip || items.length === 0) return

    const match = String(user?.room || '').match(/^(\d+)([A-Z])$/i)

    if (!match) {
      setError('Vérifie ton pavillon et ton numéro de chambre dans ton profil.')
      return
    }

    try {
      setSending(true)
      setError('')
      setPaymentDetails(null)

      const order = await createOrder({
        tripId: selectedTrip.id,
        shopId: shop.id,
        deliveryPavilion: match[2].toUpperCase(),
        deliveryRoom: Number(match[1]),
        paymentProvider,
        items: items.map((product) => ({
          productId: product.id,
          quantity: quantities[product.id],
        })),
      })

      setPaymentDetails(order)
      setSuccess('Ta commande a bien été créée !')
      setQuantities({})
      setSelectedTrip(null)
      onOrderCreated?.()
    } catch (err) {
      setError(err.message || 'Impossible de créer la commande.')
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="mx-auto min-h-[75vh] max-w-3xl px-4 pb-32 pt-7 sm:px-8">
      <button onClick={onBack} className="mb-6 text-sm font-semibold text-[#A96843]">
        ← Retour aux boutiques
      </button>

      <section className="mb-7 rounded-3xl bg-[#24163F] p-6 text-white">
        <p className="text-xs font-semibold uppercase tracking-widest text-[#E9AE88]">
          Boutique sélectionnée
        </p>
        <h1 className="mt-2 text-3xl font-bold">{shop.name}</h1>
        <p className="mt-2 text-sm text-white/65">
          Découvre les produits et compose ta commande.
        </p>
      </section>

      <div className="mb-5">
        <h2 className="text-xl font-bold">Les produits</h2>
        <p className="mt-1 text-sm text-[#6F6682]">Choisis les quantités souhaitées.</p>
      </div>

      {loading ? (
        <p className="py-8 text-sm text-[#6F6682]">Chargement des produits...</p>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-[#F1E6F0] bg-white p-6 text-sm text-[#6F6682]">
          Aucun produit disponible dans cette boutique pour le moment.
        </div>
      ) : (
        <div className="grid gap-3">
          {products.map((product) => (
            <article key={product.id} className="flex items-center justify-between gap-3 rounded-2xl border border-[#F1E6F0] bg-white p-4">
              <ProductPhoto id={product.id} name={product.name} />
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{product.name}</p>
                <p className="mt-1 text-sm text-[#6F6682]">{formatPrice(product.price)}</p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <button type="button" onClick={() => setQuantities((old) => ({
                  ...old, [product.id]: Math.max(0, (old[product.id] || 0) - 1),
                }))} className="grid size-11 place-items-center rounded-full bg-[#F3F0EB] font-bold">
                  −
                </button>
                <span className="w-4 text-center font-bold">{quantities[product.id] || 0}</span>
                <button type="button" onClick={() => setQuantities((old) => ({
                  ...old, [product.id]: (old[product.id] || 0) + 1,
                }))} className="grid size-11 place-items-center rounded-full bg-[#FCEBDD] font-bold text-[#A85E35]">
                  +
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {items.length > 0 && (
        <section className="mt-7 rounded-3xl border border-[#F1E6F0] bg-white p-5">
          <h2 className="font-bold">Récapitulatif</h2>
          {items.map((product) => (
            <div key={product.id} className="mt-3 flex justify-between gap-3 text-sm">
              <span className="text-[#6F6682]">{product.name} × {quantities[product.id]}</span>
              <span className="font-semibold">{formatPrice(product.price * quantities[product.id])}</span>
            </div>
          ))}
          <div className="mt-4 flex justify-between border-t border-[#F0EEE9] pt-4 font-bold">
            <span>Sous-total</span>
            <span className="text-[#C16D3D]">{formatPrice(subtotal)}</span>
          </div>
        </section>
      )}

      {items.length > 0 && (
        <section id="trajets" className="mt-7">
          <h2 className="text-xl font-bold">Choisis ton trajet</h2>
          <p className="mt-1 text-sm text-[#6F6682]">Ces livreurs proposent de passer dans cette boutique.</p>

          {availableTrips.length === 0 ? (
            <div className="mt-4 rounded-2xl border border-[#F1E6F0] bg-white p-5 text-sm text-[#6F6682]">
              Aucun trajet disponible pour cette boutique actuellement.
            </div>
          ) : (
            <div className="mt-4 grid gap-3">
              {availableTrips.map((trip) => (
                <button key={trip.id} type="button" onClick={() => setSelectedTrip(trip)}
                  className={`rounded-2xl border p-4 text-left transition ${
                    selectedTrip?.id === trip.id ? 'border-brand bg-[#FCEBDD]' : 'border-[#F1E6F0] bg-white'
                  }`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold">{trip.courierFirstName}</span>
                    <span className="text-sm font-semibold text-[#A85E35]">{formatPrice(trip.deliveryFee)}</span>
                  </div>
                  <p className="mt-1 text-xs text-[#6F6682]">Pavillon {trip.pavilion} · Chambre {trip.roomNumber}</p>
                  {selectedTrip?.id === trip.id && (
                    <p className="mt-2 text-xs font-bold text-[#A85E35]">✓ Trajet sélectionné</p>
                  )}
                </button>
              ))}
            </div>
          )}
        </section>
      )}

      {selectedTrip && items.length > 0 && (
        <section id="paiement" className="mt-5 rounded-3xl border border-[#F1E6F0] bg-white p-5">
          <h2 className="mb-4 font-bold">Mode de paiement</h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { value: 'WAVE', label: 'Wave' },
              { value: 'ORANGE_MONEY', label: 'Orange Money' },
            ].filter((method) => methods.includes(method.value)).map((method) => (
              <button key={method.value} type="button"
                onClick={() => setPaymentProvider(method.value)}
                className={`rounded-xl border p-4 font-bold transition ${
                  paymentProvider === method.value
                    ? 'border-brand bg-[#FCEBDD] text-[#A85E35]'
                    : 'border-[#F1E6F0] bg-white'
                }`}>
                {method.label}
                {paymentProvider === method.value && <span className="ml-2">✓</span>}
              </button>
            ))}
          </div>

          <div className="mt-6 flex justify-between text-sm text-[#6F6682]">
            <span>Sous-total</span><span>{formatPrice(subtotal)}</span>
          </div>
          <div className="mt-2 flex justify-between text-sm text-[#6F6682]">
            <span>Livraison</span><span>{formatPrice(selectedTrip.deliveryFee)}</span>
          </div>
          <div className="mt-4 flex justify-between border-t border-[#F0EEE9] pt-4 font-bold">
            <span>Total estimé</span>
            <span className="text-[#C16D3D]">{formatPrice(subtotal + selectedTrip.deliveryFee)}</span>
          </div>

          <button type="button" disabled={sending || loading} onClick={submitOrder}
            className="mt-5 w-full rounded-xl bg-brand px-5 py-4 font-bold text-white transition hover:bg-brand-dark disabled:bg-[#D8D5CF]">
            {sending ? 'Envoi...' : 'Confirmer ma commande'}
          </button>
        </section>
      )}

      {error && <p className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}

      {success && (
        <section className="mt-4 rounded-2xl bg-green-50 p-4 text-sm text-green-800">
          <p className="font-bold">{success}</p>
          {paymentDetails && (
            <div className="mt-3 space-y-2">
              <p>Moyen de paiement : <strong>{paymentDetails.paymentProvider === 'WAVE' ? 'Wave' : 'Orange Money'}</strong></p>
              <p>Numéro de paiement : <strong>{paymentDetails.paymentNumber || 'Non renseigné'}</strong></p>
              <p className="text-xs">Effectue le transfert au numéro indiqué. Le livreur confirmera ensuite la réception.</p>
            </div>
          )}
        </section>
      )}

      {count > 0 && (
        <div className="fixed inset-x-4 bottom-[max(12px,env(safe-area-inset-bottom))] z-30 mx-auto max-w-md">
          <button type="button" onClick={goToNextStep}
            className="flex min-h-14 w-full items-center justify-between gap-3 rounded-full bg-[#24163F] px-6 text-white shadow-xl shadow-black/20 active:scale-[0.99]">
            <span className="text-sm font-semibold">
              {count} article{count > 1 ? 's' : ''} · {formatPrice(subtotal + (selectedTrip?.deliveryFee || 0))}
            </span>
            <span className="text-sm font-bold text-[#F0A477]">
              {selectedTrip ? 'Payer' : 'Choisir un trajet'}
            </span>
          </button>
        </div>
      )}
    </main>
  )
}