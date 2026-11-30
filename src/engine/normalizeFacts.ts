import type { CaseFacts, CaseFact } from '../types/case'
import type { ExtractedFact, ExtractedFacts } from './extractFacts'

function normalize<T>(extracted: ExtractedFact<T>): CaseFact<T> {
  if (!extracted) {
    return { value: null, sourceText: '', status: 'unknown' }
  }
  return { value: extracted.value, sourceText: extracted.sourceText, status: 'reported' }
}

export function normalizeFacts(extracted: ExtractedFacts): CaseFacts {
  return {
    previousOwner: normalize(extracted.previousOwner),
    relationshipToPreviousOwner: normalize(extracted.relationshipToPreviousOwner),
    otherPeople: normalize(extracted.otherPeople),
    propertyLocation: normalize(extracted.propertyLocation),
    landExtent: normalize(extracted.landExtent),
    recordedOwner: normalize(extracted.recordedOwner),
    relevantDatesAndEvents: normalize(extracted.relevantDatesAndEvents),
    availableDocuments: normalize(extracted.availableDocuments),
    actionsAlreadyTaken: normalize(extracted.actionsAlreadyTaken),
  }
}
