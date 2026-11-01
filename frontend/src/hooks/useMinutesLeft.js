import { useEffect, useState } from 'react'

const compute = (iso) => Math.max(0, Math.ceil((new Date(iso) - Date.now()) / 60_000))

export function useMinutesLeft(iso) {
  const [left, setLeft] = useState(() => compute(iso))
  useEffect(() => {
    const id = setInterval(() => setLeft(compute(iso)), 30_000)
    return () => clearInterval(id)
  }, [iso])
  return left
}