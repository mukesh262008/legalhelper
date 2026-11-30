export interface RecognitionAlternative {
  transcript: string
  confidence: number
}

export interface RecognitionResult {
  isFinal: boolean
  readonly length: number
  [index: number]: RecognitionAlternative
}

export interface RecognitionResultList {
  readonly length: number
  [index: number]: RecognitionResult
}

export interface RecognitionResultEvent extends Event {
  readonly resultIndex: number
  readonly results: RecognitionResultList
}

export interface RecognitionErrorEvent extends Event {
  readonly error: string
  readonly message: string
}

export interface BrowserRecognition extends EventTarget {
  lang: string
  continuous: boolean
  interimResults: boolean
  onresult: ((event: RecognitionResultEvent) => void) | null
  onerror: ((event: RecognitionErrorEvent) => void) | null
  onend: (() => void) | null
  start(): void
  stop(): void
  abort(): void
}
