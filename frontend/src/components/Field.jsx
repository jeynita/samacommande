export default function Field({ label, className = '', ...props }) {
  return (
    <label className="grid min-w-0 gap-2 text-sm font-medium text-[#34322E]">
      {label}

      <input
        className={`h-12 w-full min-w-0 rounded-xl border border-[#E5E1D9] bg-white px-4 text-base font-normal text-[#252421] outline-none transition placeholder:text-[#AAA69E] hover:border-[#C9C3B9] focus:border-[#F05A36] focus:ring-2 focus:ring-[#F05A36]/10 disabled:cursor-not-allowed disabled:bg-[#F5F3EF] ${className}`}
        {...props}
      />
    </label>
  )
}
