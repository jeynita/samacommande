export default function ShopCard({ shop, openTrips, onSelect }) {
  const info = openTrips === null
    ? 'Voir les produits'
    : openTrips > 0
      ? `${openTrips} trajet${openTrips > 1 ? 's' : ''} ouvert${openTrips > 1 ? 's' : ''}`
      : 'Aucun trajet'

  return (
    <button
      type="button"
      onClick={onSelect}
      className="js-shop-card w-44 shrink-0 snap-start rounded-3xl border border-[#EAE7E0] bg-white p-4 text-left shadow-sm transition hover:border-brand/50 focus-visible:outline-2 focus-visible:outline-brand active:scale-[0.98] motion-reduce:transition-none sm:w-auto"
    >
      <span aria-hidden="true" className="grid h-20 place-items-center rounded-2xl bg-brand/10 text-3xl font-extrabold text-brand">
        {shop.name.charAt(0).toUpperCase()}
      </span>
      <span className="mt-3 block truncate text-base font-bold">{shop.name}</span>
      <span className={`block text-sm ${openTrips > 0 ? 'font-semibold text-[#3F6B43]' : 'text-[#77746E]'}`}>
        {info}
      </span>
    </button>
  )
}