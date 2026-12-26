export default function Header({ user, onLogout }) {
  return (
    <header className="mx-auto flex max-w-6xl items-center justify-between px-4 pt-4 sm:px-8 lg:px-10">
      <div>
        <p className="text-lg font-extrabold tracking-tight">
          Sama<span className="text-brand">Commande</span>
        </p>
        <p className="text-sm text-[#77746E]">Chambre {user.room}</p>
      </div>

      <details className="relative">
        <summary
          aria-label="Mon compte"
          className="grid size-11 cursor-pointer list-none place-items-center rounded-full bg-[#24163F] text-sm font-bold text-white [&::-webkit-details-marker]:hidden"
        >
          {user.firstName?.[0]?.toUpperCase() || '?'}
        </summary>
        <button
          type="button"
          onClick={onLogout}
          className="absolute right-0 z-30 mt-2 whitespace-nowrap rounded-2xl border border-[#F1E6F0] bg-white px-4 py-3 text-sm font-semibold shadow-lg"
        >
          Se déconnecter
        </button>
      </details>
    </header>
  )
}