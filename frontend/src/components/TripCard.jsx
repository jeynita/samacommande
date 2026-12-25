import { useMinutesLeft } from '../hooks/useMinutesLeft'
import { formatPrice } from '../lib/format'

export default function TripCard({ trip, onOrder }) {
  const left = useMinutesLeft(trip.closesAt)
  const closed = trip.status !== 'OPEN' || left === 0
  const urgent = left > 0 && left <= 10

  return (
    <article className="rounded-3xl border border-[#EAE7E0] bg-white p-5 transition hover:border-[#E8B28E]">
      <div className="flex items-start gap-3">
        <div className="grid size-11 shrink-0 place-items-center rounded-full bg-[#F8E9DD] font-bold text-[#B96837]">
          {trip.courierFirstName?.[0]?.toUpperCase() || '?'}
        </div>

        <div className="min-w-0 flex-1">
          <p className="font-bold">
            {trip.courierFirstName} part en course
          </p>
          <p className="mt-1 text-sm text-[#77746E]">
            {trip.shops.join(' · ')}
          </p>
        </div>

        <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
          closed
            ? 'bg-[#F0EFEC] text-[#77746E]'
            : urgent
              ? 'bg-[#FFF0E6] text-[#B96837]'
              : 'bg-[#EDF4ED] text-[#527B55]'
        }`}>
          {closed ? 'Fermé' : `${left} min`}
        </span>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#F0EEE9] pt-4">
        <div>
          <p className="text-xs text-[#89857D]">Livraison</p>
          <p className="mt-1 font-bold">{formatPrice(trip.deliveryFee)}</p>
        </div>

        <button
          type="button"
          disabled={closed}
          onClick={() => onOrder(trip)}
          className="rounded-xl bg-[#D97945] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#C96836] disabled:cursor-not-allowed disabled:bg-[#D8D5CF]"
        >
          Voir le trajet
        </button>
      </div>
    </article>
  )
}