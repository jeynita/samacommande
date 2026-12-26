import { useEffect, useState } from 'react'
import { confirmOrderPayment, getCourierOrders, markDelivered, cancelOrder } from '../api'

const formatPrice = (amount) =>
  `${new Intl.NumberFormat('fr-FR').format(amount)} FCFA`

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
    <section className="mb-8 rounded-3xl border border-[#F1E6F0] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#A19A8E]">
            Activité
          </p>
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
        <p className="py-6 text-center text-sm text-[#89857D]">
          Chargement des commandes...
        </p>
      ) : !orders.some((o) => !['DELIVERED', 'CANCELLED'].includes(o.status)) ? (
        <div className="rounded-2xl bg-[#FFFAF6] px-4 py-8 text-center">
          <p className="font-semibold text-[#454239]">
            Aucune commande pour le moment
          </p>
          <p className="mt-1 text-sm text-[#89857D]">
            Les commandes de tes trajets apparaîtront ici.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.filter((o) => !['DELIVERED', 'CANCELLED'].includes(o.status)).map((order) => {
            const pending = order.status === 'PENDING_PAYMENT'
            const paid = order.status === 'PAID'

            return (
              <article
                key={order.id}
                className="rounded-2xl border border-[#EEECE6] p-4"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="font-bold text-[#24163F]">
                      {order.shopName}
                    </h3>
                    <p className="mt-1 text-xs text-[#89857D]">
                      Commande #{order.id}
                    </p>
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-semibold ${
                      paid
                        ? 'bg-emerald-50 text-emerald-700'
                        : pending
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-[#F1F0EC] text-[#68645B]'
                    }`}
                  >
                    {{ PENDING_PAYMENT: 'Paiement attendu', PAID: 'Payée', DELIVERING: 'En livraison', DELIVERED: 'Livrée', CANCELLED: 'Annulée' }[order.status] || order.status}
                  </span>
                </div>

                <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-[#FFFAF6] p-3">
                  <span className="min-w-0 truncate font-semibold text-[#24163F]">{order.studentName}</span>
                  <a href={`tel:${order.studentPhone}`} className="shrink-0 py-2 text-sm font-bold text-brand underline">
                    {order.studentPhone}
                  </a>
                </div>

                <div className="my-4 space-y-2">
                  {(order.items || []).map((item) => (
                    <div
                      key={item.productId}
                      className="flex justify-between gap-3 text-sm"
                    >
                      <span className="text-[#68645B]">
                        {item.quantity} × {item.productName}
                      </span>
                      <span className="font-medium text-[#454239]">
                        {formatPrice(item.subtotal)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between border-t border-dashed border-[#F1E6F0] pt-3">
                  <span className="text-sm font-semibold text-[#454239]">
                    Total à encaisser
                  </span>
                  <span className="font-bold text-[#24163F]">
                    {formatPrice(order.total)}
                  </span>
                </div>

                <div className="mt-4 rounded-xl bg-[#FFFAF6] p-3 text-sm">
                  <div className="flex justify-between gap-3">
                    <span className="text-[#89857D]">Paiement</span>
                    <span className="font-semibold text-[#454239]">
                      {PAYMENT_LABELS[order.paymentProvider] || order.paymentProvider}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between gap-3">
                    <span className="text-[#89857D]">Numéro</span>
                    <span className="font-semibold text-[#454239]">
                      {order.paymentNumber}
                    </span>
                  </div>
                  <div className="mt-2 flex justify-between gap-3">
                    <span className="text-[#89857D]">Livraison</span>
                    <span className="font-semibold text-[#454239]">
                      {order.deliveryRoom}, pavillon {order.deliveryPavilion}
                    </span>
                  </div>
                </div>

                {pending && (
                  <button
                    type="button"
                    disabled={processing === order.id}
                    onClick={() => handleConfirm(order.id)}
                    className="mt-4 w-full rounded-xl bg-[#24163F] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#403D35] disabled:cursor-not-allowed disabled:opacity-50"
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
                    onClick={() => window.confirm('Annuler cette commande ? Verifie d\u2019abord que tu n\u2019as rien recu.') && advance(order.id, cancelOrder)}
                    className="mt-2 w-full rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-700 disabled:opacity-50"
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
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
