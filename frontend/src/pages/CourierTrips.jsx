import { useEffect, useState } from 'react'
import { createTrip, getMyCourierProfile, getShops } from '../api'

export default function CourierTrips({ onCreated }) {
  const [profile, setProfile] = useState(null)
  const [shops, setShops] = useState([])
  const [departure, setDeparture] = useState('')
  const [closing, setClosing] = useState('')
  const [maxOrders, setMaxOrders] = useState('')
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

  function toggleShop(id) {
    setSelectedShops((current) =>
      current.includes(id)
        ? current.filter((shopId) => shopId !== id)
        : [...current, id]
    )
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setError('')
    setSuccess('')

    const departureDate = new Date(departure)
    const closingDate = new Date(closing)

    if (!departure || !closing || Number.isNaN(departureDate.getTime()) ||
        Number.isNaN(closingDate.getTime())) {
      setError('Renseigne les deux dates et heures.')
      return
    }

    if (departureDate <= new Date()) {
      setError('Le départ doit être dans le futur.')
      return
    }

    if (closingDate >= departureDate) {
      setError('La clôture des commandes doit précéder le départ.')
      return
    }

    if (selectedShops.length === 0) {
      setError('Sélectionne au moins une boutique.')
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
      setMaxOrders('')
      setSelectedShops([])
      if (onCreated) onCreated()
    } catch (err) {
      setError(err.message || 'La publication a échoué.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return <main className="mx-auto max-w-2xl px-4 py-12 text-center text-sm text-[#89857D]">Chargement de ton espace livreur...</main>
  }

  if (error && !profile) {
    return <main className="mx-auto max-w-2xl px-4 py-12"><p className="rounded-2xl bg-white p-5 text-sm text-red-600">{error}</p></main>
  }

  if (!profile || profile.status !== 'APPROVED') {
    return (
      <main className="mx-auto max-w-2xl px-4 py-12">
        <div className="rounded-2xl border border-[#EAE7E0] bg-white p-6">
          <h1 className="text-xl font-bold">Espace livreur</h1>
          <p className="mt-3 text-sm leading-6 text-[#77746E]">
            Ton profil livreur doit être approuvé par l'administration avant de pouvoir publier un trajet.
          </p>
          <p className="mt-4 text-sm font-semibold">Statut : {profile?.status || 'Non disponible'}</p>
        </div>
      </main>
    )
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:px-8">
      <section className="mb-8">
        <p className="text-sm text-[#89857D]">Espace livreur</p>
        <h1 className="mt-1 text-2xl font-bold">Publier un trajet</h1>
        <p className="mt-2 text-sm text-[#77746E]">
          Indique ton départ et les boutiques où tu comptes passer.
        </p>
      </section>

      <form onSubmit={handleSubmit} className="space-y-6 rounded-2xl border border-[#EAE7E0] bg-white p-5 sm:p-7">
        <div>
          <label className="mb-2 block text-sm font-semibold">Date et heure de départ</label>
          <input
            type="datetime-local"
            value={departure}
            onChange={(event) => setDeparture(event.target.value)}
            required
            className="w-full rounded-xl border border-[#EAE7E0] bg-[#FCFBF9] px-4 py-3 text-sm"
          />
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">Clôture des commandes</label>
          <input
            type="datetime-local"
            value={closing}
            onChange={(event) => setClosing(event.target.value)}
            required
            className="w-full rounded-xl border border-[#EAE7E0] bg-[#FCFBF9] px-4 py-3 text-sm"
          />
          <p className="mt-2 text-xs text-[#89857D]">Cette heure doit être avant ton départ.</p>
        </div>

        <div>
          <label className="mb-2 block text-sm font-semibold">Nombre maximal de commandes (facultatif)</label>
          <input
            type="number"
            min="1"
            value={maxOrders}
            onChange={(event) => setMaxOrders(event.target.value)}
            placeholder="Ex. : 5"
            className="w-full rounded-xl border border-[#EAE7E0] bg-[#FCFBF9] px-4 py-3 text-sm"
          />
        </div>

        <div>
          <h2 className="mb-3 text-sm font-semibold">Boutiques desservies</h2>
          {shops.length === 0 ? (
            <p className="text-sm text-[#89857D]">Aucune boutique active pour le moment.</p>
          ) : (
            <div className="space-y-2">
              {shops.map((shop) => (
                <label key={shop.id} className="flex cursor-pointer items-center gap-3 rounded-xl border border-[#EAE7E0] p-3">
                  <input
                    type="checkbox"
                    checked={selectedShops.includes(shop.id)}
                    onChange={() => toggleShop(shop.id)}
                    className="h-4 w-4 accent-[#D97945]"
                  />
                  <span className="text-sm font-medium">{shop.name}</span>
                  {shop.partner && <span className="ml-auto text-xs text-[#89857D]">Partenaire</span>}
                </label>
              ))}
            </div>
          )}
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {success && <p className="text-sm font-semibold text-green-700">{success}</p>}

        <button
          type="submit"
          disabled={submitting || shops.length === 0}
          className="w-full rounded-xl bg-[#252421] px-5 py-4 text-sm font-semibold text-white disabled:opacity-50"
        >
          {submitting ? 'Publication...' : 'Publier mon trajet'}
        </button>
      </form>
    </main>
  )
}
