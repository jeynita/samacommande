const TABS = [
  { id: 'login', label: 'Connexion' },
  { id: 'register', label: 'Inscription' },
]

export default function AuthLayout({ mode, onChange, children }) {
  const icon = document.querySelector('link[rel="apple-touch-icon"], link[rel="icon"]')?.href

  return (
    <main className="min-h-dvh pb-10 text-[#24163F]">
      <header className="relative overflow-hidden rounded-b-[40px] bg-gradient-to-br from-[#E2470F] to-[#C2185B] px-6 pb-24 pt-10 text-center text-white">
        <div aria-hidden="true" className="absolute -right-16 -top-20 size-56 rounded-full bg-[#FFB000]/40 blur-2xl" />
        <div className="relative">
          {icon && <img src={icon} alt="" className="mx-auto size-20 rounded-3xl shadow-xl shadow-black/20" />}
          <h1 className="mt-4 text-3xl font-extrabold">SamaCommande</h1>
          <p className="mt-1 text-white/90">{'Livr\u00e9 jusqu\u2019\u00e0 ta chambre.'}</p>
        </div>
      </header>

      <div className="relative mx-auto -mt-14 max-w-md px-4">
        <div className="rounded-3xl bg-white p-5 shadow-xl shadow-[#24163F]/10 sm:p-7">
          <div className="mb-6 grid grid-cols-2 gap-1 rounded-2xl bg-[#F6F4FA] p-1">
            {TABS.map((tab) => (
              <button key={tab.id} type="button" aria-pressed={mode === tab.id}
                onClick={() => onChange(tab.id)}
                className={`min-h-11 rounded-xl text-sm font-bold ${mode === tab.id ? 'bg-[#24163F] text-white shadow' : 'text-[#6F6682]'}`}>
                {tab.label}
              </button>
            ))}
          </div>
          {children}
        </div>
        <p className="mt-6 text-center text-xs text-[#6F6682]">{'ESP \u00b7 UCAD'}</p>
      </div>
    </main>
  )
}