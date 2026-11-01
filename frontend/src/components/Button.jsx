export default function Button({ loading, children, ...props }) {
  return (
    <button
      disabled={loading}
      className="h-12 w-full rounded-2xl bg-brand font-bold text-white shadow-lg shadow-brand/30 transition hover:bg-brand-dark active:scale-95 disabled:opacity-60"
      {...props}
    >
      {loading ? 'Un instant…' : children}
    </button>
  )
}