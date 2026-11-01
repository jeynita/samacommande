export default function Header({ user, onLogout }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between bg-cream/90 px-4 backdrop-blur lg:px-10">
      <div>
        <p className="text-xs font-semibold text-ink/50">Livrer à</p>
        <p className="font-extrabold">📍 Chambre {user.room}</p>
      </div>
      <div className="flex items-center gap-3">
        <button onClick={() => { console.log('clic déconnexion'); onLogout() }} className="text-sm font-bold text-ink/50">
          Déconnexion
        </button>
        <div className="grid size-10 place-items-center rounded-full bg-ink text-sm font-bold text-white">
          {user.firstName[0]}
        </div>
      </div>
    </header>
  )
}