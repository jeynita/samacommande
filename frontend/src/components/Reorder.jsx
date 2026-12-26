import { useEffect, useState } from 'react'
import { getMyOrders } from '../api'

const DONE = ['PAID', 'DELIVERING', 'DELIVERED']

export default function Reorder({ shops, onReorder }) {
  const [order, setOrder] = useState(null)

  useEffect(() => {
    let active = true
    getMyOrders()
      .then((list) => { if (active) setOrder(list.find((o) => DONE.includes(o.status)) || null) })
      .catch(() => {})
    return () => { active = false }
  }, [])

  const shop = order && shops.find((s) => s.id === order.shopId)
  if (!shop) return null

  const summary = order.items.map((i) => `${i.quantity} \u00d7 ${i.productName}`).join(', ')
  const quantities = Object.fromEntries(order.items.map((i) => [i.productId, i.quantity]))

  return (
    <button type="button" onClick={() => onReorder(shop, quantities)}
      className="mb-6 flex w-full items-center gap-4 rounded-3xl bg-white p-4 text-left shadow-lg shadow-[#24163F]/10">
      <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand text-2xl text-white">
        {'\u21bb'}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-bold">Recommander</span>
        <span className="block truncate text-sm text-[#6F6682]">{`${summary} \u00b7 ${shop.name}`}</span>
      </span>
    </button>
  )
}