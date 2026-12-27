import { useEffect, useState } from 'react'
import { confirmOrderPayment, getCourierOrders, markDelivered, cancelOrder } from '../api'

import { formatPrice } from '../lib/format'

const PAYMENT_LABELS = {
  WAVE: 'Wave',
  ORANGE_MONEY: 'Orange Money',
}

export default function CourierOrders() {
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [processing, setProcessing] = useState(null)
  const [error, setError] = useState('')

  async function loadOrders() {
    try {
      setError('')
      const data = await getCourierOrders()
      setOrders(data)
    } catch (err) {
      setError(err.message || 'Impossible de charger les commandes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders()
  }, [])

  async function handleConfirm(orderId) {
    const confirmed = window.confirm(
      'As-tu vérifié dans ton application Wave ou Orange Money que le paiement est bien reçu ?'
    )

    if (!confirmed) return

    try {
      setProcessing(orderId)
      setError('')
      const updatedOrder = await confirmOrderPayment(orderId)

      setOrders((current) =>
        current.map((order) =>
          order.id === orderId ? updatedOrder : order
        )
      )
    } catch (err) {
      setError(err.message || 'Impossible de confirmer le paiement.')
    } finally {
      setProcessing(null)
    }
  }

  async function advance(orderId, action) {
    try {
      setProcessing(orderId)
      setError('')
      const updated = await action(orderId)
      setOrders((current) => current.map((order) => order.id === orderId ? updated : order))
    } catch (err) {
      setError(err.message)
    } finally {
      setProcessing(null)
    }
  }

  return (
    <section className="mb-8">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <h2 className="mt-1 text-xl font-bold text-[#24163F]">
            Mes commandes
          </h2>
        </div>

        <button
          type="button"
          onClick={loadOrders}
          className="rounded-xl border border-[#F1E6F0] px-3 py-2 text-sm font-semibold text-[#5F5A50] transition hover:bg-[#FFFAF6]"
        >
          Actualiser
        </button>
      </div>

      {error && (
        <p className="mb-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </p>
      )}

      {loading ? (
        <p className="py-6 text-center text-sm text-[#6F6682]">
          Chargement des commandes...
        </p>
      ) : !orders.some((o) => !['DELIVERED', 'CANCELLED'].includes(o.status)) ? (
        <div className="rounded-2xl bg-[#FFFAF6] px-4 py-8 text-center">
          <p className="font-semibold text-[#454239]">
            Aucune commande pour le moment
          </p>
          <p className="mt-1 text-sm text-[#6F6682]">
            Les commandes de tes trajets apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status)).map((order) => {
            const pending = order.status === 'PENDING_PAYMENT'
            const paid = order.status === 'PAID'

            return (
              <article key={order.id} className="overflow-hidden bg-white">
                <div className={`p-4 ${pending ? 'bg-[#FFC542] text-[#24163F]' : 'bg-[#24163F] text-white'}`}>
                  <p className="text-sm font-bold">
                    {{ PENDING_PAYMENT: 'Paiement attendu', PAID: 'Payée, à livrer', DELIVERING: 'En livraison' }[order.status] || order.status}
                  </p>
                  <div className="mt-1 flex items-end justify-between gap-3">
                    <h3 className="text-2xl font-extrabold">Chambre {order.deliveryRoom}{order.deliveryPavilion}</h3>
                    <p className="shrink-0 text-2xl font-extrabold">{formatPrice(order.total)}</p>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="min-w-0 truncate font-bold">{order.studentName}</span>
                    <a href={`tel:${order.studentPhone}`} className="shrink-0 rounded-full bg-brand/10 px-4 py-2.5 text-sm font-bold text-[#B93606]">
                      {order.studentPhone}
                    </a>
                  </div>

                  <p className="mt-3 text-sm font-semibold text-[#6F6682]">{order.shopName}, commande #{order.id}</p>
                  <ul className="mt-2 space-y-1">
                    {(order.items || []).map((item) => (
                      <li key={item.productId} className="flex justify-between gap-3 text-sm">
                        <span className="font-semibold">{item.quantity} × {item.productName}</span>
                        <span>{formatPrice(item.subtotal)}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-3 border-t border-dashed border-[#DCD5E6] pt-3 text-sm text-[#6F6682]">
                    Paiement par {PAYMENT_LABELS[order.paymentProvider] || order.paymentProvider}
                  </p>

                {pending && (
                  <button
                    type="button"
                    disabled={processing === order.id}
                    onClick={() => handleConfirm(order.id)}
                    className="mt-4 w-full rounded-2xl bg-[#24163F] px-4 py-3.5 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {processing === order.id
                      ? 'Confirmation...'
                      : 'Confirmer le paiement reçu'}
                  </button>
                )}
                {pending && (
                  <button
                    type="button"
                    disabled={processing === order.id}
                    onClick={() => window.confirm('Annuler cette commande ? V\u00e9rifie d\u2019abord que tu n\u2019as rien re\u00e7u.') && advance(order.id, cancelOrder)}
                    className="mt-2 w-full min-h-11 px-4 underline text-sm font-semibold text-red-700 disabled:opacity-50"
                  >
                    {'Annuler (non pay\u00e9e)'}
                  </button>
                )}
                {(paid || order.status === 'DELIVERING') && (
                  <button
                    type="button"
                    disabled={processing === order.id}
                    onClick={() => advance(order.id, markDelivered)}
                    className="mt-4 w-full rounded-xl bg-brand px-4 py-3 text-sm font-semibold text-white disabled:opacity-50"
                  >
                    {'Marquer comme livrée'}
                  </button>
                )}
                </div>
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
