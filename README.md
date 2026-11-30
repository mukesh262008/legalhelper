# Legal Helper

Mobile-first, voice-first legal case intake for India. Milestone 1 is the foundation and the voice interface: choose English or Tamil, speak or type what happened, edit the transcript, and hear it read back.

Speech recognition and read-aloud use the browser Web Speech API. There is no paid API, API key, account, or database. The case draft stays in memory for the open tab.

This milestone does not extract legal facts.

## Requirements

- Node.js 22+
- A Chromium browser for speech recognition (Chrome or Edge). Firefox and Safari can type and may read aloud, but recognition support varies.
- Microphone permission, on `http://localhost` or `https`

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Production build

```bash
npm run build
npm run preview
```

`npm run preview` also serves the built app on port 3000.

## Docker

```bash
docker compose up --build
```

The container listens on port 3000.

Optional app name (read at **build** time):

```bash
# .env is not required. Copy the example if you want to rename the wordmark.
copy .env.example .env
```

`VITE_APP_NAME` is baked in by Vite during `npm run build`. Changing it for Docker means rebuilding the image.

## How to test

1. Open the app on your phone-sized window or a narrow browser window. The layout is a single column.
2. Switch **English** and **Tamil**. The heading, buttons, errors, and speech language should follow the selection. English keeps the heading “Tell us what happened”.
3. Tap the microphone, allow the microphone, and speak a short sentence. Final words land in the transcript. Words still being recognized show under it as “Hearing”.
4. Tap the microphone again to stop.
5. Edit the transcript by hand.
6. Tap **Type instead**. Listening stops and the transcript field is focused so you can type without the microphone.
7. Tap **Read aloud**. The browser should speak the transcript. Tap **Stop reading** to cancel.
8. Block the microphone in the site settings and tap the mic again. You should see a permission error, and typing should still work.
9. If the browser has no `SpeechRecognition`, the microphone is disabled and the page explains that you can type.
10. Refresh the page. The transcript is gone, because nothing is stored.

## Project layout

- `src/components` — landing screen, language control, microphone, transcript
- `src/hooks/useSpeech.ts` — listening and read-aloud state
- `src/services/speechService.ts` — Web Speech API wrapper
- `src/App.tsx` — in-memory case draft
