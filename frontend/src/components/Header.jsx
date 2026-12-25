export default function Header({ user, onLogout }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-[#EAE7E0] bg-[#F8F6F1]/95 px-4 backdrop-blur lg:px-10">
      <div>
        <p className="text-xs font-medium text-[#89857D]">Livrer à</p>
        <p className="font-bold">Chambre {user.room}</p>
      </div>

      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onLogout}
          className="text-sm font-semibold text-[#77746E] transition hover:text-[#252421]"
        >
          Déconnexion
        </button>

        <div className="grid size-10 place-items-center rounded-full bg-[#252421] text-sm font-bold text-white">
          {user.firstName?.[0]?.toUpperCase() || '?'}
        </div>
      </div>
    </header>
  )
}