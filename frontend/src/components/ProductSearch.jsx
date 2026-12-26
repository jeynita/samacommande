import { useState } from 'react'
import { getProducts } from '../api'
import { formatPrice } from '../lib/format'

const clean = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function ProductSearch({ shops, onSelect }) {
  const [query, setQuery] = useState('')
  const [items, setItems] = useState(null)
  const [loading, setLoading] = useState(false)

  async function load() {
    if (items || loading || !shops.length) return
    setLoading(true)
    const lists = await Promise.all(shops.map((shop) =>
      getProducts(shop.id)
        .then((data) => data.map((product) => ({ product, shop })))
        .catch(() => [])
    ))
    setItems(lists.flat())
    setLoading(false)
  }

  const term = clean(query.trim())
  const results = term && items
    ? items.filter(({ product, shop }) => clean(`${product.name} ${shop.name}`).includes(term)).slice(0, 8)
    : []

  return (
    <div className="mb-8">
      <input
        type="search"
        value={query}
        onFocus={load}
        onChange={(e) => { setQuery(e.target.value); load() }}
        aria-label="Chercher un plat"
        placeholder={'Chercher un plat\u2026'}
        className="min-h-14 w-full rounded-2xl bg-white px-5 text-base shadow-sm"
      />

      {term && (
        <ul className="mt-2 overflow-hidden rounded-2xl bg-white shadow-lg">
          {!items && <li className="p-4 text-sm">Recherche...</li>}
          {items && !results.length && <li className="p-4 text-sm">Aucun plat ne correspond.</li>}
          {results.map(({ product, shop }) => (
            <li key={product.id}>
              <button type="button" onClick={() => onSelect(shop)}
                className="flex min-h-14 w-full items-center justify-between gap-3 px-4 py-2 text-left">
                <span className="min-w-0">
                  <span className="block truncate font-bold">{product.name}</span>
                  <span className="block text-sm text-[#6F6682]">{shop.name}</span>
                </span>
                <span className="shrink-0 font-bold text-brand">{formatPrice(product.price)}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}