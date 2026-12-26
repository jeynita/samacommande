import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const bar = document.createElement('div')
  bar.className = 'scroll-bar'
  document.body.append(bar)
  gsap.fromTo(bar, { scaleX: 0 }, {
    scaleX: 1, ease: 'none',
    scrollTrigger: { start: 0, end: 'max', scrub: 0.3 },
  })

  const seen = new WeakSet()
  const observer = new IntersectionObserver((entries) => {
    entries.filter((e) => e.isIntersecting).forEach((e, i) => {
      observer.unobserve(e.target)
      gsap.to(e.target, {
        y: 0, scale: 1, rotate: 0, opacity: 1,
        duration: 0.6, delay: i * 0.08, ease: 'back.out(1.7)',
        clearProps: 'transform,opacity',
      })
    })
  })

  let timer
  const scan = () => {
    document.querySelectorAll('main article').forEach((el, i) => {
      if (seen.has(el)) return
      seen.add(el)
      gsap.set(el, { y: 40, scale: 0.94, rotate: i % 2 ? 1.5 : -1.5, opacity: 0 })
      observer.observe(el)
    })
    clearTimeout(timer)
    timer = setTimeout(() => ScrollTrigger.refresh(), 200)
  }

  new MutationObserver(scan).observe(document.getElementById('root'), { childList: true, subtree: true })
  scan()

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button')
    if (button?.textContent.trim() !== '+') return
    button.animate(
      [{ scale: '1' }, { scale: '1.45' }, { scale: '0.9' }, { scale: '1' }],
      { duration: 350, easing: 'ease-out' }
    )
  })
}