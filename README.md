# KRISHNA — AI Voice Assistant

A responsive, voice-first personal assistant rebuilt with **React**, **Vite**, and **GSAP**. The interface combines a calm dark-teal palette, warm gold accents, an animated assistant orb, speech recognition, and spoken responses.

## Live demo

Try Krishna AI here: **[https://mini-ai-main.onrender.com/](https://mini-ai-main.onrender.com/)**

## Features

- Animated interface and orbital assistant visual powered by GSAP.
- Browser speech recognition with an English (India) locale.
- Text-to-speech responses, with a mute toggle.
- Voice and typed commands for time, date, web search, Wikipedia, and opening common websites.
- Suggested prompts, live clock/date, responsive layout, and reduced-motion support.
- Graceful fallback when speech recognition is unavailable.

## Tech stack

- React 18
- Vite 6
- GSAP 3
- Lucide React
- Web Speech API (browser-native)

## Run locally

Requirements: Node.js 18 or newer.

```bash
npm install
npm run dev
```

Create a production build with `npm run build` and preview it with `npm run preview`.

## Browser notes

Microphone access requires a secure context (HTTPS or localhost) and user permission. Speech recognition support varies by browser; Chrome and Edge are recommended. Text commands remain available if voice recognition is unsupported.

## Project structure

```text
src/
  App.jsx       # Assistant UI, commands, speech features, GSAP motion
  main.jsx      # React entry point
  styles.css    # Responsive visual system
index.html
vite.config.js
package.json
```

## Current command examples

- “What time is it?”
- “What is the date today?”
- “Open YouTube” / “Open Google” / “Open Facebook”
- “Search for [topic]”
- “[topic] Wikipedia”

---

Built with React and GSAP.
