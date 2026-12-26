import { useState } from 'react'
import { getProducts, getShops, uploadPhoto } from '../api'

async function toJpeg(file, width, height) {
  const image = await createImageBitmap(file)
  const scale = Math.max(width / image.width, height / image.height)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').drawImage(image, (width - image.width * scale) / 2,
    (height - image.height * scale) / 2, image.width * scale, image.height * scale)
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8))
}

function Row({ kind, item }) {
  const [version, setVersion] = useState(0)
  const [missing, setMissing] = useState(false)
  const [message, setMessage] = useState('')

  async function choose(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    try {
      setMessage('Envoi...')
      const photo = await toJpeg(file, 800, kind === 'shop' ? 600 : 800)
      await uploadPhoto(kind, item.id, photo)
      setMissing(false)
      setVersion(Date.now())
      setMessage('Photo enregistr\u00e9e')
    } catch (err) {
      setMessage(err.message || 'Image illisible')
    }
  }

  return (
    <label className="flex min-h-16 cursor-pointer items-center gap-3 py-2">
      <span className="grid size-14 shrink-0 place-items-center overflow-hidden rounded-2xl bg-brand/10 text-xl font-bold text-brand">
        {missing ? '+' : (
          <img src={`/api/photos/${kind}/${item.id}?v=${version}`} alt=""
            onError={() => setMissing(true)} className="h-full w-full object-cover" />
        )}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{item.name}</span>
        <span role="status" className="block text-sm text-[#6F6682]">{message || 'Choisir une photo'}</span>
      </span>
      <input type="file" accept="image/*" onChange={choose} className="sr-only" />
    </label>
  )
}

export default function AdminPhotos() {
  const [shops, setShops] = useState(null)
  const [products, setProducts] = useState({})
  const [error, setError] = useState('')

  const open = () => getShops().then(setShops).catch((err) => setError(err.message))
  const show = (id) => getProducts(id)
    .then((list) => setProducts((old) => ({ ...old, [id]: list })))
    .catch((err) => setError(err.message))

  return (
    <section className="mb-8 rounded-3xl bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold">Photos</h2>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {!shops && (
        <button type="button" onClick={open} className="min-h-11 text-sm font-bold text-brand underline">
          {'G\u00e9rer les photos'}
        </button>
      )}
      {shops?.map((shop) => (
        <div key={shop.id} className="border-b border-[#F1E6F0] py-2">
          <Row kind="shop" item={shop} />
          {products[shop.id] ? (
            <div className="pl-6">
              {products[shop.id].map((p) => <Row key={p.id} kind="product" item={p} />)}
            </div>
          ) : (
            <button type="button" onClick={() => show(shop.id)} className="min-h-11 text-sm font-semibold underline">
              Voir les produits
            </button>
          )}
        </div>
      ))}
    </section>
  )
}