import { useState } from 'react'
import { sendFeedback } from '../api'

export default function FeedbackForm() {
  const [message, setMessage] = useState('')
  const [info, setInfo] = useState('')

  async function submit(event) {
    event.preventDefault()
    try {
      await sendFeedback(message.trim())
      setMessage('')
      setInfo('Merci pour ton avis !')
    } catch (err) {
      setInfo(err.message)
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 rounded-3xl bg-white p-5 shadow-sm">
      <label htmlFor="avis" className="font-bold">Donner mon avis</label>
      <textarea id="avis" rows="3" maxLength="1000" value={message}
        onChange={(e) => { setMessage(e.target.value); setInfo('') }}
        placeholder="Un souci, une id&eacute;e ?"
        className="mt-3 w-full rounded-2xl border border-[#EAE7E0] p-3 text-base" />
      <button type="submit" disabled={!message.trim()}
        className="mt-3 w-full bg-brand py-3 text-sm font-bold text-white disabled:opacity-50">
        Envoyer
      </button>
      {info && <p role="status" className="mt-2 text-sm">{info}</p>}
    </form>
  )
}