import { useState } from 'react'

export default function ProductPhoto({ id, name, className = 'size-20 rounded-2xl text-2xl' }) {
  const [noPhoto, setNoPhoto] = useState(false)

  return (
    <span className={`grid shrink-0 place-items-center overflow-hidden bg-brand/10 font-extrabold text-brand ${className}`}>
      {noPhoto ? name.charAt(0).toUpperCase() : (
        <img src={`/api/photos/product/${id}`} alt="" loading="lazy"
          onError={() => setNoPhoto(true)} className="h-full w-full object-cover" />
      )}
    </span>
  )
}