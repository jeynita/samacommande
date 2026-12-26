import { useState } from 'react'

export default function ProductPhoto({ id, name }) {
  const [noPhoto, setNoPhoto] = useState(false)

  return (
    <span className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl bg-brand/10 text-2xl font-extrabold text-brand">
      {noPhoto ? name.charAt(0).toUpperCase() : (
        <img src={`/api/photos/product/${id}`} alt="" loading="lazy"
          onError={() => setNoPhoto(true)} className="h-full w-full object-cover" />
      )}
    </span>
  )
}