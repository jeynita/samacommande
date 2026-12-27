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
        y: 0, opacity: 1,
        duration: 0.35, delay: i * 0.05, ease: 'power2.out',
        clearProps: 'transform,opacity',
      })
    })
  })

  let timer
  const scan = () => {
    document.querySelectorAll('main article').forEach((el) => {
      if (seen.has(el)) return
      seen.add(el)
      gsap.set(el, { y: 16, opacity: 0 })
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