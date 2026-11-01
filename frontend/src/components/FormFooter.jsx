export default function FormFooter({ error, children }) {
  return (
    <div className="sticky bottom-0 -mx-5 -mb-5 grid gap-3 rounded-b-3xl bg-white/90 px-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur lg:static lg:m-0 lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}
      {children}
    </div>
  )
}