import type { CaseFact, CaseFacts, CaseCategory, StructuredCaseDraft } from '../types/case'
import type { Copy } from '../i18n/copy'

type FactRow = {
  label: string
  fact: CaseFact<unknown>
  displayValue: string | null
}

type CaseDraftPanelProps = {
  analysis: StructuredCaseDraft
  messages: Copy
}

function categoryLabel(category: CaseCategory, messages: Copy): string {
  switch (category) {
    case 'land_dispute':
      return messages.categoryLand
    case 'inheritance_dispute':
      return messages.categoryInheritance
    case 'unsupported':
      return messages.categoryUnsupported
    case 'unknown':
      return messages.categoryUnknown
  }
}

function statusLabel(status: CaseFact<unknown>['status'], messages: Copy): string {
  switch (status) {
    case 'reported':
      return messages.statusReported
    case 'confirmed':
      return messages.statusConfirmed
    case 'unknown':
      return messages.statusUnknown
    case 'conflicting':
      return messages.statusConflicting
  }
}

function factRows(facts: CaseFacts, messages: Copy): FactRow[] {
  const people = facts.otherPeople.value?.map((person) =>
    [
      person.name
        ? person.relationshipToUser
          ? `${person.name} (${person.relationshipToUser})`
          : person.name
        : person.description,
      person.role,
    ]
      .filter(Boolean)
      .join(' · '),
  )
  const extent = facts.landExtent.value
  const events = facts.relevantDatesAndEvents.value?.map((event) =>
    event.date ? `${event.date}: ${event.description}` : event.description,
  )

  return [
    { label: messages.previousOwner, fact: facts.previousOwner, displayValue: facts.previousOwner.value },
    {
      label: messages.relationshipToPreviousOwner,
      fact: facts.relationshipToPreviousOwner,
      displayValue: facts.relationshipToPreviousOwner.value,
    },
    {
      label: messages.otherPeople,
      fact: facts.otherPeople,
      displayValue: people?.join('; ') ?? null,
    },
    { label: messages.propertyLocation, fact: facts.propertyLocation, displayValue: facts.propertyLocation.value },
    {
      label: messages.landExtent,
      fact: facts.landExtent,
      displayValue: extent ? `${extent.amount} ${extent.unit}` : null,
    },
    { label: messages.recordedOwner, fact: facts.recordedOwner, displayValue: facts.recordedOwner.value },
    {
      label: messages.relevantDatesAndEvents,
      fact: facts.relevantDatesAndEvents,
      displayValue: events?.join('\n') ?? null,
    },
    {
      label: messages.availableDocuments,
      fact: facts.availableDocuments,
      displayValue: facts.availableDocuments.value?.join(', ') ?? null,
    },
    {
      label: messages.actionsAlreadyTaken,
      fact: facts.actionsAlreadyTaken,
      displayValue: facts.actionsAlreadyTaken.value?.join('\n') ?? null,
    },
  ]
}

export function CaseDraftPanel({ analysis, messages }: CaseDraftPanelProps) {
  const rows = factRows(analysis.facts, messages)
  const identifiedRows = rows.filter((row) => row.fact.status !== 'unknown' && row.displayValue)
  const missingRows = rows.filter((row) => row.fact.status === 'unknown' || !row.displayValue)

  return (
    <section
      aria-labelledby="case-draft-heading"
      className="rounded-3xl border border-[#d9d1c5] bg-[#fffdf9] p-4 shadow-[0_10px_30px_rgba(60,40,20,0.05)]"
    >
      <h2 id="case-draft-heading" className="font-serif text-xl font-semibold text-[#1c1915]">
        {messages.analysisTitle}
      </h2>
      <div className="mt-4 rounded-2xl bg-[#f4f0e8] px-3 py-3">
        <h3 className="text-sm font-semibold text-[#1c1915]">{messages.detectedCategory}</h3>
        <p className="mt-1 text-sm text-[#3f3a34]">{categoryLabel(analysis.category, messages)}</p>
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-semibold text-[#1c1915]">{messages.extractedFacts}</h3>
        {identifiedRows.length ? (
          <dl className="mt-2 space-y-3">
            {identifiedRows.map((row) => (
              <div key={row.label} className="border-b border-[#ece5da] pb-3 last:border-0">
                <dt className="text-sm font-medium text-[#4a453f]">{row.label}</dt>
                <dd className="mt-1 whitespace-pre-line text-sm text-[#1c1915]">{row.displayValue}</dd>
                <p className="mt-1 text-xs text-[#6b645c]">
                  {statusLabel(row.fact.status, messages)} · “{row.fact.sourceText}”
                </p>
              </div>
            ))}
          </dl>
        ) : (
          <p className="mt-2 text-sm text-[#6b645c]">{messages.notFound}</p>
        )}
      </div>

      <div className="mt-5">
        <h3 className="text-sm font-semibold text-[#1c1915]">{messages.unknownFacts}</h3>
        <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-[#5c564e]">
          {missingRows.map((row) => (
            <li key={row.label}>{row.label}</li>
          ))}
        </ul>
      </div>

      <div className="mt-5 border-t border-[#ece5da] pt-4">
        <h3 className="text-sm font-semibold text-[#1c1915]">{messages.originalTranscript}</h3>
        <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-[#5c564e]">{analysis.transcript}</p>
      </div>
    </section>
  )
}
