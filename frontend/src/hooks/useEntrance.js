import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

export function useEntrance() {
  const ref = useRef(null)
  useGSAP(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    gsap.from(ref.current.children, {
      y: 20,
      opacity: 0,
      stagger: 0.06,
      duration: 0.4,
      ease: 'back.out(1.7)',
      clearProps: 'all',
    })
  }, { scope: ref })
  return ref
}