import { useState } from 'react'

export default function ShopCard({ shop, openTrips, onSelect }) {
  const [noPhoto, setNoPhoto] = useState(false)
  const open = openTrips > 0
  const info = openTrips === null
    ? 'Voir les produits'
    : open ? `${openTrips} trajet${openTrips > 1 ? 's' : ''} ouvert${openTrips > 1 ? 's' : ''}` : 'Aucun trajet'

  return (
    <button type="button" onClick={onSelect}
      className="js-shop-card w-60 shrink-0 snap-start overflow-hidden rounded-[28px] bg-white p-2 text-left shadow-lg shadow-[#24163F]/10 sm:w-auto">
      <span className="grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-[22px] bg-brand/10 text-5xl font-extrabold text-brand">
        {noPhoto ? shop.name.charAt(0).toUpperCase() : (
          <img src={`/api/photos/shop/${shop.id}`} alt="" loading="lazy"
            onError={() => setNoPhoto(true)} className="h-full w-full object-cover" />
        )}
      </span>
      <span className="block px-2 pb-2 pt-3">
        <span className="block truncate text-lg font-bold">{shop.name}</span>
        <span className={`block text-sm ${open ? 'font-semibold text-[#2F6B3D]' : 'text-[#6F6682]'}`}>{info}</span>
      </span>
    </button>
  )
}