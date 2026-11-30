import { Mic, Square } from 'lucide-react'

type MicButtonProps = {
  listening: boolean
  disabled: boolean
  label: string
  onClick: () => void
}

export function MicButton({ listening, disabled, label, onClick }: MicButtonProps) {
  return (
    <div className="relative flex items-center justify-center">
      {listening && (
        <span
          aria-hidden
          className="absolute h-36 w-36 animate-ping rounded-full bg-[#c45c26]/25"
        />
      )}
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-pressed={listening}
        aria-label={label}
        className={`relative flex h-36 w-36 items-center justify-center rounded-full text-white shadow-[0_16px_40px_rgba(31,58,52,0.28)] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1f3a34] disabled:cursor-not-allowed disabled:bg-[#b7b1a8] disabled:shadow-none ${
          listening ? 'bg-[#c45c26]' : 'bg-[#1f3a34] hover:bg-[#274a42]'
        }`}
      >
        {listening ? <Square className="h-10 w-10" fill="currentColor" /> : <Mic className="h-14 w-14" strokeWidth={1.75} />}
      </button>
    </div>
  )
}
