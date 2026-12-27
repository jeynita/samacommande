import { useMinutesLeft } from '../hooks/useMinutesLeft'
import { formatPrice } from '../lib/format'

function closingParts(closesAt, left) {
  if (left < 60) return [`${left} min`, 'pour commander']

  const date = new Date(closesAt)
  const time = date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })
  const tomorrow = new Date()
  tomorrow.setDate(tomorrow.getDate() + 1)

  if (date.toDateString() === new Date().toDateString()) return [time, "aujourd'hui"]
  if (date.toDateString() === tomorrow.toDateString()) return [time, 'demain']
  return [time, date.toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' })]
}

export default function TripCard({ trip, onOrder }) {
  const left = useMinutesLeft(trip.closesAt)
  const closed = trip.status !== 'OPEN' || left === 0
  const urgent = !closed && left <= 30

  const [time, day] = closed ? ['Fermé', ''] : closingParts(trip.closesAt, left)

  return (
    <article className="ticket flex overflow-hidden bg-white">
      <div className={`ticket-stub ${urgent ? 'bg-brand text-white' : 'bg-[#24163F] text-white'}`}>
        {!closed && <span className="text-xs text-white/80">Ferme</span>}
        <span className="text-2xl font-extrabold leading-tight text-[#FFC542]">{time}</span>
        <span className="text-xs text-white/80">{day}</span>
      </div>

      <div className="min-w-0 flex-1 p-4">
        <h3 className="truncate text-lg font-bold">{trip.courierFirstName}</h3>
        <p className="mt-1 text-sm leading-5 text-[#6F6682]">{trip.shops.join(', ')}</p>
        <p className="mt-2 text-sm font-bold">{`Livraison ${formatPrice(trip.deliveryFee)}`}</p>
        <button
          type="button"
          disabled={closed}
          onClick={() => onOrder(trip)}
          className="mt-3 min-h-11 w-full rounded-2xl bg-brand text-sm font-bold text-white disabled:cursor-not-allowed disabled:bg-[#D8D5CF]"
        >
          {closed ? 'Indisponible' : 'Commander'}
        </button>
      </div>
    </article>
  )
}
