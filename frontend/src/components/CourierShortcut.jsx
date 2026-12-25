import { useEffect, useState } from 'react'
import { getCourierOrders } from '../api'
import Icon from './Icon'

export default function CourierShortcut({ onOpen }) {
  const [orders, setOrders] = useState([])

  useEffect(() => {
    let active = true
    getCourierOrders()
      .then((data) => { if (active) setOrders(data) })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const toConfirm = orders.filter((o) => o.status === 'PENDING_PAYMENT').length
  const toDeliver = orders.filter((o) => ['PAID', 'DELIVERING'].includes(o.status)).length
  const total = toConfirm + toDeliver

  if (!total) return null

  const details = [
    toDeliver && `${toDeliver} \u00e0 livrer`,
    toConfirm && `${toConfirm} paiement${toConfirm > 1 ? 's' : ''} \u00e0 v\u00e9rifier`,
  ].filter(Boolean).join(' \u00b7 ')

  return (
    <button
      type="button"
      onClick={onOpen}
      className="group mb-5 flex w-full items-center gap-4 rounded-3xl border border-[#ECE8E0] bg-white p-4 text-left shadow-lg shadow-black/5 transition duration-200 hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand active:scale-[0.98] motion-reduce:transition-none"
    >
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand">
        <Icon name="bike" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">
          {`${total} commande${total > 1 ? 's' : ''} \u00e0 traiter`}
        </span>
        <span className="block text-sm text-[#77746E]">{details}</span>
      </span>
      <span
        aria-hidden="true"
        className="grid size-10 shrink-0 place-items-center rounded-full bg-[#252421] text-white transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
      >
        {'\u2192'}
      </span>
    </button>
  )
}