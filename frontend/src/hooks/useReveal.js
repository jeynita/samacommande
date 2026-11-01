import { gsap, ScrollTrigger, useGSAP, reducedMotion } from '../lib/gsap'

export function useReveal(ref) {
  useGSAP(() => {
    if (reducedMotion()) return
    gsap.set('[data-reveal]', { opacity: 0, y: 40 })
    ScrollTrigger.batch('[data-reveal]', {
      start: 'top 92%',
      once: true,
      onEnter: (els) =>
        gsap.to(els, {
          opacity: 1, y: 0, stagger: 0.08, duration: 0.6,
          ease: 'power3.out', overwrite: true,
        }),
    })
  }, { scope: ref })
}