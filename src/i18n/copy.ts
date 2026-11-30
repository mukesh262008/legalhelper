import type { Language } from '../types/case'

export type Copy = {
  appName: string
  region: string
  english: string
  tamil: string
  languageLabel: string
  heading: string
  subtitle: string
  tapToSpeak: string
  listening: string
  stop: string
  micUnsupported: string
  typeInstead: string
  backToVoice: string
  readAloud: string
  stopReading: string
  transcriptLabel: string
  placeholder: string
  hearing: string
  sessionNote: string
  nothingToRead: string
  speakUnsupported: string
  noTamilVoice: string
  permissionBlocked: string
  noMicrophone: string
  noSpeech: string
  network: string
  couldNotStart: string
  insecure: string
  generic: string
}

export const copy: Record<Language, Copy> = {
  en: {
    appName: 'Legal Helper',
    region: 'India · case intake',
    english: 'English',
    tamil: 'Tamil',
    languageLabel: 'Language',
    heading: 'Tell us what happened',
    subtitle: 'Speak in your own words. You can edit everything before we go further.',
    tapToSpeak: 'Tap to speak',
    listening: 'Listening…',
    stop: 'Stop listening',
    micUnsupported: 'Voice input is not available in this browser',
    typeInstead: 'Type instead',
    backToVoice: 'Use microphone',
    readAloud: 'Read aloud',
    stopReading: 'Stop reading',
    transcriptLabel: 'Transcript',
    placeholder: 'Your words will appear here. You can also type.',
    hearing: 'Hearing',
    sessionNote: 'Nothing is saved. This stays in your browser until you close the tab.',
    nothingToRead: 'Nothing to read yet.',
    speakUnsupported: 'Reading aloud is not available in this browser.',
    noTamilVoice:
      'No Tamil voice is available in this browser. Install a Tamil (ta-IN) voice in your system speech settings, then try again.',
    permissionBlocked: 'Microphone permission was blocked. Allow the microphone and try again.',
    noMicrophone: 'No microphone was found.',
    noSpeech: 'No speech detected. Try again, or type what happened.',
    network: 'Speech recognition needs a network connection in this browser.',
    couldNotStart: 'Could not start listening.',
    insecure: 'The microphone needs a secure page (https or localhost).',
    generic: 'Something went wrong with speech. You can type what happened.',
  },
  ta: {
    appName: 'Legal Helper',
    region: 'இந்தியா · வழக்கு பதிவு',
    english: 'English',
    tamil: 'தமிழ்',
    languageLabel: 'மொழி',
    heading: 'என்ன நடந்தது என்று சொல்லுங்கள்',
    subtitle: 'உங்கள் சொந்த வார்த்தைகளில் சொல்லுங்கள். அடுத்து செல்வதற்கு முன் எல்லாவற்றையும் திருத்தலாம்.',
    tapToSpeak: 'பேச தட்டவும்',
    listening: 'கேட்கிறது…',
    stop: 'கேட்பதை நிறுத்து',
    micUnsupported: 'இந்த உலாவியில் குரல் உள்ளீடு இல்லை',
    typeInstead: 'தட்டச்சு செய்யுங்கள்',
    backToVoice: 'மைக்ரோஃபோனைப் பயன்படுத்து',
    readAloud: 'உரக்கப் படிக்க',
    stopReading: 'படிப்பதை நிறுத்து',
    transcriptLabel: 'உரை',
    placeholder: 'உங்கள் வார்த்தைகள் இங்கே தோன்றும். நீங்களும் தட்டச்சு செய்யலாம்.',
    hearing: 'கேட்பது',
    sessionNote: 'எதுவும் சேமிக்கப்படவில்லை. இந்த தாவலை மூடும் வரை இது உங்கள் உலாவியில் மட்டுமே இருக்கும்.',
    nothingToRead: 'படிக்க எதுவும் இல்லை.',
    speakUnsupported: 'இந்த உலாவியில் உரக்கப் படித்தல் இல்லை.',
    noTamilVoice:
      'இந்த உலாவியில் தமிழ் குரல் இல்லை. கணினியின் பேச்சு அமைப்பில் தமிழ் (ta-IN) குரலைச் சேர்த்த பிறகு மீண்டும் முயற்சிக்கவும்.',
    permissionBlocked: 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. அனுமதி அளித்து மீண்டும் முயற்சிக்கவும்.',
    noMicrophone: 'மைக்ரோஃபோன் கிடைக்கவில்லை.',
    noSpeech: 'பேச்சு கேட்கவில்லை. மீண்டும் முயற்சிக்கவும், அல்லது தட்டச்சு செய்யுங்கள்.',
    network: 'இந்த உலாவியில் குரல் அறிதலுக்கு இணைய இணைப்பு தேவை.',
    couldNotStart: 'கேட்பதைத் தொடங்க முடியவில்லை.',
    insecure: 'மைக்ரோஃபோனுக்கு பாதுகாப்பான பக்கம் தேவை (https அல்லது localhost).',
    generic: 'குரலில் சிக்கல் ஏற்பட்டது. என்ன நடந்தது என்று தட்டச்சு செய்யலாம்.',
  },
}
