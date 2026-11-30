export type Language = 'en' | 'ta'

export type SpeechLocale = 'en-IN' | 'ta-IN'

export type CaseDraft = {
  id: string
  language: Language
  transcript: string
  createdAt: number
}

export function createCase(): CaseDraft {
  return {
    id: crypto.randomUUID(),
    language: 'en',
    transcript: '',
    createdAt: Date.now(),
  }
}

export function speechLocale(language: Language): SpeechLocale {
  return language === 'ta' ? 'ta-IN' : 'en-IN'
}
