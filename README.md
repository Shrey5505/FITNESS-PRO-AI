# FITNESS PRO AI

A mobile-first Indian fitness dashboard built with React, TypeScript, Vite, Tailwind CSS and Recharts. It includes personalized fitness calculations, Indian meal ideas, an assessed exercise library, a daily tracker and weekly progress charts.

## Run locally

```bash
npm install
npm run dev
```

Open the URL Vite prints (usually http://localhost:5173).

## GitHub Codespaces

Create a Codespace from this repository, then run `npm install` and `npm run dev` in the terminal. Vite is configured to listen on `0.0.0.0`; Codespaces will offer to forward port `5173`.

## Features

- Switch between male and female fitness sections and save your profile and goals.
- Calculate BMI, BMR, estimated maintenance calories, and a target-weight timeline.
- Filter Indian meal ideas by vegetarian, eggetarian, or non-vegetarian preference.
- Complete a health assessment before first accessing the dashboard or exercise library; update the saved assessment from your profile at any time.
- Browse a structured 90-exercise library across eight muscle groups, filtered by location, equipment, difficulty, and health screening.
- Choose from weight loss, fat loss, cardio, stamina, strength, general fitness, toning, mobility, and maintenance goals.
- RA users get joint-aware weight-loss, cardio, strength, general-fitness, and recovery plans alongside the regular screened exercise library.
- Track water, manually logged steps, food calories and protein, workout minutes, cardio, strength sessions, and estimated workout calories, with data saved in this browser.
- Log weigh-ins and review your recent weekly weight trend.

Profile, health assessment, and activity data stay in browser local storage. Calculations are general estimates, not medical advice. No paid APIs or external accounts are required.

## Exercise library demonstrations

The Training page includes all 90 exercises across Chest, Back, Biceps, Triceps, Legs, Abs, Forearm, and Lats. Each has two exercise-specific human photos presented as labeled photo instructions, along with equipment, muscle groups, sets/reps/rest, technique, common mistakes, safety notes, and beginner/intermediate/advanced variations. The images are lazy-loaded and bundled locally.

No suitable licensed 3–9 second movement video or animated asset is included. The UI explicitly labels this gap and uses the existing exercise-specific photo instructions as a fallback; it never simulates motion by repeating still images. Photos are shared across profiles because the source dataset does not provide verified gender-matched alternatives. See [`public/assets/exercises/ASSET_SOURCES.md`](./public/assets/exercises/ASSET_SOURCES.md) for attribution and license details. Exercise metadata is maintained in [`public/data/exercise-library.json`](./public/data/exercise-library.json), loaded only when the Training page is opened.

## Health screening and limitations

The assessment records condition answers, affected joint areas, clinician restrictions, medical clearance, and symptom/activity responses in the browser profile. Screening applies exercise-specific movement rules and hides potential conflicts or uncertain matches from recommendations; explanations are available on the Training page. Severe or acute pain suppresses all exercise recommendations and advises medical evaluation.

This is a conservative screening aid, not a diagnosis or a clinical decision system. It cannot determine fracture healing, interpret detailed clinician instructions, assess technique or individual disease status, or establish that any exercise is medically safe. A “recommended” item means only that the implemented rules did not identify a screening flag. Ask a qualified clinician for individualized advice, especially for arthritis/RA, osteoporosis, previous fracture, recent surgery, pain, or activity restrictions. No automated rule can guarantee a safe exercise.

## RA fitness plans and tracking

The Training page offers separate RA weight-loss, cardio, strength, general-fitness, and mobility/recovery plans. Cardio, strength, and supported alternatives are screened against the affected joint areas saved in the assessment. Duration and effort can be adjusted; begin gently and progress only when activity remains comfortable. Symptom feedback switches the plan to recovery mode, where rest is an option and normal cardio/strength is paused. Severe or acute pain suppresses workout suggestions.

The existing dashboard remains available for RA users. Steps are manual entries because device synchronization is not implemented. Daily expenditure and workout calories are profile-based estimates, not measured values. No medication, disease activity, or weight response is inferred from an RA diagnosis.
