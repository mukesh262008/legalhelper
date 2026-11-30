import { useCallback, useEffect, useRef, useState } from 'react'
import type { Copy } from '../i18n/copy'
import {
  createRecognizer,
  describeSpeechError,
  isRecognitionSupported,
  isSynthesisSupported,
  readResults,
  requestMicrophone,
  speak,
  stopSpeaking,
  whenVoicesReady,
} from '../services/speechService'
import type { Language } from '../types/case'
import { speechLocale } from '../types/case'
import type { BrowserRecognition } from '../types/speech'

type UseSpeechOptions = {
  language: Language
  messages: Copy
  onFinal: (text: string) => void
}

function permissionCode(error: unknown): string {
  if (error instanceof DOMException) {
    if (error.name === 'NotAllowedError' || error.name === 'SecurityError') return 'not-allowed'
    if (error.name === 'NotFoundError' || error.name === 'OverconstrainedError') return 'no-microphone'
  }
  if (error instanceof Error && (error.message === 'insecure' || error.message === 'no-microphone')) {
    return error.message
  }
  return 'not-allowed'
}

export function useSpeech({ language, messages, onFinal }: UseSpeechOptions) {
  const [supported, setSupported] = useState(true)
  const [canSpeak, setCanSpeak] = useState(true)
  const [listening, setListening] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [interim, setInterim] = useState('')
  const [errorCode, setErrorCode] = useState<string | null>(null)
  const error = errorCode ? describeSpeechError(errorCode, messages) : null
  const recognitionRef = useRef<BrowserRecognition | null>(null)
  const keepListening = useRef(false)
  const onFinalRef = useRef(onFinal)

  useEffect(() => {
    onFinalRef.current = onFinal
  }, [onFinal])

  useEffect(() => {
    setSupported(isRecognitionSupported())
    setCanSpeak(isSynthesisSupported())
    void whenVoicesReady()
  }, [])

  const stopListening = useCallback(() => {
    keepListening.current = false
    recognitionRef.current?.stop()
    setListening(false)
    setInterim('')
  }, [])

  const startListening = useCallback(async () => {
    setErrorCode(null)
    if (!isRecognitionSupported()) {
      setSupported(false)
      setErrorCode('unsupported')
      return
    }

    try {
      await requestMicrophone()
    } catch (caught) {
      setErrorCode(permissionCode(caught))
      return
    }

    recognitionRef.current?.abort()
    const recognition = createRecognizer(speechLocale(language))
    recognitionRef.current = recognition
    keepListening.current = true

    recognition.onresult = (event) => {
      const { finals, interim: heard } = readResults(event)
      if (finals.trim()) {
        onFinalRef.current(finals.trim())
      }
      setInterim(heard.trim())
    }

    recognition.onerror = (event) => {
      if (event.error === 'no-speech' || event.error === 'aborted') return
      if (event.error === 'not-allowed' || event.error === 'audio-capture' || event.error === 'network') {
        keepListening.current = false
      }
      setErrorCode(event.error)
    }

    recognition.onend = () => {
      setInterim('')
      if (!keepListening.current) {
        setListening(false)
        return
      }
      try {
        recognition.start()
      } catch {
        keepListening.current = false
        setListening(false)
        setErrorCode('could-not-start')
      }
    }

    try {
      recognition.start()
      setListening(true)
    } catch {
      keepListening.current = false
      setListening(false)
      setErrorCode('could-not-start')
    }
  }, [language])

  const toggleListening = useCallback(() => {
    if (listening) stopListening()
    else void startListening()
  }, [listening, startListening, stopListening])

  const readAloud = useCallback(
    async (text: string) => {
      setErrorCode(null)
      if (!text.trim()) {
        setErrorCode('empty')
        return
      }
      if (!isSynthesisSupported()) {
        setCanSpeak(false)
        setErrorCode('speak-unsupported')
        return
      }
      stopListening()
      setSpeaking(true)
      try {
        await speak(text, speechLocale(language))
      } catch (caught) {
        if (caught instanceof Error && caught.message === 'empty') {
          setErrorCode('empty')
        } else if (caught instanceof Error && caught.message === 'unsupported') {
          setErrorCode('speak-unsupported')
        } else if (caught instanceof Error && caught.message === 'no-tamil-voice') {
          setErrorCode('no-tamil-voice')
        } else {
          setErrorCode('generic')
        }
      } finally {
        setSpeaking(false)
      }
    },
    [language, stopListening],
  )

  const cancelReading = useCallback(() => {
    stopSpeaking()
    setSpeaking(false)
  }, [])

  useEffect(() => {
    return () => {
      keepListening.current = false
      recognitionRef.current?.abort()
      stopSpeaking()
    }
  }, [])

  useEffect(() => {
    if (!listening) return
    stopListening()
    // Restart is intentional: a language change must drop the recognizer that was started in the previous language.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [language])

  return {
    supported,
    canSpeak,
    listening,
    speaking,
    interim,
    error,
    toggleListening,
    stopListening,
    readAloud,
    cancelReading,
    dismissError: () => setErrorCode(null),
  }
}
