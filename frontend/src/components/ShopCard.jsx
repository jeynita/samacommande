import { useState } from 'react'

export default function ShopCard({ shop, openTrips, onSelect }) {
  const [noPhoto, setNoPhoto] = useState(false)
  const open = openTrips > 0
  const info = openTrips === null
    ? 'Voir les produits'
    : open ? `${openTrips} trajet${openTrips > 1 ? 's' : ''} ouvert${openTrips > 1 ? 's' : ''}` : 'Aucun trajet'

  return (
    <button type="button" onClick={onSelect}
      className="js-shop-card relative w-56 shrink-0 snap-start overflow-hidden text-left sm:w-auto">
      <span className="grid aspect-[3/4] w-full place-items-center overflow-hidden bg-brand/10 text-7xl font-extrabold text-brand">
        {noPhoto ? shop.name.charAt(0).toUpperCase() : (
          <img src={`/api/photos/shop/${shop.id}`} alt="" loading="lazy"
            onError={() => setNoPhoto(true)} className="h-full w-full object-cover" />
        )}
      </span>
      <span className="absolute inset-x-0 bottom-0 block bg-gradient-to-t from-[#160D29] via-[#160D29]/80 to-transparent px-4 pb-4 pt-14 text-white">
        <span className="block truncate text-xl font-bold">{shop.name}</span>
        <span className={`block text-sm ${open ? 'font-semibold text-[#FFC542]' : 'text-white/70'}`}>{info}</span>
      </span>
    </button>
  )
}