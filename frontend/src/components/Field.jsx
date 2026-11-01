export default function Field({ label, className = '', ...props }) {
  return (
    <label className="grid min-w-0 gap-1.5 text-sm font-semibold">
      {label}
      <input
        className={`h-12 w-full min-w-0 rounded-2xl border border-ink/15 bg-ink/[0.03] px-4 text-base font-normal outline-none transition focus:border-brand focus:bg-white focus:ring-4 focus:ring-brand/20 ${className}`}
        {...props}
      />
    </label>
  )
}