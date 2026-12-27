import { useState } from 'react'
import { getCatalog, saveProduct, saveShop, uploadPhoto } from '../api'
import { formatPrice } from '../lib/format'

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

const field = 'min-h-11 w-full min-w-0 bg-[#F6F4FA] px-3 text-base'
const link = 'min-h-11 shrink-0 px-1 text-sm font-semibold underline'
const actions = 'flex shrink-0 flex-col items-end'

function Photo({ kind, item, onError }) {
  const [version, setVersion] = useState(0)
  const [missing, setMissing] = useState(false)
  const [sending, setSending] = useState(false)

  async function choose(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return
    setSending(true)
    try {
      await uploadPhoto(kind, item.id, await toJpeg(file, 800, kind === 'shop' ? 600 : 800))
      setMissing(false)
      setVersion(Date.now())
      onError('')
    } catch (err) {
      onError(err.message || 'Image illisible')
    } finally {
      setSending(false)
    }
  }

  return (
    <label className="grid size-16 shrink-0 cursor-pointer place-items-center overflow-hidden rounded-2xl bg-brand/10 text-xl font-bold text-brand"
      aria-label={`Photo de ${item.name}`}>
      {sending ? '\u2026' : missing ? '+' : (
        <img src={`/api/photos/${kind}/${item.id}?v=${version}`} alt=""
          onError={() => setMissing(true)} className="h-full w-full object-cover" />
      )}
      <input type="file" accept="image/*" onChange={choose} className="sr-only" />
    </label>
  )
}

// Formulaire commun : boutique (nom) ou produit (nom + prix)
function Editor({ initial, withPrice, submitLabel, onSubmit, onCancel }) {
  const [name, setName] = useState(initial?.name ?? '')
  const [price, setPrice] = useState(initial?.price ?? '')
  const [busy, setBusy] = useState(false)

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    const ok = await onSubmit({ name: name.trim(), price: Number(price) })
    setBusy(false)
    if (ok && !initial) { setName(''); setPrice('') }
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-center gap-2 py-2">
      <input value={name} onChange={(e) => setName(e.target.value)} required maxLength="60"
        placeholder="Nom" aria-label="Nom" className={`${field} flex-1`} />
      {withPrice && (
        <input value={price} onChange={(e) => setPrice(e.target.value)} required type="number"
          inputMode="numeric" min="0" max="100000" placeholder="Prix" aria-label="Prix en francs"
          className={`${field} !w-24`} />
      )}
      <button type="submit" disabled={busy || !name.trim()}
        className="min-h-11 bg-brand px-4 text-sm font-bold text-white disabled:opacity-50">
        {submitLabel}
      </button>
      {onCancel && <button type="button" onClick={onCancel} className={link}>Annuler</button>}
    </form>
  )
}

export default function AdminCatalog({ onChanged }) {
  const [shops, setShops] = useState(null)
  const [openId, setOpenId] = useState(null)
  const [editing, setEditing] = useState('')
  const [error, setError] = useState('')

  const load = () => getCatalog().then(setShops)

  async function run(action) {
    setError('')
    try {
      await action()
      await load()
      setEditing('')
      onChanged?.()
      return true
    } catch (err) {
      setError(err.status === 409 ? 'Ce nom existe d\u00e9j\u00e0.' : err.message)
      return false
    }
  }

  return (
    <section className="mb-8 rounded-3xl bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold">Boutiques</h2>
      {error && <p role="alert" className="py-2 text-sm text-red-700">{error}</p>}

      {!shops && (
        <button type="button" onClick={() => load().catch((err) => setError(err.message))}
          className="min-h-11 text-sm font-bold text-brand underline">
          {'G\u00e9rer les boutiques'}
        </button>
      )}

      {shops?.map((shop) => (
        <div key={shop.id} className="mt-3 rounded-2xl border-2 border-[#F1ECF6] p-3">
          {editing === `shop-${shop.id}` ? (
            <Editor initial={shop} submitLabel="OK" onCancel={() => setEditing('')}
              onSubmit={({ name }) => run(() => saveShop({ id: shop.id, name, active: shop.active }))} />
          ) : (
            <div className="flex items-center gap-3">
              <Photo kind="shop" item={shop} onError={setError} />
              <button type="button" onClick={() => setOpenId(openId === shop.id ? null : shop.id)}
                aria-expanded={openId === shop.id} className="min-h-12 min-w-0 flex-1 text-left">
                <span className="block break-words font-bold">{shop.name}</span>
                <span className="block text-sm text-[#6F6682]">
                  {shop.active ? `${shop.products.length} produit(s)` : 'Masqu\u00e9e'}
                </span>
              </button>
              <div className={actions}>
                <button type="button" onClick={() => setEditing(`shop-${shop.id}`)} className={link}>Modifier</button>
                <button type="button" className={link}
                  onClick={() => run(() => saveShop({ id: shop.id, name: shop.name, active: !shop.active }))}>
                  {shop.active ? 'Masquer' : 'Afficher'}
                </button>
              </div>
            </div>
          )}

          {openId === shop.id && (
            <div className="mt-3 border-t border-dashed border-[#DCD5E6] pt-2">
              {shop.products.map((product) => editing === `product-${product.id}` ? (
                <Editor key={product.id} initial={product} withPrice submitLabel="OK"
                  onCancel={() => setEditing('')}
                  onSubmit={(values) => run(() => saveProduct(shop.id,
                    { ...values, id: product.id, available: product.available }))} />
              ) : (
                <div key={product.id} className="flex items-center gap-3 py-1">
                  <Photo kind="product" item={product} onError={setError} />
                  <span className="min-w-0 flex-1">
                    <span className="block break-words font-semibold">{product.name}</span>
                    <span className="block text-sm text-[#6F6682]">
                      {formatPrice(product.price)}{product.available ? '' : ' \u00b7 Masqu\u00e9'}
                    </span>
                  </span>
                  <div className={actions}>
                    <button type="button" onClick={() => setEditing(`product-${product.id}`)} className={link}>Modifier</button>
                    <button type="button" className={link}
                      onClick={() => run(() => saveProduct(shop.id, { ...product, available: !product.available }))}>
                      {product.available ? 'Masquer' : 'Afficher'}
                    </button>
                  </div>
                </div>
              ))}
              <p className="pt-2 text-sm font-bold">Nouveau produit</p>
              <Editor withPrice submitLabel="Ajouter"
                onSubmit={(values) => run(() => saveProduct(shop.id, values))} />
            </div>
          )}
        </div>
      ))}

      {shops && (
        <>
          <p className="pt-4 text-sm font-bold">Nouvelle boutique</p>
          <Editor submitLabel="Ajouter" onSubmit={({ name }) => run(() => saveShop({ name }))} />
        </>
      )}
    </section>
  )
}
