import { useMinutesLeft } from '../hooks/useMinutesLeft'
import { formatPrice } from '../lib/format'

function closingLabel(closesAt, left) {
  if (left < 60) return `Ferme dans ${left} min`

  const date = new Date(closesAt)
  const time = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)

  if (date.toDateString() === new Date().toDateString()) return `Ferme \u00e0 ${time}`
  if (date.toDateString() === tomorrow.toDateString()) return `Ferme demain \u00e0 ${time}`

  const day = date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })
  return `Ferme ${day} \u00e0 ${time}`
}

export default function TripCard({ trip, onOrder }) {
  const left = useMinutesLeft(trip.closesAt)
  const closed = trip.status !== 'OPEN' || left === 0
  const urgent = !closed && left <= 30

  return (
    <article className="rounded-3xl border border-[#EAE7E0] bg-white p-5 shadow-sm">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <h3 className="text-lg font-bold">{trip.courierFirstName}</h3>
          <p className={`text-sm font-semibold ${urgent ? 'text-[#B4470F]' : 'text-[#77746E]'}`}>
            {closed ? 'Commandes ferm\u00e9es' : closingLabel(trip.closesAt, left)}
          </p>
        </div>
        <div className="shrink-0 text-right">
          <p className="text-lg font-bold">{formatPrice(trip.deliveryFee)}</p>
          <p className="text-xs text-[#77746E]">livraison</p>
        </div>
      </div>

      <p className="mt-4 text-sm leading-6 text-[#57544E]">{trip.shops.join(', ')}</p>

      <button
        type="button"
        disabled={closed}
        onClick={() => onOrder(trip)}
        className="mt-4 w-full rounded-2xl bg-brand py-3.5 text-sm font-bold text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:bg-[#D8D5CF] motion-reduce:transition-none"
      >
        {closed ? 'Indisponible' : 'Commander'}
      </button>
    </article>
  )
}