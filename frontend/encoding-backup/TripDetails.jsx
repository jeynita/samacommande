import { useEffect, useState } from 'react'
import { getShops, getProducts, createOrder } from '../api'
import { useMinutesLeft } from '../hooks/useMinutesLeft'
import { formatPrice } from '../lib/format'

function normalizeName(name) {
  return name.trim().toLowerCase()
}

function parseAddress(address = '') {
  const match = address.trim().match(/^(\d+)\s*([A-Za-z])$/)

  if (!match) return null

  return {
    room: Number(match[1]),
    pavilion: match[2].toUpperCase(),
  }
}

export default function TripDetails({ trip, user, onBack }) {
  const [shops, setShops] = useState([])
  const [shopsLoading, setShopsLoading] = useState(true)
  const [shopsError, setShopsError] = useState('')

  const [selectedShop, setSelectedShop] = useState(null)
  const [products, setProducts] = useState([])
  const [productsLoading, setProductsLoading] = useState(false)
  const [productsError, setProductsError] = useState('')
  const [quantities, setQuantities] = useState({})

  const [deliveryAddress, setDeliveryAddress] = useState(user?.room || '')
  const [paymentProvider, setPaymentProvider] = useState('WAVE')
  const [creating, setCreating] = useState(false)
  const [orderError, setOrderError] = useState('')
  const [createdOrder, setCreatedOrder] = useState(null)

  const left = useMinutesLeft(trip.closesAt)
  const closed = trip.status !== 'OPEN' || left === 0

  useEffect(() => {
    let active = true

    getShops()
      .then((data) => {
        if (active) setShops(data)
      })
      .catch(() => {
        if (active) setShopsError('Impossible de charger les boutiques.')
      })
      .finally(() => {
        if (active) setShopsLoading(false)
      })

    return () => { active = false }
  }, [])

  useEffect(() => {
    if (!selectedShop) {
      setProducts([])
      return
    }

    let active = true

    setProducts([])
    setProductsError('')
    setQuantities({})
    setProductsLoading(true)

    getProducts(selectedShop.id)
      .then((data) => {
        if (active) setProducts(data)
      })
      .catch(() => {
        if (active) setProductsError('Impossible de charger les produits. RÃ©essaie.')
      })
      .finally(() => {
        if (active) setProductsLoading(false)
      })

    return () => { active = false }
  }, [selectedShop])

  function changeQuantity(productId, amount) {
    setQuantities((current) => ({
      ...current,
      [productId]: Math.max(0, (current[productId] || 0) + amount),
    }))
  }

  const selectedProducts = products.filter(
    (product) => (quantities[product.id] || 0) > 0
  )

  const itemCount = selectedProducts.reduce(
    (sum, product) => sum + quantities[product.id],
    0
  )

  const subtotal = selectedProducts.reduce(
    (sum, product) => sum + product.price * quantities[product.id],
    0
  )

  const deliveryFee = selectedProducts.length > 0 ? trip.deliveryFee : 0
  const total = subtotal + deliveryFee

  async function handleOrder() {
    setOrderError('')

    const address = parseAddress(deliveryAddress)

    if (!address) {
      setOrderError('Adresse invalide. Utilise le format 12B.')
      return
    }

    if (!selectedShop || selectedProducts.length === 0) {
      setOrderError('Choisis au moins un produit.')
      return
    }

    if (closed) {
      setOrderError('Ce trajet est fermÃ©.')
      return
    }

    try {
      setCreating(true)

      const result = await createOrder({
        tripId: trip.id,
        shopId: selectedShop.id,
        deliveryPavilion: address.pavilion,
        deliveryRoom: address.room,
        paymentProvider,
        items: selectedProducts.map((product) => ({
          productId: product.id,
          quantity: quantities[product.id],
        })),
      })

      setCreatedOrder(result)
    } catch (error) {
      setOrderError(error.message || 'Impossible de crÃ©er la commande.')
    } finally {
      setCreating(false)
    }
  }

  if (createdOrder) {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-8">
        <div className="rounded-3xl border border-[#EAE7E0] bg-white p-7 text-center sm:p-10">
          <div className="mx-auto grid size-14 place-items-center rounded-full bg-[#EDF4ED] text-2xl text-[#527B55]">
            âœ“
          </div>

          <h1 className="mt-5 text-2xl font-bold">
            Commande enregistrÃ©e !
          </h1>

          <p className="mt-3 text-sm leading-6 text-[#77746E]">
            Ta commande chez {createdOrder.shopName || selectedShop.name} a bien Ã©tÃ© transmise.
          </p>

          <div className="my-7 rounded-2xl bg-[#F8F6F1] p-5 text-left">
            <div className="flex justify-between gap-4">
              <span className="text-sm text-[#77746E]">NumÃ©ro</span>
              <span className="font-semibold">#{createdOrder.id}</span>
            </div>

            <div className="mt-3 flex justify-between gap-4">
              <span className="text-sm text-[#77746E]">Livraison</span>
              <span className="font-semibold">
                {createdOrder.deliveryPavilion
                  ? `${createdOrder.deliveryRoom}${createdOrder.deliveryPavilion}`
                  : deliveryAddress}
              </span>
            </div>

            <div className="mt-3 flex justify-between gap-4">
              <span className="text-sm text-[#77746E]">Total</span>
              <span className="font-bold text-[#D97945]">
                {formatPrice(createdOrder.total ?? total)}
              </span>
            </div>
          </div>

          <div className="my-5 rounded-2xl border border-[#EAE7E0] bg-[#F8F6F1] p-5 text-left">
            <p className="text-sm font-semibold">Effectue ton transfert</p>
            <p className="mt-2 text-sm text-[#77746E]">
              {createdOrder.paymentProvider === 'ORANGE_MONEY' ? 'Orange Money' : 'Wave'}
            </p>
            <p className="mt-1 text-xl font-bold tracking-wide">
              {createdOrder.paymentNumber}
            </p>
            <p className="mt-3 text-sm text-[#77746E]">
              Envoie exactement {formatPrice(createdOrder.total ?? total)} à ce numéro.
              Le livreur confirmera la réception après vérification.
            </p>
          </div>

          <button
            type="button"
            onClick={onBack}
            className="mt-7 w-full rounded-xl bg-[#252421] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#403E39]"
          >
            Retour aux trajets
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 pb-16 sm:px-8 lg:px-10">
      <button
        type="button"
        onClick={onBack}
        className="mb-8 flex items-center gap-2 text-sm font-semibold text-[#77746E] transition hover:text-[#D97945]"
      >
        <span aria-hidden="true">â†</span>
        Retour aux trajets
      </button>

      <section className="mb-8">
        <p className="text-sm text-[#89857D]">DÃ©tail du trajet</p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
          Le trajet de {trip.courierFirstName}
        </h1>
        <p className="mt-2 text-sm text-[#77746E]">
          Choisis une boutique et compose ta commande.
        </p>
      </section>

      <section className="rounded-2xl border border-[#EAE7E0] bg-white p-5">
        <div className="flex items-center gap-3">
          <div className="grid size-12 place-items-center rounded-full bg-[#F5F3EF] text-lg font-bold text-[#D97945]">
            {trip.courierFirstName?.[0]?.toUpperCase() || '?'}
          </div>

          <div>
            <p className="font-semibold">{trip.courierFirstName}</p>
            <p className="mt-1 text-sm text-[#89857D]">
              Chambre {trip.roomNumber}{trip.pavilion}
            </p>
          </div>
        </div>

        <div className="my-5 border-t border-[#F0EDE8]" />

        <div className="grid grid-cols-2 gap-5">
          <div>
            <p className="text-xs text-[#99958D]">Livraison</p>
            <p className="mt-1 font-semibold">{formatPrice(trip.deliveryFee)}</p>
          </div>

          <div>
            <p className="text-xs text-[#99958D]">ClÃ´ture dans</p>
            <p className="mt-1 font-semibold">
              {closed ? 'Trajet fermÃ©' : `${left} min`}
            </p>
          </div>
        </div>
      </section>

      <section className="mt-9">
        <div className="mb-4">
          <h2 className="text-lg font-bold">Choisir une boutique</h2>
          <p className="mt-1 text-sm text-[#77746E]">
            Une commande correspond Ã  une seule boutique.
          </p>
        </div>

        {shopsLoading && (
          <p className="py-4 text-sm text-[#89857D]">
            Chargement des boutiques...
          </p>
        )}

        {shopsError && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
            {shopsError}
          </p>
        )}

        {!shopsLoading && !shopsError && (
          <div className="grid gap-3">
            {trip.shops.map((shopName) => {
              const shop = shops.find(
                (item) => normalizeName(item.name) === normalizeName(shopName)
              )

              const selected = selectedShop?.id === shop?.id

              return (
                <button
                  key={shopName}
                  type="button"
                  disabled={closed || !shop}
                  onClick={() => {
                    setSelectedShop(shop)
                    setOrderError('')
                  }}
                  className={`flex min-h-16 items-center justify-between rounded-xl border bg-white px-4 text-left transition ${
                    selected
                      ? 'border-[#D97945] bg-[#FFF8F5]'
                      : 'border-[#EAE7E0] hover:border-[#D8D1C6]'
                  } disabled:cursor-not-allowed disabled:opacity-50`}
                >
                  <span>
                    <span className="block font-semibold">{shopName}</span>
                    {!shop && (
                      <span className="mt-1 block text-xs text-[#99958D]">
                        Boutique introuvable dans le catalogue
                      </span>
                    )}
                  </span>

                  <span className="text-sm font-semibold text-[#D97945]">
                    {selected ? 'SÃ©lectionnÃ©e' : shop ? 'Choisir' : 'Indisponible'}
                  </span>
                </button>
              )
            })}
          </div>
        )}
      </section>

      {selectedShop && (
        <section className="mt-9">
          <div className="mb-4">
            <p className="text-xs font-medium uppercase tracking-wide text-[#99958D]">
              Catalogue
            </p>
            <h2 className="mt-1 text-xl font-bold">{selectedShop.name}</h2>
          </div>

          {productsLoading && (
            <p className="py-8 text-center text-sm text-[#89857D]">
              Chargement des produits...
            </p>
          )}

          {productsError && (
            <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
              {productsError}
            </p>
          )}

          {!productsLoading && !productsError && products.length === 0 && (
            <div className="rounded-2xl border border-[#EAE7E0] bg-white px-5 py-10 text-center">
              <h3 className="font-semibold">Aucun produit disponible</h3>
              <p className="mt-2 text-sm text-[#89857D]">
                Cette boutique n'a pas encore de produits enregistrÃ©s.
              </p>
            </div>
          )}

          {!productsLoading && !productsError && products.length > 0 && (
            <div className="grid gap-3">
              {products.map((product) => {
                const quantity = quantities[product.id] || 0

                return (
                  <article
                    key={product.id}
                    className="flex items-center justify-between gap-4 rounded-xl border border-[#EAE7E0] bg-white p-4"
                  >
                    <div className="min-w-0">
                      <h3 className="font-semibold">{product.name}</h3>
                      <p className="mt-1 text-sm text-[#77746E]">
                        {formatPrice(product.price)}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <button
                        type="button"
                        aria-label={`Retirer un ${product.name}`}
                        disabled={quantity === 0}
                        onClick={() => changeQuantity(product.id, -1)}
                        className="grid size-9 place-items-center rounded-lg border border-[#EAE7E0] text-lg font-semibold transition hover:bg-[#F5F3EF] disabled:opacity-30"
                      >
                        âˆ’
                      </button>

                      <span className="w-5 text-center text-sm font-semibold tabular-nums">
                        {quantity}
                      </span>

                      <button
                        type="button"
                        aria-label={`Ajouter un ${product.name}`}
                        onClick={() => changeQuantity(product.id, 1)}
                        className="grid size-9 place-items-center rounded-lg bg-[#D97945] text-lg font-semibold text-white transition hover:bg-[#C96836]"
                      >
                        +
                      </button>
                    </div>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      )}

      {selectedProducts.length > 0 && (
        <section className="mt-9 rounded-2xl border border-[#EAE7E0] bg-white p-5">
          <h2 className="text-lg font-bold">Livraison</h2>
          <label className="mt-4 block text-sm font-medium text-[#77746E]">
            Ta chambre
          </label>
          <input
            type="text"
            value={deliveryAddress}
            onChange={(event) => setDeliveryAddress(event.target.value.toUpperCase())}
            placeholder="Ex. 12B"
            maxLength={5}
            className="mt-2 w-full rounded-xl border border-[#EAE7E0] bg-[#FDFCFA] px-4 py-3 text-base font-semibold outline-none transition focus:border-[#D97945]"
          />
          <p className="mt-2 text-xs text-[#99958D]">
            Tu peux modifier l'adresse si tu souhaites Ãªtre livrÃ© ailleurs.
          </p>
        </section>
      )}

      {selectedProducts.length > 0 && (
        <section className="mt-5 rounded-2xl border border-[#EAE7E0] bg-white p-5">
          <h2 className="text-lg font-bold">Mode de paiement</h2>
          <p className="mt-1 text-sm text-[#77746E]">
            Choisis le compte Mobile Money auquel tu vas envoyer le paiement.
          </p>

          <div className="mt-4 grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => setPaymentProvider('WAVE')}
              className={`rounded-xl border p-4 text-left transition ${
                paymentProvider === 'WAVE'
                  ? 'border-[#D97945] bg-[#FFF8F5]'
                  : 'border-[#EAE7E0] bg-white'
              }`}
            >
              <span className="block font-bold">Wave</span>
              <span className="mt-1 block text-xs text-[#77746E]">
                Paiement Wave
              </span>
            </button>

            <button
              type="button"
              onClick={() => setPaymentProvider('ORANGE_MONEY')}
              className={`rounded-xl border p-4 text-left transition ${
                paymentProvider === 'ORANGE_MONEY'
                  ? 'border-[#D97945] bg-[#FFF8F5]'
                  : 'border-[#EAE7E0] bg-white'
              }`}
            >
              <span className="block font-bold">Orange Money</span>
              <span className="mt-1 block text-xs text-[#77746E]">
                Paiement Orange Money
              </span>
            </button>
          </div>
        </section>
      )}

      {selectedProducts.length > 0 && (
        <section className="sticky bottom-4 mt-5 rounded-2xl border border-[#EAE7E0] bg-white p-5 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="text-sm text-[#77746E]">Articles</span>
            <span className="text-sm font-semibold">{itemCount}</span>
          </div>

          <div className="mt-3 flex items-center justify-between">
            <span className="text-sm text-[#77746E]">Sous-total</span>
            <span className="font-semibold">{formatPrice(subtotal)}</span>
          </div>

          <div className="mt-2 flex items-center justify-between">
            <span className="text-sm text-[#77746E]">Livraison</span>
            <span className="font-semibold">{formatPrice(deliveryFee)}</span>
          </div>

          <div className="my-4 border-t border-[#F0EDE8]" />

          <div className="flex items-center justify-between">
            <span className="font-bold">Total</span>
            <span className="text-xl font-bold text-[#D97945]">
              {formatPrice(total)}
            </span>
          </div>

          {orderError && (
            <p className="mt-4 rounded-xl bg-red-50 px-3 py-3 text-sm text-red-700">
              {orderError}
            </p>
          )}

          <button
            type="button"
            onClick={handleOrder}
            disabled={creating || closed || !selectedShop}
            className="mt-5 w-full rounded-xl bg-[#D97945] px-5 py-3.5 text-sm font-bold text-white transition hover:bg-[#C96836] disabled:cursor-not-allowed disabled:bg-[#D8D5CF]"
          >
            {creating ? 'Enregistrement...' : 'Confirmer ma commande'}
          </button>

          <p className="mt-3 text-center text-xs leading-5 text-[#99958D]">
            Le paiement se fera directement auprÃ¨s du livreur.
          </p>
        </section>
      )}
    </main>
  )
}
