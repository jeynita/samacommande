import { useId, useState } from 'react'

export default function Field({ label, className = '', type, ...props }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  const secret = type === 'password'

  return (
    <div className="grid min-w-0 gap-2">
      <label htmlFor={id} className="text-sm font-bold">{label}</label>
      <div className="relative">
        <input
          id={id}
          type={secret && visible ? 'text' : type}
          className={`h-14 w-full min-w-0 border-2 border-transparent bg-[#F6F4FA] px-4 text-base outline-none transition placeholder:text-[#9B93AD] focus:border-brand focus:bg-white ${secret ? 'pr-20' : ''} ${className}`}
          {...props}
        />
        {secret && (
          <button type="button" onClick={() => setVisible(!visible)}
            aria-label={visible ? 'Cacher le code PIN' : 'Voir le code PIN'}
            className="absolute inset-y-0 right-2 px-2 text-sm font-bold text-brand">
            {visible ? 'Cacher' : 'Voir'}
          </button>
        )}
      </div>
    </div>
  )
}