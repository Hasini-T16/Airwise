# AirWise: Urban Air Quality Assistant (PromptWars Challenge 6)

Helps families get through severe winter smog: live AQI by city, a personalised plan (outdoor time, masks, ventilation, purifiers, commute, cooking, community), and a plain-language "why it matters" for each action. Optional Gemini chat for follow-up questions.

## Run
Open `index.html` (or deploy the folder to GitHub Pages / Firebase Hosting / Netlify). No build step.

## Test
`node test.js`

## Design
- `advice.js`: pure, tested rules engine (AQI bands, PM2.5 and cigarette equivalence, ranked plan).
- `index.html`: accessible UI (labels, aria-live, skip link, focus rings, dark mode, reduced motion), CSP, escaped output.
- Gemini 2.5 Flash is called only when the user pastes their own key; the key is held in memory, never stored or logged.
- Live data: Open-Meteo geocoding and air-quality APIs (no key).

## Limits
General guidance, not medical advice. AQI scale conversion is approximate.
