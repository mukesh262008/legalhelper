import { AlertCircle, ShieldCheck, Type, Volume2, VolumeX } from 'lucide-react'
import { useCallback } from 'react'
import { useSpeech } from '../hooks/useSpeech'
import { copy } from '../i18n/copy'
import type { CaseDraft, Language, StructuredCaseDraft } from '../types/case'
import { CaseDraftPanel } from './CaseDraftPanel'
import { LanguageSelect } from './LanguageSelect'
import { MicButton } from './MicButton'
import { TranscriptPanel } from './TranscriptPanel'

type LandingScreenProps = {
  caseDraft: CaseDraft
  analysis: StructuredCaseDraft | null
  typing: boolean
  onLanguage: (language: Language) => void
  onTranscript: (transcript: string | ((current: string) => string)) => void
  onTyping: (typing: boolean) => void
  onSubmit: () => void
}

const appName = import.meta.env.VITE_APP_NAME || 'Legal Helper'

export function LandingScreen({
  caseDraft,
  analysis,
  typing,
  onLanguage,
  onTranscript,
  onTyping,
  onSubmit,
}: LandingScreenProps) {
  const messages = copy[caseDraft.language]

  const appendTranscript = useCallback(
    (text: string) => {
      onTranscript((current) => (current.trim() ? `${current.trim()} ${text}` : text))
    },
    [onTranscript],
  )

  const speech = useSpeech({
    language: caseDraft.language,
    messages,
    onFinal: appendTranscript,
  })

  const micLabel = !speech.supported ? messages.micUnsupported : speech.listening ? messages.stop : messages.tapToSpeak

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-5 py-6">
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-[#8a5a2b] uppercase">{appName}</p>
          <p className="mt-1 text-sm text-[#6b645c]">{messages.region}</p>
        </div>
        <LanguageSelect
          language={caseDraft.language}
          englishLabel={messages.english}
          tamilLabel={messages.tamil}
          groupLabel={messages.languageLabel}
          onChange={onLanguage}
        />
      </header>

      <section className="mt-10 flex flex-1 flex-col">
        <h1 className="font-serif text-[2rem] leading-tight font-semibold tracking-tight text-[#1c1915]">
          {messages.heading}
        </h1>
        <p className="mt-3 text-base leading-relaxed text-[#5c564e]">{messages.subtitle}</p>

        <div className="mt-8 flex flex-col items-center gap-3">
          <MicButton
            listening={speech.listening}
            disabled={!speech.supported}
            label={micLabel}
            onClick={() => {
              onTyping(false)
              speech.toggleListening()
            }}
          />
          <p className="text-sm font-medium text-[#3f3a34]" aria-live="polite">
            {speech.listening ? messages.listening : micLabel}
          </p>
        </div>

        {speech.error && (
          <div
            role="alert"
            className="mt-5 flex items-start gap-2 rounded-2xl border border-[#f0d2c4] bg-[#fff6f1] px-3 py-3 text-sm text-[#7a3412]"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden />
            <p>{speech.error}</p>
          </div>
        )}

        <div className="mt-6">
          <TranscriptPanel
            label={messages.transcriptLabel}
            value={caseDraft.transcript}
            placeholder={messages.placeholder}
            interim={speech.interim}
            hearingLabel={messages.hearing}
            onChange={onTranscript}
          />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => {
              speech.stopListening()
              onTyping(true)
              document.getElementById('transcript')?.focus()
            }}
            className={`inline-flex items-center justify-center gap-2 rounded-2xl border px-3 py-3 text-sm font-medium ${
              typing
                ? 'border-[#1f3a34] bg-[#1f3a34] text-white'
                : 'border-[#d9d1c5] bg-white text-[#1c1915]'
            }`}
          >
            <Type className="h-4 w-4" aria-hidden />
            {messages.typeInstead}
          </button>
          <button
            type="button"
            onClick={() => {
              if (speech.speaking) speech.cancelReading()
              else void speech.readAloud(caseDraft.transcript)
            }}
            disabled={!speech.canSpeak}
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-[#d9d1c5] bg-white px-3 py-3 text-sm font-medium text-[#1c1915] disabled:cursor-not-allowed disabled:text-[#9a9288]"
          >
            {speech.speaking ? <VolumeX className="h-4 w-4" aria-hidden /> : <Volume2 className="h-4 w-4" aria-hidden />}
            {speech.speaking ? messages.stopReading : messages.readAloud}
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            speech.stopListening()
            onSubmit()
          }}
          disabled={!caseDraft.transcript.trim()}
          className="mt-4 w-full rounded-2xl bg-[#1f3a34] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#274a42] disabled:cursor-not-allowed disabled:bg-[#b7b1a8]"
        >
          {messages.createDraft}
        </button>

        {analysis && (
          <div className="mt-6">
            <CaseDraftPanel analysis={analysis} messages={messages} />
          </div>
        )}
      </section>

      <footer className="mt-8 space-y-3 text-xs leading-relaxed text-[#6b645c]">
        <p className="rounded-xl border border-[#d9d1c5] bg-white/70 px-3 py-2 font-medium text-[#3f3a34]">
          {messages.disclaimer}
        </p>
        <div className="flex items-start gap-2">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#1f3a34]" aria-hidden />
          <p>{messages.sessionNote}</p>
        </div>
      </footer>
    </main>
  )
}
