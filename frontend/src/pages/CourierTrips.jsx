import MyTrips from '../components/MyTrips'
import { useEffect, useState } from 'react'
import { createTrip, getMyCourierProfile, getShops } from '../api'
import CourierOrders from '../components/CourierOrders'


function todayDate() {
  const date = new Date()
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function timeToDate(time, previousDay = false) {
  const date = todayDate()
  const [hours, minutes] = time.split(':').map(Number)
  date.setHours(hours, minutes, 0, 0)
  if (previousDay) date.setDate(date.getDate() - 1)
  return date
}

function formatTime(date) {
  return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
}

export default function CourierTrips({ onCreated }) {

  const [profile, setProfile] = useState(null)
  const [shops, setShops] = useState([])
  const [departure, setDeparture] = useState('')
  const [closing, setClosing] = useState('')
  const [closingPreviousDay, setClosingPreviousDay] = useState(false)
  const [closingManuallySet, setClosingManuallySet] = useState(false)
  const [maxOrders, setMaxOrders] = useState('10')
  const [selectedShops, setSelectedShops] = useState([])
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

  function suggestClosing(time) {
    if (!time) return

    const date = timeToDate(time)
    date.setMinutes(date.getMinutes() - 30)

    setClosing(formatTime(date))
    setClosingPreviousDay(date.getDate() !== todayDate().getDate())
    setClosingManuallySet(false)
  }

  function handleDepartureChange(value) {
    setDeparture(value)
    if (!closingManuallySet) suggestClosing(value)
    setError('')
    setSuccess('')
  }

  function resetClosingSuggestion() {
    if (departure) suggestClosing(departure)
  }

  function toggleShop(id) {
    setSelectedShops((current) => {
      const alreadySelected = current.includes(id)

      const next = alreadySelected
        ? current.filter((shopId) => shopId !== id)
        : [...current, id]

      return next
    })

    setError('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    if (!departure || !closing) {
      setError('Choisis ton heure de départ et vérifie la clôture des commandes.')
      return
    }

    const departureDate = timeToDate(departure)
    const closingDate = timeToDate(closing, closingPreviousDay)

    if (departureDate <= new Date()) {
      setError('L’heure de départ doit être dans le futur.')
      return
    }

    if (closingDate >= departureDate) {
      setError('La clôture des commandes doit précéder ton départ.')
      return
    }

    if (closingDate <= new Date()) {
      setError('L’heure de clôture est déjà passée. Choisis une autre heure.')
      return
    }

    if (selectedShops.length === 0) {
      setError('Sélectionne au moins une boutique.')
      return
    }

    if (maxOrders.trim() && (!Number.isInteger(Number(maxOrders)) || Number(maxOrders) < 1)) {
      setError('La capacité doit être un nombre entier supérieur à zéro.')
      return
    }

    const payload = {
      departsAt: departureDate.toISOString(),
      closesAt: closingDate.toISOString(),
      shopIds: selectedShops,
      ...(maxOrders.trim() ? { maxOrders: Number(maxOrders) } : {}),
    }

    try {
      setSubmitting(true)
      await createTrip(payload)

      setSuccess('Ton trajet est publié !')
      setDeparture('')
      setClosing('')
      setClosingPreviousDay(false)
      setClosingManuallySet(false)
      setMaxOrders('10')
      setSelectedShops([])

      if (onCreated) onCreated()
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

  return (
    <main className="min-h-screen bg-[#FFFAF6] px-4 pb-32 pt-5 text-[#24163F]">
      <div className="mx-auto max-w-xl">
        <CourierOrders />
        <MyTrips key={success} />
        <h1 className="mb-4 text-2xl font-bold">Nouveau trajet</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <section className="rounded-3xl border border-[#F1E6F0] bg-white p-5">
            <div className="grid grid-cols-2 gap-3">
              <label className="text-sm font-semibold">
                {'D\u00e9part'}
                <input type="time" required value={departure}
                  onChange={(e) => handleDepartureChange(e.target.value)}
                  className="mt-2 w-full rounded-2xl bg-[#F7F1FA] p-3 text-xl font-bold" />
              </label>
              <label className="text-sm font-semibold">
                Fin des commandes
                <input type="time" required value={closing}
                  onChange={(e) => { setClosing(e.target.value); setClosingPreviousDay(false); setClosingManuallySet(true) }}
                  className="mt-2 w-full rounded-2xl bg-[#F7F1FA] p-3 text-xl font-bold" />
              </label>
            </div>
            <p className="mt-3 text-sm text-[#6F6682]">
              {closingManuallySet ? 'Aujourd\u2019hui.' : 'Aujourd\u2019hui. Fin des commandes 30 min avant le d\u00e9part.'}
              {closingPreviousDay && ' La fin des commandes tombe la veille.'}
            </p>
            {closingManuallySet && (
              <button type="button" onClick={resetClosingSuggestion} disabled={!departure}
                className="mt-1 py-2 text-sm font-semibold text-brand underline">
                {'Remettre 30 min avant'}
              </button>
            )}
          </section>

          <section className="rounded-3xl border border-[#F1E6F0] bg-white p-5">
            <h2 className="font-bold">Commandes maximum</h2>
            <div className="mt-3 grid grid-cols-5 gap-2">
              {['5', '10', '15', '20', ''].map((value) => (
                <button key={value || 'max'} type="button" onClick={() => setMaxOrders(value)}
                  aria-label={value || 'Sans limite'} aria-pressed={maxOrders === value}
                  className={`min-h-12 rounded-2xl text-sm font-bold ${maxOrders === value ? 'bg-[#24163F] text-white' : 'bg-[#F7F1FA]'}`}>
                  {value || '\u221e'}
                </button>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-[#F1E6F0] bg-white p-5">
            <h2 className="font-bold">Boutiques</h2>
            {shops.length === 0 && <p className="mt-2 text-sm">Aucune boutique disponible.</p>}
            <div className="mt-3 grid grid-cols-2 gap-2">
              {shops.map((shop) => {
                const selected = selectedShops.includes(shop.id)
                return (
                  <button key={shop.id} type="button" onClick={() => toggleShop(shop.id)} aria-pressed={selected}
                    className={`min-h-14 rounded-2xl border-2 px-3 text-sm font-bold ${selected ? 'border-brand bg-brand/10 text-brand' : 'border-transparent bg-[#F7F1FA]'}`}>
                    {selected && '\u2713 '}{shop.name}
                  </button>
                )
              })}
            </div>
          </section>

          {error && <p role="alert" className="rounded-2xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
          {success && <p role="status" className="rounded-2xl bg-green-50 p-4 text-sm font-semibold text-green-800">{success}</p>}

          <div>
            <button type="submit" disabled={submitting || shops.length === 0}
              className="w-full rounded-2xl bg-brand py-4 font-bold text-white shadow-lg disabled:opacity-50">
              {submitting ? 'Publication...' : 'Publier mon trajet'}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}
