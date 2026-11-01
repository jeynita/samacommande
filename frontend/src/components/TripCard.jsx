import { useMinutesLeft } from '../hooks/useMinutesLeft'
import { formatPrice } from '../lib/format'

export default function TripCard({ trip, onOrder }) {
  const left = useMinutesLeft(trip.closesAt)
  const full = trip.orders >= trip.maxOrders
  const closed = left === 0 || full
  const urgent = left > 0 && left <= 10

  return (
    <article data-reveal className="grid gap-3 rounded-3xl bg-white p-4 shadow-sm ring-1 ring-ink/5">
      <div className="flex items-center gap-3">
        <div className="grid size-12 place-items-center rounded-full bg-gradient-to-br from-brand to-sun text-lg font-extrabold text-white">
          {trip.courier[0]}
        </div>
        <div className="min-w-0 flex-1">
          <p className="font-extrabold leading-tight">{trip.courier} part en course</p>
          <p className="truncate text-sm text-ink/60">🛍️ {trip.shops.join(' · ')}</p>
        </div>
        <span
          className={`shrink-0 rounded-full px-3 py-1 text-xs font-extrabold ${
            closed ? 'bg-ink/10 text-ink/50' : urgent ? 'bg-red-100 text-red-600' : 'bg-sun/40'
          }`}
        >
          {closed ? 'Fermé' : `⏱ ${left} min`}
        </span>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-ink/60">
          {trip.orders}/{trip.maxOrders} commandes · livraison {formatPrice(trip.fee)}
        </span>
        <button
          disabled={closed}
          onClick={() => onOrder(trip)}
          className="h-10 rounded-xl bg-brand px-4 font-bold text-white transition active:scale-95 disabled:bg-ink/15 disabled:text-ink/40"
        >
          Commander
        </button>
      </div>
    </article>
  )
}