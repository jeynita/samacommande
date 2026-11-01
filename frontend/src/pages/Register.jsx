import { useState } from 'react'
import { register } from '../api'
import { useForm } from '../hooks/useForm'
import { useEntrance } from '../hooks/useEntrance'
import Field from '../components/Field'
import Button from '../components/Button'
import FormFooter from '../components/FormFooter'

export default function Register({ onSuccess }) {
  const ref = useEntrance()
  const [form, onChange] = useForm({
    firstName: '', lastName: '', phone: '', pin: '', pavilion: '', roomNumber: '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      onSuccess(await register({
        ...form,
        pavilion: form.pavilion.toUpperCase(),
        roomNumber: Number(form.roomNumber),
      }))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form ref={ref} onSubmit={submit} className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Prénom" name="firstName" autoComplete="given-name" onChange={onChange} />
        <Field label="Nom" name="lastName" autoComplete="family-name" onChange={onChange} />
      </div>
      <Field label="Téléphone" name="phone" type="tel" inputMode="numeric"
        autoComplete="tel" maxLength={9} placeholder="771234567" onChange={onChange} />
      <Field label="Code PIN (4 chiffres)" name="pin" type="password" inputMode="numeric"
        autoComplete="new-password" maxLength={4} placeholder="••••" onChange={onChange} />
      <div className="grid grid-cols-2 gap-4">
        <Field label="Pavillon" name="pavilion" maxLength={1} placeholder="G"
          className="uppercase" onChange={onChange} />
        <Field label="Chambre" name="roomNumber" type="number" inputMode="numeric"
          placeholder="68" onChange={onChange} />
      </div>
      <FormFooter error={error}>
        <Button loading={loading}>Créer mon compte</Button>
      </FormFooter>
    </form>
  )
}