const STEPS = ['Commandée', 'Payée', 'Livrée']
const REACHED = { PENDING_PAYMENT: 1, PAID: 2, DELIVERING: 2, DELIVERED: 3 }

export default function OrderSteps({ status }) {
  const reached = REACHED[status]
  if (!reached) return null

  return (
    <ol className="mt-4 grid grid-cols-3 gap-2" aria-label="Suivi de la commande">
      {STEPS.map((label, i) => (
        <li key={i} aria-current={i === reached - 1 ? 'step' : undefined}>
          <span className={`block h-2 rounded-full ${i < reached ? 'bg-brand' : 'bg-[#EAE5F0]'}`} />
          <span className={`mt-1 block text-xs ${i < reached ? 'font-bold' : 'text-[#6F6682]'}`}>
            {label}
          </span>
        </li>
      ))}
    </ol>
  )
}