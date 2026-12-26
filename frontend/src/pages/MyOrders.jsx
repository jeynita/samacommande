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
            <article key={order.id} className="rounded-3xl border border-[#F1E6F0] bg-white p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs text-[#6F6682]">Commande #{order.id}</p>
                  <h2 className="mt-1 font-bold">{order.shopName}</h2>
                </div>
                <span className="rounded-full bg-[#F8EFE7] px-3 py-1.5 text-xs font-semibold text-[#A9663F]">
                  {statusLabels[order.status] || order.status}
                </span>
              </div>

              <div className="my-4 space-y-2 border-y border-[#F0EEE9] py-4">
                {order.items?.map((item) => (
                  <div key={item.productId} className="flex justify-between gap-3 text-sm">
                    <span className="text-[#625F58]">
                      {item.quantity} × {item.productName}
                    </span>
                    <span className="font-medium">{formatPrice(item.subtotal)}</span>
                  </div>
                ))}
              </div>

              <div className="flex justify-between text-sm text-[#6F6682]">
                <span>Livraison</span>
                <span>{formatPrice(order.deliveryFee)}</span>
              </div>
              <div className="mt-3 flex justify-between font-bold">
                <span>Total</span>
                <span className="text-[#C16D3D]">{formatPrice(order.total)}</span>
              </div>
              <p className="mt-3 text-xs text-[#6F6682]">
                Livreur : {order.courierFirstName || 'À confirmer'} · Chambre {order.deliveryRoom}{order.deliveryPavilion}
              </p>
              <OrderSteps status={order.status} />
              {['PAID', 'DELIVERING'].includes(order.status) && order.paymentNumber && (
                <a href={`tel:${order.paymentNumber.replace(/\s/g, '')}`}
                  className="mt-4 block w-full rounded-2xl border border-[#EAE7E0] py-3 text-center text-sm font-bold">
                  Appeler le livreur
                </a>
              )}
              {order.status === 'PENDING_PAYMENT' && (
                <p className="mt-4 rounded-2xl bg-[#F6F4FA] p-4 text-sm">
                  {order.paymentProvider === 'WAVE' ? 'Wave' : 'Orange Money'} :{' '}
                  <strong className="select-all text-lg">{order.paymentNumber || 'voir avec le livreur'}</strong>
                </p>
              )}
              {order.status === 'PENDING_PAYMENT' && (
                <button type="button" onClick={() => cancel(order.id)}
                  className="mt-4 w-full rounded-xl border border-[#F1E6F0] px-4 py-3 text-sm font-semibold text-red-700">
                  Annuler la commande
                </button>
              )}
            </article>
          ))}
        </div>
      )}
      <FeedbackForm />
    </main>
  )
}