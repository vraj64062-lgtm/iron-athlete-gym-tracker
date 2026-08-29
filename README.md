# 🔥 Iron Athlete — AI Gym Workout Tracker

A multi-user gym workout tracker that goes beyond note-taking: plan splits, log every set, break personal records, and get an **AI-generated monthly coaching report** powered by Gemini.

Built with React, TypeScript, Firebase, and Tailwind — dark, high-energy "gym freak" UI with animated feedback on every action.

---

## ✨ Features

- **Authentication** — email/password sign-up & login via Firebase Auth, plus a guest/demo mode. Every user's data is fully isolated.
- **Calendar Dashboard** — monthly view with color-coded attendance (completed / missed / rest).
- **Workout Planning** — assign a split (Push/Pull/Legs, Chest+Biceps, etc.) to any day, and save reusable weekly templates.
- **Exercise Logging** — log weight, reps, and sets per exercise, with the previous session shown side-by-side so you can beat it.
- **Personal Records (PRs)** — automatically detects new max weight, max reps, and max training volume per exercise, with a celebration animation.
- **Exercise History** — per-exercise timeline chart of weight/volume progression.
- **Streaks** — current and best workout streak tracking.
- **Body Measurements** — monthly body metrics (weight, chest, waist, arms, etc.) with optional progress photos.
- **Monthly AI Report** — auto-computed stats (total volume, attendance, sets/reps, real PR count, real month-over-month muscle-group improvement %) fed into Gemini to generate a personalized coaching summary: highlights, plateaus, deload suggestions, and next-month targets.

---

## 🧱 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 19 + TypeScript + Vite |
| Styling / Animation | Tailwind CSS + Framer Motion (`motion`) |
| Charts | Recharts |
| Backend | Express (serves the app + a small API for AI calls) |
| Database & Auth | Firebase (Firestore + Firebase Authentication) |
| AI | Google Gemini API (`@google/genai`, server-side only) |

---

## 📂 Project Structure

```
src/
  components/       # UI screens (Calendar, Logger, Reports, Profile, etc.)
  lib/
    firebase.ts          # Firebase app init
    firestoreHelpers.ts  # All Firestore reads/writes + PR & streak logic
    starterExercises.ts  # Seeded exercise library
  types.ts          # Shared TypeScript types
server.ts           # Express server + /api/ai-insights (Gemini proxy)
firestore.rules     # Firestore security rules (per-user data isolation)
```

### Data model (Firestore)

```
users/{uid}                            → profile
users/{uid}/exercises/{exerciseId}     → custom exercises
users/{uid}/workoutDays/{YYYY-MM-DD}   → planned/logged workouts
users/{uid}/personalRecords/{exId}     → best weight/reps/volume per exercise
users/{uid}/measurements/{YYYY-MM}     → monthly body measurements
users/{uid}/monthlyReports/{YYYY-MM}   → cached report + AI insights
users/{uid}/weeklyTemplates/{id}       → reusable weekly split templates
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A [Firebase](https://console.firebase.google.com) project (Firestore + Authentication enabled)
- A [Gemini API key](https://aistudio.google.com/apikey) (free tier is fine)

### 1. Clone & install

```bash
git clone https://github.com/<your-username>/iron-athlete-gym-tracker.git
cd iron-athlete-gym-tracker
npm install
```

### 2. Configure Firebase

Update `firebase-applet-config.json` with your own Firebase project's web app config (Project Settings → General → Your apps → SDK setup and configuration in the Firebase console):

```json
{
  "projectId": "your-project-id",
  "appId": "your-app-id",
  "apiKey": "your-api-key",
  "authDomain": "your-project.firebaseapp.com",
  "storageBucket": "your-project.firebasestorage.app",
  "messagingSenderId": "your-sender-id"
}
```

> Note: the Firebase **client API key is not a secret** — it's meant to be public. What actually protects your data is `firestore.rules`. Deploy the rules to your project:
> ```bash
> npm install -g firebase-tools
> firebase login
> firebase deploy --only firestore:rules
> ```

Enable **Email/Password** (and optionally **Anonymous**) sign-in under Firebase Console → Authentication → Sign-in method.

### 3. Configure the Gemini API key

Copy `.env.example` to `.env` and add your key:

```bash
cp .env.example .env
```

```
GEMINI_API_KEY="your-gemini-api-key"
```

The key is only ever used server-side (`server.ts`) — it's never sent to the browser.

### 4. Run locally

```bash
npm run dev
```

App runs at `http://localhost:3000`.

### 5. Build for production

```bash
npm run build
npm start
```

---

## 🔐 Security Notes

- Firestore rules restrict every document under `users/{uid}` to that authenticated user only — **make sure these are deployed**, not just present in the repo.
- The Gemini API key lives in server-side environment variables only, proxied through `/api/ai-insights`.
- `.env` is gitignored — never commit real API keys. `.env.example` is the template.

---

## 📊 Report Accuracy

The monthly report computes stats directly from real logged data:
- **PRs achieved** — counted from actual `personalRecords` documents whose `achievedAt` date falls in the selected month (not estimated).
- **Muscle-group improvement %** — real month-over-month comparison of total training volume per muscle group vs. the previous month (shows 0% if there's no prior month to compare against, rather than a fabricated number).
- **Exercise progression** — first vs. last logged average weight for each exercise within the month.

---

## 🗺️ Roadmap Ideas

- Progress photo gallery with side-by-side month comparison
- Plateau detection surfaced directly in the UI (not just in the AI text)
- Export monthly report as PDF
- Social/leaderboard mode for gym friends

---

## 📄 License

MIT — feel free to fork and build on this.
