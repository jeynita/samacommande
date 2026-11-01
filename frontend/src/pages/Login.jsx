import { useState } from 'react'
import { login } from '../api'
import { useForm } from '../hooks/useForm'
import { useEntrance } from '../hooks/useEntrance'
import Field from '../components/Field'
import Button from '../components/Button'
import FormFooter from '../components/FormFooter'

export default function Login({ onSuccess }) {
  const ref = useEntrance()
  const [form, onChange] = useForm({ phone: '', pin: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      onSuccess(await login(form))
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form ref={ref} onSubmit={submit} className="grid gap-4">
      <Field label="Téléphone" name="phone" type="tel" inputMode="numeric"
        autoComplete="tel" maxLength={9} placeholder="771234567" onChange={onChange} />
      <Field label="Code PIN" name="pin" type="password" inputMode="numeric"
        autoComplete="current-password" maxLength={4} placeholder="••••" onChange={onChange} />
      <FormFooter error={error}>
        <Button loading={loading}>Se connecter</Button>
      </FormFooter>
    </form>
  )
}