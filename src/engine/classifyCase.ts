import type { CaseCategory, Language } from '../types/case'

const landTerms = [
  /\bland\b/i,
  /\bproperty\b/i,
  /\bpatta\b/i,
  /\bplot\b/i,
  /\bacre(?:s)?\b/i,
  /\btitle deed\b/i,
  /நிலம்/u,
  /சொத்து/u,
  /பட்டா/u,
]

const inheritanceTerms = [
  /\binherit(?:ance|ed|ing)?\b/i,
  /\bheir(?:s)?\b/i,
  /\bsuccession\b/i,
  /\bwill\b/i,
  /\bgrandfather\b/i,
  /\bgrandmother\b/i,
  /\bgrandpa\b/i,
  /\bgrandma\b/i,
  /வாரிசு/u,
  /பரம்பரை/u,
  /தாத்தா/u,
  /பாட்டி/u,
]

const deathTerms = [/\bdied\b/i, /\bdead\b/i, /\bpassed away\b/i, /\bdeath\b/i, /இறந்த/u, /மறைந்த/u]

const familyTerms = [
  /\b(?:father|mother|uncle|aunt|brother|sister|son|daughter|grandfather|grandmother)\b/i,
  /(?:தந்தை|அம்மா|மாமா|சித்தப்பா|அத்தை|அண்ணன்|தம்பி|அக்கா|தங்கை)/u,
]

const unsupportedTerms = [
  /\bdivorc(?:e|ed|ing)\b/i,
  /\bcriminal\b/i,
  /\btheft\b/i,
  /\bassault\b/i,
  /\binjur(?:y|ed)\b/i,
  /\baccident\b/i,
  /\bemployer\b/i,
  /\bsalary\b/i,
  /\bwages?\b/i,
  /விவாகரத்து/u,
  /திருட்டு/u,
  /விபத்து/u,
]

function matchesAny(text: string, patterns: RegExp[]): boolean {
  return patterns.some((pattern) => pattern.test(text))
}

export function classifyCase(transcript: string, _language: Language = 'en'): CaseCategory {
  const text = transcript.trim()
  if (!text) return 'unknown'

  const hasLandContext = matchesAny(text, landTerms)
  const hasInheritanceContext =
    matchesAny(text, inheritanceTerms) ||
    (hasLandContext && matchesAny(text, familyTerms) && matchesAny(text, deathTerms))

  if (hasLandContext && hasInheritanceContext) return 'inheritance_dispute'
  if (hasLandContext) return 'land_dispute'
  if (matchesAny(text, unsupportedTerms)) return 'unsupported'
  return 'unknown'
}
