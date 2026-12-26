export default function Button({ loading, children, ...props }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="mt-1 flex h-14 w-full items-center justify-center rounded-2xl bg-brand px-5 text-base font-bold text-white shadow-lg shadow-brand/30 hover:bg-brand-dark disabled:opacity-60"
      {...props}
    >
      {loading ? 'Un instant...' : children}
    </button>
  )
}