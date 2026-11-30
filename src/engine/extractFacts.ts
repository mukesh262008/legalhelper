import type { CaseEvent, CasePerson, LandExtent } from '../types/case'
import type { Language } from '../types/case'

export type ExtractedFact<T> = {
  value: T
  sourceText: string
} | null

export type ExtractedFacts = {
  previousOwner: ExtractedFact<string>
  relationshipToPreviousOwner: ExtractedFact<string>
  otherPeople: ExtractedFact<CasePerson[]>
  propertyLocation: ExtractedFact<string>
  landExtent: ExtractedFact<LandExtent>
  recordedOwner: ExtractedFact<string>
  relevantDatesAndEvents: ExtractedFact<CaseEvent[]>
  availableDocuments: ExtractedFact<string[]>
  actionsAlreadyTaken: ExtractedFact<string[]>
}

type Relationship = {
  pattern: RegExp
  label: string
  userRelationToOwner: string
}

const englishRelationships: Relationship[] = [
  { pattern: /\bgrandfather\b|\bgrandpa\b/i, label: 'grandfather', userRelationToOwner: 'grandchild' },
  { pattern: /\bgrandmother\b|\bgrandma\b/i, label: 'grandmother', userRelationToOwner: 'grandchild' },
  { pattern: /\bfather\b|\bdad\b/i, label: 'father', userRelationToOwner: 'child' },
  { pattern: /\bmother\b|\bmom\b/i, label: 'mother', userRelationToOwner: 'child' },
  { pattern: /\buncle\b/i, label: 'uncle', userRelationToOwner: 'niece or nephew' },
  { pattern: /\baunt\b/i, label: 'aunt', userRelationToOwner: 'niece or nephew' },
  { pattern: /\bbrother\b/i, label: 'brother', userRelationToOwner: 'sibling' },
  { pattern: /\bsister\b/i, label: 'sister', userRelationToOwner: 'sibling' },
  { pattern: /\bson\b/i, label: 'son', userRelationToOwner: 'parent' },
  { pattern: /\bdaughter\b/i, label: 'daughter', userRelationToOwner: 'parent' },
]

const tamilRelationships: Relationship[] = [
  { pattern: /தாத்தா/u, label: 'தாத்தா', userRelationToOwner: 'பேரன் அல்லது பேத்தி' },
  { pattern: /பாட்டி/u, label: 'பாட்டி', userRelationToOwner: 'பேரன் அல்லது பேத்தி' },
  { pattern: /அப்பா|தந்தை/u, label: 'தந்தை', userRelationToOwner: 'மகன் அல்லது மகள்' },
  { pattern: /அம்மா|தாய்/u, label: 'தாய்', userRelationToOwner: 'மகன் அல்லது மகள்' },
  { pattern: /மாமா|சித்தப்பா|பெரியப்பா/u, label: 'மாமா', userRelationToOwner: 'மருமகன் அல்லது மருமகள்' },
  { pattern: /அத்தை|சித்தி/u, label: 'அத்தை', userRelationToOwner: 'மருமகன் அல்லது மருமகள்' },
]

const documentTerms = [
  { pattern: /\bpatta\b/i, label: 'patta' },
  { pattern: /\b(?:sale deed|title deed|deed)\b/i, label: 'deed' },
  { pattern: /\bchitta\b/i, label: 'chitta' },
  { pattern: /\badangal\b/i, label: 'adangal' },
  { pattern: /\b(?:tax receipt|land tax receipt)\b/i, label: 'tax receipt' },
  { pattern: /\bwill\b/i, label: 'will' },
  { pattern: /பட்டா/u, label: 'பட்டா' },
  { pattern: /பத்திரம்/u, label: 'பத்திரம்' },
  { pattern: /சிட்டா/u, label: 'சிட்டா' },
  { pattern: /அடங்கல்/u, label: 'அடங்கல்' },
]

const tamilLocations = ['கோவில்பட்டி', 'சென்னை', 'மதுரை', 'கோயம்புத்தூர்', 'திருச்சி']
const englishNumberWords: Record<string, number> = {
  one: 1,
  two: 2,
  three: 3,
  four: 4,
  five: 5,
  six: 6,
  seven: 7,
  eight: 8,
  nine: 9,
  ten: 10,
}

function sentencesOf(text: string): string[] {
  return text.split(/(?<=[.!?。！？])\s+|\r?\n+/u).map((sentence) => sentence.trim()).filter(Boolean)
}

