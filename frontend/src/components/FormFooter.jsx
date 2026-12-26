export default function FormFooter({ error, children }) {
  return (
    <div className="grid gap-3">
      {error && (
        <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm font-semibold text-red-600">
          {error}
        </p>
      )}
      {children}
    </div>
  )
}