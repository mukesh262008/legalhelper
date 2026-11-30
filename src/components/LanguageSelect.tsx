import type { Language } from '../types/case'

type LanguageSelectProps = {
  language: Language
  englishLabel: string
  tamilLabel: string
  groupLabel: string
  onChange: (language: Language) => void
}

export function LanguageSelect({
  language,
  englishLabel,
  tamilLabel,
  groupLabel,
  onChange,
}: LanguageSelectProps) {
  const options: { id: Language; label: string }[] = [
    { id: 'en', label: englishLabel },
    { id: 'ta', label: tamilLabel },
  ]

  return (
    <div
      role="radiogroup"
      aria-label={groupLabel}
      className="flex rounded-full border border-[#d9d1c5] bg-white p-1"
    >
      {options.map((option) => {
        const selected = language === option.id
        return (
          <button
            key={option.id}
            type="button"
            role="radio"
            aria-checked={selected}
            onClick={() => onChange(option.id)}
            className={`min-w-16 rounded-full px-3 py-1.5 text-sm font-medium transition ${
              selected ? 'bg-[#1f3a34] text-[#f4f0e8]' : 'text-[#4a453f] hover:bg-[#f4f0e8]'
            }`}
          >
            {option.label}
          </button>
        )
      })}
    </div>
  )
}
