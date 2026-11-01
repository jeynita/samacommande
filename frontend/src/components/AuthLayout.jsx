const TABS = [
  { id: 'login', label: 'Connexion' },
  { id: 'register', label: 'Inscription' },
]

export default function AuthLayout({ mode, onChange, children }) {
  return (
    <main className="min-h-dvh lg:grid lg:grid-cols-2">
      <header className="flex flex-col justify-center gap-2 rounded-b-3xl bg-gradient-to-br from-brand to-sun px-6 pb-16 pt-8 lg:min-h-dvh lg:gap-4 lg:rounded-none lg:px-16 lg:pb-8">
        <span className="text-5xl lg:text-8xl">🍔</span>
        <h1 className="text-2xl font-extrabold leading-tight lg:text-5xl">
          Danga Khiiif ? On te livre jusqu’à ta chambre.
        </h1>
        <p className="text-sm font-medium opacity-80 lg:text-base">
          Commande entre étudiants, livrée à ton pavillon.
        </p>
      </header>

      <section className="px-4 pb-6 lg:flex lg:items-center lg:justify-center lg:p-12">
        <div className="relative mx-auto -mt-8 w-full max-w-md rounded-3xl bg-white p-5 shadow-2xl shadow-ink/10 lg:mt-0 lg:p-6">
          <div className="mb-5 grid grid-cols-2 gap-1 rounded-2xl bg-ink/5 p-1">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => onChange(tab.id)}
                className={`h-10 rounded-xl text-sm font-bold transition ${
                  mode === tab.id ? 'bg-white shadow' : 'text-ink/50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          {children}
        </div>
      </section>
    </main>
  )
}