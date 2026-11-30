type TranscriptPanelProps = {
  label: string
  value: string
  placeholder: string
  interim: string
  hearingLabel: string
  onChange: (value: string | ((current: string) => string)) => void
}

export function TranscriptPanel({
  label,
  value,
  placeholder,
  interim,
  hearingLabel,
  onChange,
}: TranscriptPanelProps) {
  return (
    <section className="rounded-3xl border border-[#e4dcd0] bg-white p-4 shadow-[0_10px_30px_rgba(60,40,20,0.05)]">
      <label htmlFor="transcript" className="text-sm font-semibold text-[#1c1915]">
        {label}
      </label>
      <textarea
        id="transcript"
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        rows={6}
        className="mt-2 w-full resize-y bg-transparent text-base leading-relaxed text-[#1c1915] outline-none placeholder:text-[#9a9288]"
      />
      <p className="min-h-6 text-sm text-[#8a5a2b]" aria-live="polite">
        {interim ? `${hearingLabel}: ${interim}` : ''}
      </p>
    </section>
  )
}
