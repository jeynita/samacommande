import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { useGSAP } from '@gsap/react'
import { createTrip, getMyCourierProfile, getShops } from '../api'
import CourierOrders from '../components/CourierOrders'

gsap.registerPlugin(useGSAP)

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
  const rootRef = useRef(null)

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

  const todayLabel = new Intl.DateTimeFormat('fr-FR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date())

  useEffect(() => {
    Promise.all([getMyCourierProfile(), getShops()])
      .then(([courier, availableShops]) => {
        setProfile(courier)
        setShops(availableShops)
      })
      .catch((err) => setError(err.message || 'Impossible de charger ton espace livreur.'))
      .finally(() => setLoading(false))
  }, [])

  // Animations d'entrée et interactions visuelles
  useGSAP(() => {
    const media = gsap.matchMedia()

    media.add('(prefers-reduced-motion: no-preference)', () => {
      const intro = gsap.timeline({ defaults: { ease: 'power3.out' } })

      intro
        .from('.js-header', {
          y: -18,
          opacity: 0,
          duration: 0.65,
        })
        .from('.js-hero', {
          y: 35,
          opacity: 0,
          scale: 0.97,
          duration: 0.8,
        }, '-=0.35')
        .from('.js-reveal', {
          y: 28,
          opacity: 0,
          duration: 0.65,
          stagger: 0.12,
        }, '-=0.4')
        .from('.js-publish', {
          y: 25,
          opacity: 0,
          duration: 0.55,
        }, '-=0.2')

      gsap.fromTo(
        '.js-orbit',
        { rotation: -15, scale: 0.88 },
        {
          rotation: 15,
          scale: 1.08,
          duration: 8,
          ease: 'sine.inOut',
          repeat: -1,
          yoyo: true,
          transformOrigin: 'center',
        }
      )

      gsap.fromTo(
        '.js-timeline-line',
        { scaleY: 0 },
        {
          scaleY: 1,
          duration: 1.1,
          delay: 0.8,
          ease: 'power2.out',
          transformOrigin: 'top',
        }
      )

      gsap.fromTo('.js-shop-card',
        { x: -12, opacity: 1 },
        {
          x: 0,
          opacity: 1,
          duration: 0.45,
          stagger: 0.07,
          delay: 0.25,
          ease: 'power2.out',
          clearProps: 'transform,opacity',
        }
      )
    })

    return () => media.revert()
  }, { scope: rootRef, dependencies: [loading, profile?.status], revertOnUpdate: true })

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
      <main className="grid min-h-[60vh] place-items-center bg-[#F6F5F0] px-5 text-sm text-[#77766F]">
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
      <main className="min-h-screen bg-[#F6F5F0] px-4 py-12 text-[#24231F]">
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
    <main
      ref={rootRef}
      className="min-h-screen overflow-clip bg-[#F6F5F0] px-3 pb-32 pt-5 text-[#24231F] sm:px-6 sm:pt-8"
    >
      <div className="mx-auto max-w-2xl">

        {/* HEADER */}
        <header className="js-header mb-7 flex items-center justify-between px-1">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.24em] text-[#A35E3D]">
              SAMACOMMANDE / COURIER
            </p>
            <p className="mt-1 text-xs capitalize text-[#858178]">{todayLabel}</p>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#E5E1D8] bg-white px-3 py-2 shadow-sm">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#72815C] opacity-40" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-[#72815C]" />
            </span>
            <span className="text-[11px] font-bold text-[#525849]">Profil actif</span>
          </div>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5">

          {/* HERO */}
          <section className="js-hero relative isolate overflow-hidden rounded-[32px] bg-[#22231F] p-6 text-white shadow-[0_22px_55px_rgba(30,30,25,0.16)] sm:p-8">
            <div className="js-orbit pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full border border-white/[0.09]" />
            <div className="pointer-events-none absolute -right-5 -top-10 h-44 w-44 rounded-full border border-white/[0.07]" />
            <div className="pointer-events-none absolute -bottom-28 -left-20 h-56 w-56 rounded-full bg-brand/10 blur-3xl" />

            <div className="relative">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#C5B9A9]">
                  Ton prochain trajet
                </p>
                <span className="grid h-11 w-11 place-items-center rounded-2xl border border-white/10 bg-white/[0.07] text-xl">
                  ↗
                </span>
              </div>

              <h1 className="mt-5 max-w-[300px] text-[34px] font-black leading-[1.04] tracking-[-0.045em] sm:text-[43px]">
                Ton trajet.
                <span className="block text-[#E6A27E]">Tes horaires.</span>
                Ton organisation.
              </h1>

              <p className="mt-3 max-w-[280px] text-xs leading-5 text-[#B9B6AB]">
                Organise tes collectes et donne rendez-vous aux étudiants.
              </p>

              <div className="mt-8 border-t border-white/10 pt-5">
                <label htmlFor="departure-time" className="block text-[10px] font-bold uppercase tracking-[0.16em] text-[#BDB8AD]">
                  Heure de départ · aujourd'hui
                </label>

                <div className="mt-3 flex items-center gap-3">
                  <input
                    id="departure-time"
                    type="time"
                    value={departure}
                    onChange={(event) => handleDepartureChange(event.target.value)}
                    required
                    className="w-full min-w-0 bg-transparent text-[58px] font-black leading-none tracking-[-0.065em] text-white outline-none [color-scheme:dark] sm:text-[70px]"
                  />
                  <span className="shrink-0 rounded-full bg-brand px-3 py-2 text-[10px] font-bold uppercase tracking-wider text-white shadow-lg shadow-black/10">
                    Départ
                  </span>
                </div>

                <p className="mt-3 text-xs text-[#A7A59A]">
                  La date est automatiquement fixée à aujourd'hui.
                </p>
              </div>
            </div>
          </section>

          {/* PLANNING */}
          <section className="js-reveal rounded-[28px] border border-[#E8E4DC] bg-white p-5 shadow-[0_5px_25px_rgba(35,33,25,0.025)] sm:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#A35E3D]">
                  01 / Planning
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight">
                  Le bon timing.
                </h2>
                <p className="mt-1 text-xs text-[#858178]">
                  Définis les étapes de ton trajet.
                </p>
              </div>
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-[#F7F0E9] text-xl text-[#A35E3D]">
                ◷
              </span>
            </div>

            <div className="mt-7 grid grid-cols-[24px_1fr] gap-x-4">
              <div className="flex flex-col items-center">
                <span className="z-[1] h-3.5 w-3.5 rounded-full border-[3px] border-brand bg-white ring-4 ring-[#FBF2EB]" />
                <span className="js-timeline-line my-1 min-h-[65px] w-px flex-1 border-l border-dashed border-[#D5D0C6]" />
                <span className="z-[1] h-3.5 w-3.5 rounded-full bg-[#252620] ring-4 ring-[#EEEEEA]" />
              </div>

              <div className="space-y-7 pb-1">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#929087]">
                    Fin des commandes
                  </p>

                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <input
                      type="time"
                      value={closing}
                      onChange={(event) => {
                        setClosing(event.target.value)
                        setClosingPreviousDay(false)
                        setClosingManuallySet(true)
                      }}
                      required
                      className="w-[140px] rounded-2xl bg-[#F6F5F0] px-3 py-3 text-2xl font-extrabold tracking-tight text-[#252620] outline-none transition focus:bg-[#F8F0E9] focus:ring-2 focus:ring-brand/30"
                    />

                    <span className={`rounded-full px-3 py-1.5 text-[10px] font-bold ${
                      closingManuallySet
                        ? 'bg-[#F5EDE5] text-[#A35E3D]'
                        : 'bg-[#EDF1E8] text-[#64734F]'
                    }`}>
                      {closingManuallySet ? 'Personnalisée' : 'Suggestion'}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={resetClosingSuggestion}
                    disabled={!departure}
                    className="mt-3 text-[11px] font-bold text-[#A35E3D] underline decoration-[#D9B29B] underline-offset-4 transition hover:text-[#713F2C] disabled:opacity-40"
                  >
                    Réinitialiser · 30 min avant le départ
                  </button>
                </div>

                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#929087]">
                    Départ du livreur
                  </p>
                  <p className="mt-1 text-xl font-black">
                    {departure || '--:--'}
                    <span className="ml-2 text-xs font-medium text-[#8A887F]">Aujourd'hui</span>
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* CAPACITÉ */}
          <section className="js-reveal rounded-[28px] border border-[#E8E4DC] bg-white p-5 shadow-[0_5px_25px_rgba(35,33,25,0.025)] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#A35E3D]">
                  02 / Capacité
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight">
                  Ton volume de commandes.
                </h2>
                <p className="mt-1 text-xs text-[#858178]">
                  Combien de commandes peux-tu gérer ?
                </p>
              </div>
              <span className="text-3xl font-black tracking-tight text-[#E6E1D8]">02</span>
            </div>

            <div className="mt-5 grid grid-cols-4 gap-2">
              {['5', '10', '15', '20'].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setMaxOrders(value)}
                  className={`rounded-2xl py-4 text-sm font-extrabold transition duration-200 active:scale-95 ${
                    maxOrders === value
                      ? 'bg-[#252620] text-white shadow-lg shadow-[#252620]/15'
                      : 'bg-[#F5F4EF] text-[#68665D] hover:-translate-y-0.5 hover:bg-[#EAE7DF]'
                  }`}
                >
                  {value}
                </button>
              ))}
            </div>

            <div className="mt-3 flex items-center gap-2">
              <input
                type="number"
                min="1"
                step="1"
                value={maxOrders}
                onChange={(event) => setMaxOrders(event.target.value)}
                placeholder="Autre capacité"
                className="min-w-0 flex-1 rounded-2xl border border-[#E9E5DC] bg-white px-4 py-3.5 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/10"
              />
              <button
                type="button"
                onClick={() => setMaxOrders('')}
                className={`rounded-2xl px-4 py-3.5 text-[11px] font-bold transition active:scale-95 ${
                  maxOrders === ''
                    ? 'bg-[#E8EBDD] text-[#58634A]'
                    : 'bg-[#F5F4EF] text-[#77746B] hover:bg-[#EAE7DF]'
                }`}
              >
                Illimitée
              </button>
            </div>
          </section>

          {/* BOUTIQUES */}
          <section className="js-reveal rounded-[28px] border border-[#E8E4DC] bg-white p-5 shadow-[0_5px_25px_rgba(35,33,25,0.025)] sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-[0.2em] text-[#A35E3D]">
                  03 / Itinéraire
                </p>
                <h2 className="mt-1 text-xl font-extrabold tracking-tight">
                  Tes points de collecte.
                </h2>
                <p className="mt-1 text-xs text-[#858178]">
                  Choisis les boutiques desservies.
                </p>
              </div>

              <div className="shrink-0 rounded-2xl bg-[#F7F0E9] px-4 py-2 text-center">
                <p className="text-2xl font-black leading-none text-[#A35E3D]">
                  {selectedShops.length}
                </p>
                <p className="mt-1 text-[9px] font-bold uppercase tracking-wider text-[#8A796B]">
                  Sélectionnées
                </p>
              </div>
            </div>

            {shops.length === 0 ? (
              <div className="mt-5 rounded-2xl bg-[#F5F4EF] p-5 text-center">
                <p className="text-sm font-semibold text-[#77746B]">
                  Aucune boutique disponible.
                </p>
                <p className="mt-1 text-xs text-[#969187]">
                  Les boutiques actives apparaîtront ici.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-2">
                {shops.map((shop, index) => {
                  const selected = selectedShops.includes(shop.id)

                  return (
                    <button
                      key={shop.id}
                      type="button"
                      onClick={() => toggleShop(shop.id)}
                      aria-pressed={selected}
                      className={`js-shop-card group flex w-full items-center gap-3 rounded-2xl border p-3.5 text-left transition duration-200 active:scale-[0.985] ${
                        selected
                          ? 'border-brand bg-[#FBF5EF] shadow-[0_5px_18px_rgba(201,111,69,0.08)]'
                          : 'border-transparent bg-[#F6F5F0] hover:border-[#E3D4C7] hover:bg-[#FAF8F3]'
                      }`}
                    >
                      <span className={`grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-sm font-black transition duration-200 ${
                        selected
                          ? 'rotate-[-3deg] bg-brand text-white'
                          : 'bg-white text-[#77746B] group-hover:bg-[#F1E9DF]'
                      }`}>
                        {String(index + 1).padStart(2, '0')}
                      </span>

                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-extrabold text-[#292923]">
                          {shop.name}
                        </span>
                        <span className="mt-1 block text-[10px] font-medium text-[#8C897F]">
                          {shop.partner ? 'Boutique partenaire' : 'Point de collecte'}
                        </span>
                      </span>

                      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full text-xs font-black transition duration-200 ${
                        selected
                          ? 'scale-100 bg-[#252620] text-white'
                          : 'scale-90 border border-[#DCD8CF] text-transparent'
                      }`}>
                        ✓
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </section>

          {/* RÉCAPITULATIF */}
          <section className="js-reveal relative overflow-hidden rounded-[28px] bg-[#EAE9E1] p-5 sm:p-6">
            <div className="pointer-events-none absolute -right-8 -top-12 h-36 w-36 rounded-full border border-[#D8D4C9]" />

            <p className="relative text-[10px] font-black uppercase tracking-[0.2em] text-[#8A765F]">
              Ton récapitulatif
            </p>

            <div className="relative mt-5 grid grid-cols-3 gap-3">
              <div>
                <p className="text-[10px] text-[#89867C]">Départ</p>
                <p className="mt-1 text-xl font-black">{departure || '--:--'}</p>
              </div>
              <div>
                <p className="text-[10px] text-[#89867C]">Clôture</p>
                <p className="mt-1 text-xl font-black">{closing || '--:--'}</p>
              </div>
              <div>
                <p className="text-[10px] text-[#89867C]">Boutiques</p>
                <p className="mt-1 text-xl font-black">{selectedShops.length}</p>
              </div>
            </div>
          </section>

          {error && (
            <div role="alert" className="rounded-2xl border border-red-100 bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div role="status" className="rounded-2xl border border-[#DCE4D4] bg-[#EDF1E8] p-4 text-sm font-bold text-[#526345]">
              {success}
            </div>
          )}

          {/* PUBLICATION */}
          <div className="js-publish sticky bottom-24 z-10 rounded-[25px] border border-[#E8E4DC] bg-[#F6F5F0]/95 p-2 shadow-[0_12px_35px_rgba(30,30,25,0.13)] backdrop-blur-xl">
            <button
              type="submit"
              disabled={submitting || shops.length === 0}
              className="group flex w-full items-center justify-between rounded-[19px] bg-brand px-5 py-4 text-sm font-extrabold text-white shadow-lg shadow-brand/20 transition duration-300 hover:-translate-y-0.5 hover:bg-brand-dark hover:shadow-xl hover:shadow-brand/25 active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <span>
                {submitting ? 'Publication en cours...' : 'Publier mon trajet'}
              </span>
              <span className="text-xl transition-transform duration-300 group-hover:translate-x-1">
                →
              </span>
            </button>

            <p className="pt-2 text-center text-[9px] font-medium text-[#89857D]">
              Tu gardes le contrôle de tes horaires et de ta capacité.
            </p>
          </div>
        </form>
      </div>
    </main>
  )
}

