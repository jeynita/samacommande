import { useEffect, useState } from 'react'
import { getFeedback } from '../api'

export default function AdminFeedback() {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')

  useEffect(() => {
    getFeedback().then(setItems).catch((err) => setError(err.message))
  }, [])

  return (
    <section className="mb-8 rounded-3xl bg-white p-5 shadow-sm">
      <h2 className="text-xl font-bold">Retours</h2>
      {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      {!error && !items.length && <p className="text-sm">Aucun retour pour le moment.</p>}
      {items.map((item) => (
        <div key={item.id} className="border-b border-[#F1E6F0] py-3">
          <p className="whitespace-pre-wrap break-words">{item.message}</p>
          <p className="text-sm text-[#6F6682]">{item.phone}</p>
        </div>
      ))}
    </section>
  )
}