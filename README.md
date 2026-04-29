# Habit Tracker PWA

## Project Overview
A mobile-first Habit Tracker Progressive Web App built with Next.js. It features local persistence, offline support, and deterministic behavior.

## Setup Instructions
1. Clone the repository.
2. Run `npm install` to install dependencies.
3. Run `npx playwright install` to install browser binaries for E2E tests.

## Run Instructions
- Development: `npm run dev`
- Production Build: `npm run build`
- Start Production Server: `npm run start`

## Test Instructions
- Run all tests: `npm run test`
- Unit tests: `npm run test:unit`
- Integration tests: `npm run test:integration`
- E2E tests: `npm run test:e2e`

## Local Persistence Structure
The application uses `localStorage` for data persistence with the following keys:
- `habit-tracker-users`: Stores a JSON array of users.
- `habit-tracker-session`: Stores the current active session (userId and email).
- `habit-tracker-habits`: Stores a JSON array of habits belonging to users.

## PWA Support
Implemented using:
- `manifest.json`: Defines the app name, icons, and display mode.
- `sw.js`: A Service Worker that caches the app shell (`/`, `/login`, `/signup`, `/dashboard`) to allow offline access.
- Registration script in `RootLayout`.

## Trade-offs or Limitations
- **Security**: Local authentication is used instead of a secure server-side auth. Passwords are stored in plain text in `localStorage`.
- **Sync**: Data is local to the browser and device; there is no cross-device synchronization.
- **Storage Limits**: `localStorage` has a size limit (usually ~5MB), which might be exceeded if a user creates thousands of habits or completions.

## Test Mappings
- `tests/unit/slug.test.ts`: Verifies habit slug generation logic.
- `tests/unit/validators.test.ts`: Verifies habit name validation rules.
- `tests/unit/streaks.test.ts`: Verifies streak calculation logic including consecutive days and duplicates.
- `tests/unit/habits.test.ts`: Verifies completion toggling logic without mutation.
- `tests/integration/auth-flow.test.tsx`: Verifies signup, login, and session creation flows.
- `tests/integration/habit-form.test.tsx`: Verifies habit creation, editing, deletion, and completion toggling in the UI.
- `tests/e2e/app.spec.ts`: Verifies end-to-end user journeys including splash redirection, authentication, persistence, and offline support.
