import { useEffect, useState } from 'react'
import { getMyOrders } from '../api'
import { formatPrice } from '../lib/format'

export default function PendingPayment({ onOpen }) {
  const [pending, setPending] = useState([])

  useEffect(() => {
    let active = true
    getMyOrders()
      .then((orders) => {
        if (active) setPending(orders.filter((o) => o.status === 'PENDING_PAYMENT'))
      })
      .catch(() => {})
    return () => { active = false }
  }, [])

  if (!pending.length) return null
  const order = pending[0]

  return (
    <section className="mb-6 rounded-3xl border-2 border-brand bg-white p-5">
      <p className="text-sm font-semibold text-brand">{'Paiement en attente'}</p>
      <p className="mt-1 text-lg font-bold">{`${order.shopName} \u00b7 ${formatPrice(order.total)}`}</p>
      <p className="mt-2 text-sm">
        {order.paymentProvider === 'WAVE' ? 'Wave' : 'Orange Money'} : <strong className="select-all text-lg">{order.paymentNumber || 'voir avec le livreur'}</strong>
      </p>
      <p className="mt-1 text-sm text-[#77746E]">{'D\u00e9j\u00e0 pay\u00e9 ? Le livreur doit encore confirmer.'}</p>
      <button type="button" onClick={onOpen}
        className="mt-3 w-full rounded-2xl bg-[#24163F] py-3.5 text-sm font-bold text-white">
        {pending.length > 1 ? `Voir mes ${pending.length} commandes` : 'Voir ma commande'}
      </button>
    </section>
  )
}