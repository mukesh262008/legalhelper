import type { Copy } from '../i18n/copy'
import type { SpeechLocale } from '../types/case'
import type { BrowserRecognition, RecognitionResultEvent } from '../types/speech'

type RecognitionCtor = new () => BrowserRecognition

function recognitionCtor(): RecognitionCtor | null {
  if (typeof window === 'undefined') return null
  return window.SpeechRecognition ?? window.webkitSpeechRecognition ?? null
}

export function isRecognitionSupported(): boolean {
  return recognitionCtor() !== null
}

export function isSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window
}

export function createRecognizer(locale: SpeechLocale): BrowserRecognition {
  const Ctor = recognitionCtor()
  if (!Ctor) {
    throw new Error('unsupported')
  }
  const recognition = new Ctor()
  recognition.lang = locale
  recognition.continuous = true
  recognition.interimResults = true
  return recognition
}

export async function requestMicrophone(): Promise<void> {
  if (!window.isSecureContext) {
    throw new Error('insecure')
  }
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('no-microphone')
  }
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
  stream.getTracks().forEach((track) => track.stop())
}

export function describeSpeechError(error: string, messages: Copy): string {
  switch (error) {
    case 'not-allowed':
    case 'service-not-allowed':
      return messages.permissionBlocked
    case 'audio-capture':
    case 'no-microphone':
      return messages.noMicrophone
    case 'no-speech':
      return messages.noSpeech
    case 'network':
      return messages.network
    case 'insecure':
      return messages.insecure
    case 'unsupported':
      return messages.micUnsupported
    case 'empty':
      return messages.nothingToRead
    case 'speak-unsupported':
      return messages.speakUnsupported
    case 'no-tamil-voice':
      return messages.noTamilVoice
    case 'generic':
      return messages.generic
    case 'could-not-start':
      return messages.couldNotStart
    case 'aborted':
      return ''
    default:
      return messages.couldNotStart
  }
}

export function readResults(event: RecognitionResultEvent): { finals: string; interim: string } {
  let finals = ''
  let interim = ''
  for (let i = event.resultIndex; i < event.results.length; i += 1) {
    const result = event.results[i]
    const text = result[0]?.transcript ?? ''
    if (result.isFinal) finals += text
    else interim += text
  }
  return { finals, interim }
}

const VOICE_LOAD_MS = 1500

type VoiceLike = { lang: string }

let cachedVoices: SpeechSynthesisVoice[] = []
let watchingVoices = false
let voiceListSettled = false

function voiceLang(voice: VoiceLike): string {
  return voice.lang.toLowerCase().replace(/_/g, '-')
}

function isTamilVoice(voice: VoiceLike): boolean {
  return voiceLang(voice).startsWith('ta')
}

export function selectVoice<T extends VoiceLike>(voices: readonly T[], locale: SpeechLocale): T | null {
  if (locale === 'ta-IN') {
    const tamil = voices.filter((voice) => isTamilVoice(voice))
    return (
      tamil.find((voice) => voiceLang(voice) === 'ta-in') ??
      tamil.find((voice) => voiceLang(voice).startsWith('ta-in')) ??
      tamil[0] ??
      null
    )
  }

  const english = voices.filter((voice) => voiceLang(voice).startsWith('en'))
  return (
    english.find((voice) => voiceLang(voice) === 'en-in') ??
    english.find((voice) => voiceLang(voice).startsWith('en-in')) ??
    english[0] ??
    null
  )
}

function rememberVoices(): SpeechSynthesisVoice[] {
  const voices = window.speechSynthesis.getVoices()
  if (voices.length > 0) cachedVoices = voices
  return cachedVoices
}

export function watchVoices(): void {
  if (!isSynthesisSupported() || watchingVoices) return
  watchingVoices = true
  rememberVoices()
  window.speechSynthesis.addEventListener('voiceschanged', rememberVoices)
}

function voicesReady(locale: SpeechLocale): boolean {
  const voices = rememberVoices()
  if (locale === 'ta-IN') return voices.some((voice) => isTamilVoice(voice))
  return voices.length > 0
}

function loadVoices(locale: SpeechLocale): Promise<SpeechSynthesisVoice[]> {
  watchVoices()
  if (voicesReady(locale)) return Promise.resolve(cachedVoices)
  if (locale === 'ta-IN' && voiceListSettled) return Promise.resolve(cachedVoices)

  return new Promise((resolve) => {
    const synth = window.speechSynthesis
    const finish = () => {
      window.clearTimeout(timer)
      synth.removeEventListener('voiceschanged', onChange)
      voiceListSettled = true
      resolve(rememberVoices())
    }
    const onChange = () => {
      if (voicesReady(locale)) finish()
    }
    const timer = window.setTimeout(finish, VOICE_LOAD_MS)
    synth.addEventListener('voiceschanged', onChange)
    synth.getVoices()
  })
}

export async function speak(text: string, locale: SpeechLocale): Promise<void> {
  if (!isSynthesisSupported()) {
    throw new Error('unsupported')
  }
  const trimmed = text.trim()
  if (!trimmed) {
    throw new Error('empty')
  }

  const voices = await loadVoices(locale)
  const voice = selectVoice(voices, locale)
  if (locale === 'ta-IN' && !voice) {
    throw new Error('no-tamil-voice')
  }

  const synth = window.speechSynthesis
  synth.cancel()

  await new Promise<void>((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(trimmed)
    utterance.lang = locale
    if (voice) utterance.voice = voice
    utterance.rate = locale === 'ta-IN' ? 0.9 : 1
    utterance.pitch = 1
    utterance.onend = () => resolve()
    utterance.onerror = (event) => {
      if (event.error === 'canceled' || event.error === 'interrupted') {
        resolve()
        return
      }
      if (locale === 'ta-IN' && (event.error === 'language-unavailable' || event.error === 'voice-unavailable')) {
        reject(new Error('no-tamil-voice'))
        return
      }
      reject(new Error('speak-failed'))
    }
    synth.speak(utterance)
    if (synth.paused) synth.resume()
  })
}

export function stopSpeaking(): void {
  if (isSynthesisSupported()) window.speechSynthesis.cancel()
}

export function whenVoicesReady(): Promise<void> {
  if (!isSynthesisSupported()) return Promise.resolve()
  watchVoices()
  return loadVoices('ta-IN').then(() => undefined)
}
