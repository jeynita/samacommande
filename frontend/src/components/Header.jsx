import TripAlerts from './TripAlerts'
export default function Header({ user, onLogout, onBecomeCourier }) {
  const item = 'block min-h-12 w-full whitespace-nowrap rounded-xl px-4 text-left text-sm font-semibold'

  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-4 pt-4 sm:px-8 lg:px-10">
      <div>
        <p className="text-lg font-extrabold tracking-tight">
          Sama<span className="text-brand">Commande</span>
        </p>
        <p className="text-sm text-[#6F6682]">Chambre {user.room}</p>
      </div>

      <details className="relative">
        <summary aria-label="Mon compte"
          className="grid size-11 cursor-pointer list-none place-items-center rounded-full bg-[#24163F] text-sm font-bold text-white [&::-webkit-details-marker]:hidden">
          {user.firstName?.[0]?.toUpperCase() || '?'}
        </summary>
        <div className="absolute right-0 z-30 mt-2 rounded-2xl bg-white p-1 shadow-lg">
          {onBecomeCourier && (
            <button type="button" className={item}
              onClick={(e) => { e.currentTarget.closest('details').open = false; onBecomeCourier() }}>
              Devenir livreur
            </button>
          )}
          <TripAlerts />
          <button type="button" onClick={onLogout} className={item}>{'Se d\u00e9connecter'}</button>
        </div>
      </details>
    </header>
  )
}