import { useEffect, useState } from 'react'
import { getPendingCouriers, reviewCourier } from '../api'

export default function AdminCouriers() {
  const [list, setList] = useState(null)
  const [busy, setBusy] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getPendingCouriers().then(setList).catch((err) => setError(err.message))
  }, [])

  async function review(userId, action) {
    try {
      setBusy(userId)
      setError('')
      await reviewCourier(userId, action)
      setList((current) => current.filter((c) => c.userId !== userId))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(null)
    }
  }

  return (
    <section className="mb-8">
      <h2 className="mb-3 text-xl font-bold">Demandes de livreurs</h2>
      {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
      {list?.length === 0 && <p className="text-sm">Aucune demande en attente.</p>}

      {list?.map((c) => (
        <article key={c.userId} className="mb-3 bg-white p-5">
          <div className="mb-3 flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[#24163F] text-lg font-bold text-[#FFC542]">{c.firstName?.[0]?.toUpperCase()}</span>
            <p className="min-w-0 break-words text-lg font-bold">{c.firstName} {c.lastName}</p>
          </div>
          {c.paymentAccounts.map((a) => (
            <p key={a.paymentProvider} className="text-sm">
              {a.paymentProvider === 'WAVE' ? 'Wave' : 'Orange Money'} :{' '}
              <a href={`tel:${a.paymentNumber}`} className="font-bold text-brand underline">{a.paymentNumber}</a>
            </p>
          ))}
          <p className="text-sm">Livraison : {c.defaultFee} F</p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" disabled={busy === c.userId} onClick={() => review(c.userId, 'reject')}
              className="min-h-12 rounded-2xl bg-[#F6F4FA] font-bold text-red-700">Refuser</button>
            <button type="button" disabled={busy === c.userId} onClick={() => review(c.userId, 'approve')}
              className="min-h-12 rounded-2xl bg-brand font-bold text-white">Accepter</button>
          </div>
        </article>
      ))}
    </section>
  )
}