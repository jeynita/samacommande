import { useEffect, useState } from 'react'
import { getMyOrders } from '../api'
import { formatPrice } from '../lib/format'

const STATUS = {
  PENDING_PAYMENT: 'En attente de paiement',
  PAID: 'PayÃ©e',
  DELIVERING: 'En livraison',
  DELIVERED: 'LivrÃ©e',
  CANCELLED: 'AnnulÃ©e',
}

export default function MyOrders({ refreshKey = 0 }) {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadOrders() {
      try {
        setLoading(true)
        setError('')
        const data = await getMyOrders()
        if (active) setOrders(data)
      } catch (err) {
        if (active) setError(err.message || 'Impossible de charger tes commandes.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadOrders()
    return () => { active = false }
  }, [refreshKey])

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 sm:px-8 lg:px-10">
      <section className="mb-8">
        <p className="text-sm text-[#89857D]">Ton espace</p>
        <h1 className="mt-1 text-2xl font-bold sm:text-3xl">
          Mes commandes
        </h1>
        <p className="mt-2 text-sm text-[#77746E]">
          Retrouve ici toutes tes commandes.
        </p>
      </section>

      {loading ? (
        <p className="py-16 text-center text-sm text-[#89857D]">
          Chargement de tes commandes...
        </p>
      ) : error ? (
        <div className="rounded-2xl border border-[#EAE7E0] bg-white p-6 text-center">
          <p className="font-semibold">Impossible de charger tes commandes.</p>
          <p className="mt-2 text-sm text-[#89857D]">{error}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-[#EAE7E0] bg-white px-5 py-14 text-center">
          <h2 className="font-semibold">Aucune commande pour le moment</h2>
          <p className="mt-2 text-sm text-[#89857D]">
            Tes prochaines commandes apparaÃ®tront ici.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <article
              key={order.id}
              className="rounded-2xl border border-[#EAE7E0] bg-white p-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#89857D]">
                    Commande #{order.id}
                  </p>
                  <h2 className="mt-1 text-lg font-bold">
                    {order.shopName}
                  </h2>
                </div>

                <span className="rounded-full bg-[#F5F3EF] px-3 py-1.5 text-xs font-semibold text-[#77746E]">
                  {STATUS[order.status] || order.status}
                </span>
              </div>

              <div className="mt-4 space-y-2 border-t border-[#F0EDE8] pt-4">
                {order.items?.map((item) => (
                  <div
                    key={item.productId}
                    className="flex justify-between gap-3 text-sm"
                  >
                    <span className="text-[#77746E]">
                      {item.quantity} Ã— {item.productName}
                    </span>
                    <span className="font-medium">
                      {formatPrice(item.subtotal)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-4 border-t border-[#F0EDE8] pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-[#77746E]">Livreur</span>
                  <span className="font-medium">{order.courierFirstName}</span>
                </div>

                <div className="mt-2 flex justify-between text-sm">
                  <span className="text-[#77746E]">Livraison Ã </span>
                  <span className="font-medium">
                    Chambre {order.deliveryRoom}{order.deliveryPavilion}
                  </span>
                </div>

                <div className="mt-2 flex justify-between text-sm">
                  <span className="text-[#77746E]">Frais de livraison</span>
                  <span className="font-medium">
                    {formatPrice(order.deliveryFee)}
                  </span>
                </div>

                <div className="mt-4 rounded-xl bg-[#F8F6F1] p-4">
                  <p className="text-sm font-semibold">Paiement</p>
                  <div className="mt-2 flex justify-between gap-3 text-sm">
                    <span className="text-[#77746E]">Moyen</span>
                    <span className="font-medium">
                      {order.paymentProvider === 'ORANGE_MONEY' ? 'Orange Money' : 'Wave'}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between gap-3 text-sm">
                    <span className="text-[#77746E]">Numéro du livreur</span>
                    <span className="font-semibold">{order.paymentNumber}</span>
                  </div>
                  {order.status === 'PENDING_PAYMENT' && (
                    <p className="mt-3 text-xs leading-5 text-[#77746E]">
                      Effectue le transfert du montant total. Le paiement sera confirmé par le livreur après vérification.
                    </p>
                  )}
                </div>

                <div className="mt-4 flex justify-between border-t border-[#F0EDE8] pt-4">
                  <span className="font-bold">Total</span>
                  <span className="text-lg font-bold text-[#D97945]">
                    {formatPrice(order.total)}
                  </span>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  )
}