function findSentence(sentences: string[], pattern: RegExp): string | null {
  return sentences.find((sentence) => pattern.test(sentence)) ?? null
}

function relationshipIn(text: string, relationships: Relationship[]): Relationship | null {
  return relationships.find(({ pattern }) => pattern.test(text)) ?? null
}

function hasUserPossessive(text: string, language: Language): boolean {
  return language === 'ta' ? /என்|எங்கள்|நம்/u.test(text) : /\b(?:my|our)\b/i.test(text)
}

function toAsciiDigits(text: string): string {
  return text.replace(/[௦-௯]/gu, (digit) => String('௦௧௨௩௪௫௬௭௮௯'.indexOf(digit)))
}

function factFromSentence<T>(value: T, sourceText: string): ExtractedFact<T> {
  return { value, sourceText }
}

export function extractFacts(transcript: string, language: Language = 'en'): ExtractedFacts {
  const sentences = sentencesOf(transcript)
  const relationships = language === 'ta' ? tamilRelationships : englishRelationships
  const sourceOwnerSentence = sentences.find((sentence) => {
    const hasOwnerRelation = relationshipIn(sentence, relationships) !== null
    const indicatesOwnership =
      /\b(?:owned|owns|owner of|belonged to|was in the ownership of)\b/i.test(sentence) ||
      /(?:உரிமையாளர்|சொந்தமாக|உரிமையில்)/u.test(sentence)
    return hasOwnerRelation && indicatesOwnership
  }) ?? null

  let previousOwner: ExtractedFact<string> = null
  let relationshipToPreviousOwner: ExtractedFact<string> = null
  if (sourceOwnerSentence) {
    const relationship = relationshipIn(sourceOwnerSentence, relationships)
    if (relationship) {
      previousOwner = factFromSentence(relationship.label, sourceOwnerSentence)
      if (hasUserPossessive(sourceOwnerSentence, language)) {
        relationshipToPreviousOwner = factFromSentence(relationship.userRelationToOwner, sourceOwnerSentence)
      }
    }
  } else {
    const namedOwnerSentence = sentences.find((sentence) => /\b[A-Z][\p{L}'-]+\s+(?:owned|owns)\b/u.test(sentence))
    const namedOwnerMatch = namedOwnerSentence?.match(/\b([A-Z][\p{L}'-]+)\s+(?:owned|owns)\b/u)
    if (namedOwnerSentence && namedOwnerMatch?.[1]) {
      previousOwner = factFromSentence(namedOwnerMatch[1], namedOwnerSentence)
    }
  }

  const claimPattern = /\b(?:claim(?:s|ed|ing)?|demand(?:s|ed|ing)?)\b|(?:உரிமை கோரு|கோருகிறார்|கோரினார்|கோருகிறது)/iu
  const claimantSentence = findSentence(sentences, claimPattern)
  let otherPeople: ExtractedFact<CasePerson[]> = null
  if (claimantSentence) {
    const relationship = relationshipIn(claimantSentence, relationships)
    if (relationship) {
      const englishRelationMatch = claimantSentence.match(
        /\b(?:my|our)\s+(?:grandfather|grandpa|grandmother|grandma|father|dad|mother|mom|uncle|aunt|brother|sister|son|daughter)\s+([A-Z][\p{L}'-]+)\b/u,
      )
      const person: CasePerson = {
        name: englishRelationMatch?.[1] ?? null,
        description: relationship.label,
        relationshipToUser: hasUserPossessive(claimantSentence, language) ? relationship.label : null,
        role: 'claimant',
      }
      otherPeople = factFromSentence([person], claimantSentence)
    }
  }

  const extentSentence = sentences.find((sentence) =>
    /(?:\d|[௦-௯]|one|two|three|four|five|six|seven|eight|nine|ten)\s*(?:acres?|ac\b|cents?|சென்ட்|ஏக்கர்|hectares?|ha\b)/iu.test(sentence),
  )
  let landExtent: ExtractedFact<LandExtent> = null
  if (extentSentence) {
    const match = toAsciiDigits(extentSentence).match(
      /(\d+(?:\.\d+)?|one|two|three|four|five|six|seven|eight|nine|ten)\s*(acres?|ac\b|cents?|சென்ட்|ஏக்கர்|hectares?|ha\b)/iu,
    )
    if (match?.[1] && match[2]) {
      const numericAmount = Number(match[1])
      const amount = Number.isNaN(numericAmount)
        ? englishNumberWords[match[1].toLocaleLowerCase()]
        : numericAmount
      const unitText = match[2].toLocaleLowerCase()
      const unit: LandExtent['unit'] = /cent|சென்ட்/u.test(unitText)
        ? 'cents'
        : /hectare|^ha$/u.test(unitText)
          ? 'hectares'
          : 'acres'
      if (amount !== undefined) landExtent = factFromSentence({ amount, unit }, extentSentence)
    }
  }

  const englishLocation = sentences
    .map((sentence) => ({
      sentence,
      match: sentence.match(/\b(?:in|at|near|located in)\s+([A-Z][\p{L}'-]*(?:\s+[A-Z][\p{L}'-]*){0,2})/u),
    }))
    .find(({ match }) => match?.[1])
  const tamilLocation = language === 'ta'
    ? sentences
        .map((sentence) => ({
          sentence,
          match: tamilLocations.find((location) => sentence.includes(location)),
        }))
        .find(({ match }) => match)
    : undefined
  const propertyLocation = englishLocation?.match?.[1]
    ? factFromSentence(englishLocation.match[1], englishLocation.sentence)
    : tamilLocation?.match
      ? factFromSentence(tamilLocation.match, tamilLocation.sentence)
      : null

  const recordedOwnerSentence = findSentence(
    sentences,
    /\b(?:in|under)\s+(?:my\s+)?(?:[\p{L}]+\s+)?[\p{L}]+(?:'s)?\s+name\b|பெயரில்/u,
  )
  let recordedOwner: ExtractedFact<string> = null
  if (recordedOwnerSentence) {
    const recordedRelationship = relationshipIn(recordedOwnerSentence, relationships)
    const englishRecorded = recordedOwnerSentence.match(
      /\b(?:in|under)\s+(?:my\s+)?(grandfather|grandpa|grandmother|grandma|father|dad|mother|mom|uncle|aunt|brother|sister)'s\s+name\b/i,
    )
    const recordedValue = recordedRelationship?.label ?? englishRecorded?.[1]?.toLocaleLowerCase() ?? null
    if (recordedValue) recordedOwner = factFromSentence(recordedValue, recordedOwnerSentence)
  }

  const events: CaseEvent[] = []
  for (const sentence of sentences) {
    const digitsSentence = toAsciiDigits(sentence)
    const dateMatch = digitsSentence.match(/\b(?:19|20)\d{2}\b/u)
    const isDeath = /\b(?:died|dead|passed away|death)\b|இறந்த|மறைந்த|இறப்பு/iu.test(sentence)
    const isClaim = claimPattern.test(sentence)
    if (dateMatch || isDeath || isClaim) {
      events.push({
        kind: isDeath ? 'death' : isClaim ? 'claim' : 'other',
        date: dateMatch?.[0] ?? null,
        description: sentence,
      })
    }
  }
  const relevantDatesAndEvents = events.length
    ? factFromSentence(events, events.map((event) => event.description).join('\n'))
    : null

  const documentsBySentence = new Map<string, Set<string>>()
  for (const sentence of sentences) {
    for (const document of documentTerms) {
      if (document.pattern.test(sentence)) {
        const found = documentsBySentence.get(sentence) ?? new Set<string>()
        found.add(document.label)
        documentsBySentence.set(sentence, found)
      }
    }
  }
  const documentValues = [...new Set([...documentsBySentence.values()].flatMap((values) => [...values]))]
  const documentSource = [...documentsBySentence.keys()].join('\n')
  const availableDocuments = documentValues.length
    ? factFromSentence(documentValues, documentSource)
    : null

  const actionTerms = [
    /\b(?:filed|submitted|complained|contacted|visited|applied|reported|went to court|sent a notice)\b/i,
    /(?:புகார் அளித்த|விண்ணப்பித்த|தொடர்பு கொண்ட|சென்றேன்|சென்றோம்)/u,
  ]
  const actionSentences = sentences.filter((sentence) => actionTerms.some((pattern) => pattern.test(sentence)))
  const actionsAlreadyTaken = actionSentences.length
    ? factFromSentence(actionSentences, actionSentences.join('\n'))
    : null

  return {
    previousOwner,
    relationshipToPreviousOwner,
    otherPeople,
    propertyLocation,
    landExtent,
    recordedOwner,
    relevantDatesAndEvents,
    availableDocuments,
    actionsAlreadyTaken,
  }
}
