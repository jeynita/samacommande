import PayLogo from '../components/PayLogo'
import FeedbackForm from '../components/FeedbackForm'
import OrderSteps from '../components/OrderSteps'
import { useEffect, useState } from 'react'
import { cancelOrder, getMyOrders } from '../api'
import Icon from '../components/Icon'
import { formatPrice } from '../lib/format'

const statusLabels = {
  PENDING_PAYMENT: 'En attente de paiement',
  PAID: 'Payée',
  DELIVERING: 'En livraison',
  DELIVERED: 'Livrée',
  CANCELLED: 'Annulée',
}

export default function MyOrders({ refreshKey }) {
  const [allOrders, setOrders] = useState([])
  const orders = allOrders.filter((order) => !['DELIVERED', 'CANCELLED'].includes(order.status))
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
        if (active) setError(err.message || 'Impossible de charger les commandes.')
      } finally {
        if (active) setLoading(false)
      }
    }

    loadOrders()
    return () => { active = false }
  }, [refreshKey])

  async function cancel(orderId) {
    if (!window.confirm('Annuler la commande ? Ne le fais pas si tu as déjà payé.')) return
    try {
      const updated = await cancelOrder(orderId)
      setOrders((current) => current.map((order) => order.id === orderId ? updated : order))
    } catch (err) {
      window.alert(err.message)
    }
  }

  return (
    <main className="mx-auto min-h-[70vh] max-w-3xl px-4 pb-10 pt-8 sm:px-8">
      <div className="mb-7">
        <h1 className="mt-1 text-2xl font-bold tracking-tight">Mes commandes</h1>
      </div>

      {loading ? (
        <div className="animate-pulse rounded-3xl bg-white p-8 text-sm text-[#6F6682]">
          Chargement de tes commandes...
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-[#F0D9CF] bg-white p-6 text-center">
          <p className="font-semibold">Impossible de charger tes commandes.</p>
          <p className="mt-2 text-sm text-[#6F6682]">{error}</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-3xl border border-[#F1E6F0] bg-white px-6 py-12 text-center">
          <Icon name="bag" className="mx-auto size-10 text-brand" />
          <h2 className="mt-4 font-bold">Pas encore de commande</h2>
          <p className="mt-2 text-sm text-[#6F6682]">
            Tes prochaines commandes apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="grid gap-4">
          {orders.map((order) => (
            <article key={order.id} className="overflow-hidden bg-white">
              <div className={`p-5 ${order.status === 'PENDING_PAYMENT' ? 'bg-[#FFC542] text-[#24163F]' : 'bg-[#24163F] text-white'}`}>
                <p className="text-sm font-bold">{statusLabels[order.status] || order.status}</p>
                <div className="mt-1 flex items-end justify-between gap-3">
                  <h2 className="min-w-0 break-words text-2xl font-extrabold leading-tight">{order.shopName}</h2>
                  <p className="shrink-0 text-2xl font-extrabold">{formatPrice(order.total)}</p>
                </div>
              </div>

              <div className="p-5">
                <OrderSteps status={order.status} />

                {order.status === 'PENDING_PAYMENT' && (
                  <div className="mt-4 rounded-2xl bg-[#F6F4FA] p-4 text-center">
                    <PayLogo method={order.paymentProvider} className="h-7" />
                    <p className="mt-1 select-all text-2xl font-bold tracking-wide">{order.paymentNumber || 'voir avec le livreur'}</p>
                  </div>
                )}

                <ul className="mt-4 space-y-2 text-sm">
                  {order.items?.map((item) => (
                    <li key={item.productId} className="flex justify-between gap-3">
                      <span>{item.quantity} × {item.productName}</span>
                      <span className="font-semibold">{formatPrice(item.subtotal)}</span>
                    </li>
                  ))}
                  <li className="flex justify-between gap-3 text-[#6F6682]">
                    <span>Livraison</span>
                    <span>{formatPrice(order.deliveryFee)}</span>
                  </li>
                </ul>

                <p className="mt-4 border-t border-dashed border-[#DCD5E6] pt-3 text-sm text-[#6F6682]">
                  Livreur : {order.courierFirstName || 'À confirmer'}. Livraison en chambre {order.deliveryRoom}{order.deliveryPavilion}.
                </p>

                {['PAID', 'DELIVERING'].includes(order.status) && order.paymentNumber && (
                  <a href={`tel:${order.paymentNumber.replace(/\s/g, '')}`}
                    className="mt-4 block w-full rounded-2xl bg-brand py-3.5 text-center text-sm font-bold text-white">
                    Appeler le livreur
                  </a>
                )}
                {order.status === 'PENDING_PAYMENT' && (
                  <button type="button" onClick={() => cancel(order.id)}
                    className="mt-3 min-h-11 w-full text-sm font-semibold text-red-700 underline">
                    Annuler la commande
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      <FeedbackForm />
    </main>
  )
}