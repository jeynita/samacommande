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
          className={`h-14 w-full min-w-0 border-2 border-transparent bg-[#F6F4FA] px-4 text-base outline-none transition placeholder:text-[#9B93AD] autofill:shadow-[inset_0_0_0_1000px_#F6F4FA] focus:border-brand focus:bg-white ${secret ? 'pr-14' : ''} ${className}`}
          {...props}
        />
        {secret && (
          <button type="button" onClick={() => setVisible(!visible)}
            aria-label={visible ? 'Cacher le code PIN' : 'Voir le code PIN'}
            aria-pressed={visible}
            className="absolute right-1.5 top-1.5 grid size-11 place-items-center rounded-xl text-[#6F6682] hover:bg-white hover:text-[#24163F]">
            <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.500 7-10 7S2 12 2 12Z" />
              <circle cx="12" cy="12" r="3" />
              {visible && <path d="M4 4l16 16" />}
            </svg>
          </button>
        )}
      </div>
    </div>
  )
}