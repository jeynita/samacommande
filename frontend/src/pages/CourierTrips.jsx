import MyTrips from '../components/MyTrips'
import { useEffect, useState } from 'react'
import { createTrip, getMyCourierProfile, getShops } from '../api'
import CourierOrders from '../components/CourierOrders'
import { formatPrice } from '../lib/format'

const hour = (date) => date.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })

// L'heure saisie vaut pour aujourd'hui, ou pour demain si elle est déjà passée
function departure(time) {
  if (!time) return null
  const [h, m] = time.split(':').map(Number)
  const date = new Date()
  date.setHours(h, m, 0, 0)
  if (date <= new Date()) date.setDate(date.getDate() + 1)
  return date
}

export default function CourierTrips({ onCreated }) {
  const [profile, setProfile] = useState(null)
  const [shops, setShops] = useState([])
  const [time, setTime] = useState('')
  const [excluded, setExcluded] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    Promise.all([getMyCourierProfile(), getShops()])
      .then(([courier, availableShops]) => {
        setProfile(courier)
        setShops(availableShops)
      })
      .catch((err) => setError(err.message || 'Impossible de charger ton espace livreur.'))
      .finally(() => setLoading(false))
  }, [])

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    const shopIds = shops.map((shop) => shop.id).filter((id) => !excluded.includes(id))
    if (!shopIds.length) return setError('Choisis au moins une boutique.')
    const closing = departure(time)
    if (!closing) return setError('Choisis l\u2019heure de ton départ.')

    try {
      setSubmitting(true)
      await createTrip({
        // les commandes ferment à l'heure du départ (le serveur veut un départ après la fermeture)
        departsAt: new Date(closing.getTime() + 60000).toISOString(),
        closesAt: closing.toISOString(),
        shopIds,
      })
      setSuccess('Ton trajet est publié !')
      onCreated?.()
    } catch (err) {
      setError(err.message || 'La publication a échoué.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <main className="grid min-h-[60vh] place-items-center bg-[#FFFAF6] px-5 text-sm text-[#77766F]">
        <div className="text-center">
          <div className="mx-auto mb-4 h-9 w-9 animate-spin rounded-full border-[3px] border-[#E5D9CB] border-t-brand" />
          Préparation de ton espace livreur...
        </div>
      </main>
    )
  }

  if (error && !profile) {
    return (
      <main className="mx-auto max-w-xl px-4 py-12">
        <p className="rounded-2xl bg-red-50 p-5 text-sm text-red-700">{error}</p>
      </main>
    )
  }

  if (!profile || profile.status !== 'APPROVED') {
    return (
      <main className="min-h-screen bg-[#FFFAF6] px-4 py-12 text-[#24163F]">
        <div className="mx-auto max-w-xl rounded-3xl bg-white p-7 shadow-sm">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A35E3D]">
            SamaCommande · Livreur
          </p>
          <h1 className="mt-4 text-2xl font-extrabold">Ton espace livreur</h1>
          <p className="mt-3 text-sm leading-6 text-[#77766F]">
            Ton profil doit être approuvé par l'administration avant de pouvoir publier un trajet.
          </p>
          <p className="mt-5 inline-flex rounded-full bg-[#F3F0E9] px-4 py-2 text-sm font-semibold">
            Statut : {profile?.status || 'Non disponible'}
          </p>
        </div>
      </main>
    )
  }

  const closing = departure(time)
  const tomorrow = closing && closing.getDate() !== new Date().getDate()

  return (
    <main className="min-h-screen px-4 pb-32 pt-5 text-[#24163F]">
      <div className="mx-auto max-w-xl">
        <CourierOrders />
        <MyTrips key={success} />

        <h2 className="mb-3 text-2xl font-bold">Nouveau trajet</h2>
        <form onSubmit={handleSubmit} className="d3-card space-y-5 rounded-3xl bg-white p-5">
          <label className="block text-lg font-bold">
            {'Tu pars récupérer les commandes quand ?'}
            <span className="relative mt-3 block">
              <input type="time" required value={time}
                onChange={(e) => { setTime(e.target.value); setError(''); setSuccess('') }}
                className="d3-time h-16 w-full pl-5 pr-16 text-3xl" />
              <span aria-hidden="true" className="pointer-events-none absolute right-2.5 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-2xl bg-white text-brand shadow-md">
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="9" />
                  <path d="M12 7v5l3.5 2" />
                </svg>
              </span>
            </span>
          </label>

          <fieldset>
            <legend className="mb-2 font-bold">Boutiques</legend>
            <div className="grid grid-cols-2 gap-2">
              {shops.map((shop) => {
                const on = !excluded.includes(shop.id)
                return (
                  <button key={shop.id} type="button" aria-pressed={on}
                    onClick={() => { setExcluded((list) => on ? [...list, shop.id] : list.filter((id) => id !== shop.id)); setError(''); setSuccess('') }}
                    className="d3-tile overflow-hidden text-left text-sm font-bold">
                    <span className="relative grid h-20 place-items-center bg-[#24163F] text-3xl text-[#FFC542]">
                      <span className="col-start-1 row-start-1">{shop.name.charAt(0)}</span>
                      <img src={`/api/photos/shop/${shop.id}`} alt="" loading="lazy"
                        onError={(e) => { e.currentTarget.style.display = 'none' }}
                        className="col-start-1 row-start-1 h-20 w-full object-cover" />
                      {on && <span aria-hidden="true" className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-brand text-base text-white shadow-lg">{'\u2713'}</span>}
                    </span>
                    <span className="block truncate px-3 py-2">{shop.name}</span>
                  </button>
                )
              })}
            </div>
          </fieldset>

          {error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
          {success && <p role="status" className="rounded-2xl bg-green-50 p-4 text-sm font-semibold text-green-800">{success}</p>}

          <button type="submit" disabled={submitting || !shops.length}
            className="d3-publish w-full rounded-2xl bg-brand py-4 text-lg font-bold text-white disabled:opacity-50">
            {submitting ? 'Publication...' : tomorrow ? 'Publier pour demain' : 'Publier'}
            <span className="block text-xs font-medium">{`Livraison ${formatPrice(profile.defaultFee)}`}</span>
          </button>
        </form>
      </div>
    </main>
  )
}
