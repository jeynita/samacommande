import { useCallback, useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import Icon from './Icon'

const NAV = '[data-tour="nav"], nav'

const TOURS = {
  student: [
    { icon: 'bag', title: 'Bienvenue', text: 'On te montre l\u2019essentiel en 3 touches.' },
    { icon: 'bag', target: '#shops', title: 'Commande', text: 'Choisis une boutique, ajoute tes produits, puis un trajet ouvert.' },
    { icon: 'list', target: NAV, title: 'Tes commandes', text: 'Paie le livreur et suis ta livraison dans Commandes.' },
    { icon: 'bike', target: 'header summary', onlyStudents: true, title: 'Envie de livrer ?', text: 'Touche ton avatar pour demander \u00e0 devenir livreur. Un admin valide ta demande.' },
  ],
  courier: [
    { icon: 'bike', title: 'Tu es livreur', text: 'Voici comment \u00e7a marche.' },
    { icon: 'bike', target: NAV, title: 'Publie un trajet', text: 'Dans Livreur, choisis tes boutiques et l\u2019heure de fermeture.' },
    { icon: 'list', target: NAV, title: 'Confirme les paiements', text: 'Quand l\u2019\u00e9tudiant a pay\u00e9, v\u00e9rifie l\u2019argent puis confirme.' },
    { icon: 'home', title: 'Livre', text: 'Apporte la commande \u00e0 la chambre, puis marque-la livr\u00e9e.' },
  ],
}

const seen = (key) => {
  try { return Boolean(localStorage.getItem(key)) } catch { return true }
}
const mark = (key) => {
  try { localStorage.setItem(key, '1') } catch { /* stockage indisponible */ }
}

function isFixed(el) {
  for (let n = el; n && n !== document.body; n = n.parentElement) {
    if (getComputedStyle(n).position === 'fixed') return true
  }
  return false
}

export default function Tour({ user }) {
  const studentKey = `tour-student-${user.id}`
  const courierKey = `tour-courier-${user.id}`

  const [which, setWhich] = useState(() => {
    if (!seen(studentKey)) return 'student'
    if (user.courier && !seen(courierKey)) return 'courier'
    return null
  })
  const [index, setIndex] = useState(0)
  const [box, setBox] = useState(null)
  const card = useRef(null)

  const steps = which
    ? TOURS[which].filter((s) => !(s.onlyStudents && (user.courier || user.admin)))
    : []
  const step = steps[index]

  const measure = useCallback(() => {
    const el = step?.target ? document.querySelector(step.target) : null
    const r = el?.getBoundingClientRect()
    if (!r || !r.width || !r.height) { setBox(null); return }
    const top = Math.max(8, r.top - 8)
    const left = Math.max(8, r.left - 8)
    const bottom = Math.min(window.innerHeight - 8, r.bottom + 8)
    const right = Math.min(window.innerWidth - 8, r.right + 8)
    setBox({ top, left, width: Math.max(0, right - left), height: Math.max(0, bottom - top) })
  }, [step])

  useEffect(() => {
    if (!step) return
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const el = step.target ? document.querySelector(step.target) : null

    if (el && !isFixed(el)) {
      const y = window.scrollY + el.getBoundingClientRect().top - 24
      window.scrollTo({ top: Math.max(0, y), behavior: reduced ? 'auto' : 'smooth' })
    }

    measure()
    const timer = setTimeout(measure, 500)
    window.addEventListener('resize', measure)
    window.addEventListener('scroll', measure, true)
    const observer = el && typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null
    if (observer) observer.observe(el)

    if (!reduced && card.current) {
      gsap.fromTo(card.current, { y: 16, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.35, ease: 'power2.out', clearProps: 'transform,opacity' })
    }

    return () => {
      clearTimeout(timer)
      window.removeEventListener('resize', measure)
      window.removeEventListener('scroll', measure, true)
      if (observer) observer.disconnect()
    }
  }, [step, measure])

  if (!step) return null

  function close() {
    mark(which === 'student' ? studentKey : courierKey)
    setIndex(0)
    setBox(null)
    if (which === 'student' && user.courier && !seen(courierKey)) setWhich('courier')
    else setWhich(null)
  }

  const last = index === steps.length - 1
  const below = box ? window.innerHeight - box.top - box.height : 0
  const align = !box ? 'items-center' : below >= box.top ? 'items-end' : 'items-start'

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={'Visite guid\u00e9e'}
      onKeyDown={(e) => { if (e.key === 'Escape') close() }}
      className="fixed inset-0 z-[60]"
    >
      <div className={`absolute inset-0 ${box ? '' : 'bg-[#24163F]/65'}`} />

      {box && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute rounded-[20px] motion-safe:transition-all motion-safe:duration-300"
          style={{
            top: box.top,
            left: box.left,
            width: box.width,
            height: box.height,
            boxShadow: '0 0 0 9999px rgba(36, 22, 63, 0.65)',
          }}
        />
      )}

      <div className={`pointer-events-none absolute inset-0 flex justify-center p-4 pb-[max(1rem,env(safe-area-inset-bottom))] ${align}`}>
        <div ref={card} className="pointer-events-auto w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl">
          <div className="flex items-center gap-3">
            <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-brand/10 text-brand">
              <Icon name={step.icon} className="size-7" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-[#6F6682]">{index + 1} / {steps.length}</p>
              <h2 className="text-xl font-bold leading-tight">{step.title}</h2>
            </div>
          </div>

          <p className="mt-3 text-base leading-relaxed">{step.text}</p>

          <div className="mt-4 flex gap-2" aria-hidden="true">
            {steps.map((_, i) => (
              <span key={i} className={`h-1.5 flex-1 rounded-full ${i <= index ? 'bg-brand' : 'bg-[#EAE5F0]'}`} />
            ))}
          </div>

          <div className="mt-5 flex gap-3">
            {!last && (
              <button type="button" onClick={close}
                className="h-12 rounded-2xl px-4 text-sm font-semibold text-[#6F6682]">
                Passer
              </button>
            )}
            <button type="button" autoFocus
              onClick={() => (last ? close() : setIndex(index + 1))}
              className="h-12 flex-1 rounded-2xl bg-brand font-bold text-white">
              {last ? 'C\u2019est parti' : 'Suivant'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}