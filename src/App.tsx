import { useState } from 'react'
import { LandingScreen } from './components/LandingScreen'
import { classifyCase } from './engine/classifyCase'
import { extractFacts } from './engine/extractFacts'
import { normalizeFacts } from './engine/normalizeFacts'
import { createCase, type CaseDraft, type Language, type StructuredCaseDraft } from './types/case'

export default function App() {
  const [caseDraft, setCaseDraft] = useState<CaseDraft>(() => createCase())
  const [typing, setTyping] = useState(false)
  const [analysis, setAnalysis] = useState<StructuredCaseDraft | null>(null)

  const setLanguage = (language: Language) => {
    setCaseDraft((current) => ({ ...current, language }))
  }

  const setTranscript = (transcript: string | ((current: string) => string)) => {
    setCaseDraft((current) => ({
      ...current,
      transcript: typeof transcript === 'function' ? transcript(current.transcript) : transcript,
    }))
    setAnalysis(null)
  }

  const submitTranscript = () => {
    const transcript = caseDraft.transcript.trim()
    if (!transcript) return

    setAnalysis({
      category: classifyCase(transcript, caseDraft.language),
      facts: normalizeFacts(extractFacts(transcript, caseDraft.language)),
      transcript,
    })
  }

  return (
    <LandingScreen
      caseDraft={caseDraft}
      analysis={analysis}
      typing={typing}
      onLanguage={setLanguage}
      onTranscript={setTranscript}
      onTyping={setTyping}
      onSubmit={submitTranscript}
    />
  )
}
