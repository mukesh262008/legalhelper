export type Language = 'en' | 'ta'

export type SpeechLocale = 'en-IN' | 'ta-IN'

export type CaseCategory = 'land_dispute' | 'inheritance_dispute' | 'unsupported' | 'unknown'

export type FactStatus = 'reported' | 'confirmed' | 'unknown' | 'conflicting'

export type CaseFact<T> = {
  value: T | null
  sourceText: string
  status: FactStatus
}

export type LandExtent = {
  amount: number
  unit: 'acres' | 'cents' | 'hectares'
}

export type CasePerson = {
  name: string | null
  description: string
  relationshipToUser: string | null
  role: string | null
}

export type CaseEvent = {
  kind: 'death' | 'claim' | 'other'
  date: string | null
  description: string
}

export type CaseFacts = {
  previousOwner: CaseFact<string>
  relationshipToPreviousOwner: CaseFact<string>
  otherPeople: CaseFact<CasePerson[]>
  propertyLocation: CaseFact<string>
  landExtent: CaseFact<LandExtent>
  recordedOwner: CaseFact<string>
  relevantDatesAndEvents: CaseFact<CaseEvent[]>
  availableDocuments: CaseFact<string[]>
  actionsAlreadyTaken: CaseFact<string[]>
}

export type StructuredCaseDraft = {
  category: CaseCategory
  facts: CaseFacts
  transcript: string
}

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
