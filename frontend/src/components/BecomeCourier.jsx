import { useEffect, useState } from 'react'
import { applyCourier, getMyCourierProfile } from '../api'

const PHONE = /^7[0-9]{8}$/

export default function BecomeCourier() {
  const [status, setStatus] = useState('loading')
  const [open, setOpen] = useState(true)
  const [wave, setWave] = useState('')
  const [orange, setOrange] = useState('')
  const [fee, setFee] = useState(150)
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    getMyCourierProfile()
      .then((profile) => { if (active) setStatus(profile.status) })
      .catch((err) => { if (active) setStatus(err.status === 404 ? 'NONE' : 'UNKNOWN') })
    return () => { active = false }
  }, [])

  async function submit(event) {
    event.preventDefault()
    if ((!wave && !orange) || [wave, orange].some((n) => n && !PHONE.test(n))) {
      setError('Donne au moins un num\u00e9ro de 9 chiffres commen\u00e7ant par 7.')
      return
    }
    try {
      setSending(true)
      setError('')
      const profile = await applyCourier({ waveNumber: wave || null, orangeMoneyNumber: orange || null, defaultFee: fee })
      setStatus(profile.status)
    } catch (err) {
      setError(err.message)
    } finally {
      setSending(false)
    }
  }

  if (status === 'loading' || status === 'UNKNOWN') return null

  const messages = {
    PENDING: 'Ta demande de livreur est en attente de validation.',
    REJECTED: 'Ta demande de livreur a \u00e9t\u00e9 refus\u00e9e.',
    APPROVED: 'Tu es accept\u00e9 comme livreur. D\u00e9connecte-toi puis reconnecte-toi.',
  }

  if (status !== 'NONE') {
    return <p role="status" className="mt-8 rounded-2xl bg-white p-4 text-sm font-semibold shadow-sm">{messages[status]}</p>
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)}
        className="mt-8 flex min-h-16 w-full items-center justify-between rounded-3xl bg-[#24163F] px-5 text-left font-bold text-white">
        <span>Devenir livreur</span>
        <span aria-hidden="true">{'\u2192'}</span>
      </button>
    )
  }

  const champ = (label, value, setValue) => (
    <label className="block text-sm font-semibold">
      {label}
      <input type="tel" inputMode="numeric" maxLength={9} value={value}
        onChange={(e) => setValue(e.target.value.replace(/\D/g, ''))}
        placeholder="7XXXXXXXX"
        className="mt-1 w-full rounded-2xl bg-[#F6F4FA] p-4 text-base" />
    </label>
  )

  return (
    <form onSubmit={submit} className="mt-8 space-y-4 rounded-3xl bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold">Devenir livreur</h2>
      <p className="text-sm">Au moins un des deux numéros.</p>
      {champ('Num\u00e9ro Wave', wave, setWave)}
      {champ('Num\u00e9ro Orange Money', orange, setOrange)}
      <div>
        <p className="text-sm font-semibold">Frais de livraison</p>
        <div className="mt-1 grid grid-cols-2 gap-2">
          {[150, 200].map((value) => (
            <button key={value} type="button" aria-pressed={fee === value} onClick={() => setFee(value)}
              className={`min-h-12 rounded-2xl font-bold ${fee === value ? 'bg-[#24163F] text-white' : 'bg-[#F6F4FA]'}`}>
              {value} F
            </button>
          ))}
        </div>
        <input type="number" inputMode="numeric" min="0" max="1000" step="25" required
          value={fee} aria-label="Frais de livraison en francs" placeholder="Autre montant (F)"
          onChange={(e) => setFee(e.target.value === '' ? '' : Number(e.target.value))}
          className="mt-2 w-full rounded-2xl bg-[#F6F4FA] p-4 text-base font-bold" />
      </div>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      <button type="submit" disabled={sending}
        className="w-full rounded-2xl bg-brand py-4 font-bold text-white disabled:opacity-50">
        {sending ? 'Envoi...' : 'Envoyer ma demande'}
      </button>
    </form>
  )
}