import { useState } from 'react'
import { LandingScreen } from './components/LandingScreen'
import { createCase, type CaseDraft, type Language } from './types/case'

export default function App() {
  const [caseDraft, setCaseDraft] = useState<CaseDraft>(() => createCase())
  const [typing, setTyping] = useState(false)

  const setLanguage = (language: Language) => {
    setCaseDraft((current) => ({ ...current, language }))
  }

  const setTranscript = (transcript: string | ((current: string) => string)) => {
    setCaseDraft((current) => ({
      ...current,
      transcript: typeof transcript === 'function' ? transcript(current.transcript) : transcript,
    }))
  }

  return (
    <LandingScreen
      caseDraft={caseDraft}
      typing={typing}
      onLanguage={setLanguage}
      onTranscript={setTranscript}
      onTyping={setTyping}
    />
  )
}
