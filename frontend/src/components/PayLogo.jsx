import { useState } from 'react'

const files = import.meta.glob('../assets/pay/*.{png,svg,webp,jpg}',
  { eager: true, query: '?url', import: 'default' })

const METHODS = {
  WAVE: { file: 'wave', name: 'Wave' },
  ORANGE_MONEY: { file: 'orange-money', name: 'Orange Money' },
}

export default function PayLogo({ method, className = 'h-8' }) {
  const [broken, setBroken] = useState(null)
  const { file, name } = METHODS[method] || { name: method }
  const url = Object.entries(files).find(([path]) => path.split('/').pop().split('.')[0] === file)?.[1]

  if (!url || broken === method) return <span>{name}</span>

  return <img src={url} alt={name} onError={() => setBroken(method)}
    className={`inline-block w-auto max-w-28 rounded-lg object-contain ${className}`} />
}