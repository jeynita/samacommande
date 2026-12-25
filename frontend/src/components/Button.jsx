export default function Button({ loading, children, ...props }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="flex h-12 w-full items-center justify-center rounded-xl bg-[#F05A36] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#DB4B2C] active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
      {...props}
    >
      {loading ? 'Connexion en cours…' : children}
    </button>
  )
}
