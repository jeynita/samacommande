const TABS = [
  { id: 'login', label: 'Connexion' },
  { id: 'register', label: 'Inscription' },
]

export default function AuthLayout({ mode, onChange, children }) {
  return (
    <main className="min-h-dvh bg-[#F8F6F1] text-[#252421] lg:grid lg:grid-cols-2">

      <section className="flex min-h-[210px] flex-col justify-between bg-[#F05A36] px-6 py-6 text-white sm:px-10 lg:min-h-dvh lg:px-16 lg:py-12">

        <div className="flex items-center gap-3">
          <div className="grid size-10 place-items-center rounded-xl bg-white text-lg font-black text-[#F05A36]">
            S.
          </div>
          <span className="text-lg font-bold tracking-tight">
            SamaCommande
          </span>
        </div>

        <div className="mt-8 lg:mt-0 lg:max-w-lg">
          <h1 className="text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
            Les courses du campus, plus simplement.
          </h1>

          <p className="mt-3 max-w-md text-sm leading-6 text-white/85 sm:text-base">
            Commande ce qu'il te faut. Un étudiant te le rapporte directement à ta chambre.
          </p>
        </div>

        <p className="mt-8 hidden text-xs text-white/70 lg:block">
          SamaCommande · ESP / UCAD
        </p>
      </section>

      <section className="relative -mt-5 flex flex-1 items-center justify-center rounded-t-3xl bg-[#F8F6F1] px-4 pb-8 pt-7 sm:px-8 lg:mt-0 lg:rounded-none lg:px-12 lg:py-12">

        <div className="w-full max-w-md">

          <div className="mb-6">
            <h2 className="text-2xl font-bold tracking-tight">
              {mode === 'login' ? 'Connexion' : 'Créer un compte'}
            </h2>

            <p className="mt-2 text-sm text-[#77746E]">
              {mode === 'login'
                ? 'Entre tes informations pour continuer.'
                : 'Quelques informations et tu pourras commencer.'}
            </p>
          </div>

          <div className="rounded-2xl border border-[#EAE7E0] bg-white p-4 shadow-sm sm:p-6">

            <div className="mb-6 grid grid-cols-2 rounded-xl bg-[#F5F3EF] p-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onChange(tab.id)}
                  className={`h-10 rounded-lg text-sm font-semibold transition ${
                    mode === tab.id
                      ? 'bg-white text-[#252421] shadow-sm'
                      : 'text-[#89857D] hover:text-[#252421]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {children}
          </div>

          <p className="mt-6 text-center text-xs text-[#99958D]">
            SamaCommande
          </p>
        </div>
      </section>
    </main>
  )
}
