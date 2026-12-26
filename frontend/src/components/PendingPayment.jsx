import PayLogo from './PayLogo'
import { useEffect, useState } from 'react'
import { getMyOrders } from '../api'
import { formatPrice } from '../lib/format'

export default function PendingPayment({ onOpen }) {
  const [pending, setPending] = useState([])
  const [copied, setCopied] = useState(false)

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
  const method = order.paymentProvider === 'WAVE' ? 'Wave' : 'Orange Money'

  async function copy() {
    try {
      await navigator.clipboard.writeText(order.paymentNumber)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      setCopied(false)
    }
  }

  return (
    <section className="relative mb-6 overflow-hidden rounded-[28px] bg-[#24163F] p-5 text-white shadow-xl shadow-[#24163F]/25">
      <div aria-hidden="true" className="pointer-events-none absolute -right-10 -top-14 size-44 rounded-full bg-[#E2470F] opacity-60 blur-2xl" />
      <div className="relative">
        <p className="text-sm text-white/75">{`\u00c0 payer \u00b7 ${order.shopName}`}</p>
        <p className="text-4xl font-extrabold tracking-tight">{formatPrice(order.total)}</p>

        <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-white/10 p-3 pl-4">
          <div className="min-w-0">
            <PayLogo method={order.paymentProvider} className="h-6" />
            <p className="select-all text-xl font-bold tracking-wide">{order.paymentNumber || 'Voir avec le livreur'}</p>
          </div>
          {order.paymentNumber && (
            <button type="button" onClick={copy}
              className="min-h-11 shrink-0 rounded-xl bg-white px-4 text-sm font-bold text-[#24163F]">
              {copied ? 'Copi\u00e9 \u2713' : 'Copier'}
            </button>
          )}
        </div>

        <button type="button" onClick={onOpen}
          className="mt-2 flex min-h-11 w-full items-center justify-between text-sm font-semibold">
          <span>{pending.length > 1 ? `Mes ${pending.length} commandes` : 'Ma commande'}</span>
          <span aria-hidden="true">{'\u2192'}</span>
        </button>
      </div>
    </section>
  )
}