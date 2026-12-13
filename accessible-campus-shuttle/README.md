# Accessible Campus Shuttle (CECS 448, Group 6)

Final UI implementation for Assignment 4: a rider app for an accessible, on-demand autonomous campus shuttle (RFP 5). It implements three use cases from Assignment 2 with fictional data and simulated system behavior. There is no backend, database, or connection to real vehicles, locations, payments or people.

**Live site:** `[paste the deployed URL here]`

## Use cases implemented

| Use case | Rider | Start in the Reviewer controls |
| --- | --- | --- |
| UC-1 Book a ride (routine) | Maya, power-wheelchair user | Start UC-1 |
| UC-2 Find and board the right shuttle | David, blind screen-reader user | Start UC-2 |
| UC-3 Ramp fails at pickup (high stress) | Maya | Start UC-3 (variants: no replacement nearby, no signal) |

The **Reviewer controls** panel beside the phone is not part of the rider app. It resets the app to each use case's starting point and switches simulated conditions.

## Tools and dependencies

- JavaScript (ES2022), JSX and CSS
- [React 18](https://react.dev) for the UI
- [Vite 5](https://vitejs.dev) for the dev server and production build
- Node.js 18 or newer and npm to install and build
- No other runtime libraries. Browser APIs used when available: Vibration API (real vibration on most Android phones), Speech Synthesis (spoken cues), Web Audio (shuttle chime).

## Run it locally

```bash
npm install
npm run dev        # development server at http://localhost:5173
npm run build      # production build into dist/
npm run preview    # serve the production build at http://localhost:4173
```

The built `dist/` folder is a static site. It uses relative paths, so it works from any host or subfolder.

## Where the mock data and simulated responses live

| File | What it holds |
| --- | --- |
| `src/data/mockData.js` | All fictional data: riders and saved needs, places, pickup windows, replacement shuttle, staffed van, support agent, David's trip and walking steps, past trips, report categories, ride line number |
| `src/sim/simulator.js` | Simulated "backend": trip search, booking confirmation, report submission (timed promises), timed status sequences, and the vibration, speech and chime cues |

App state (bookings, saved needs, recovery status) is kept in memory in `src/App.jsx` and resets when the page reloads.

## Project structure

```
src/
  App.jsx              navigation, app state, app bar, cue banner, tab bar
  ReviewerPanel.jsx    reviewer controls (outside the rider app)
  components.jsx       shared UI: buttons, tags, status steps, dialog, spinner
  AppContext.jsx       React context
  screens/
    Booking.jsx        UC-1: Home, Plan trip, Pickup times, Waitlist, Review, Booked, Trip status, On board
    Recovery.jsx       UC-3: Ramp alert, New pickup point, Talk to a person (call and text chat)
    David.jsx          UC-2: Walking directions, At the stop
    Account.jsx        My needs, Help, Report a problem, Trips
  data/mockData.js     fictional data
  sim/simulator.js     simulated responses
  styles.css           styles, light and dark themes
```

## Deploy

**Netlify (recommended):** push this folder to a GitHub repository, then in Netlify choose *Add new site → Import an existing project → GitHub* and pick the repository. `netlify.toml` sets the build command (`npm run build`) and publish folder (`dist`). Alternatively, run `npm run build` and drag the `dist` folder onto Netlify's *Deploy manually* area.

**GitHub Pages:** push to GitHub, then in the repository go to *Settings → Pages → Build and deployment* and choose *GitHub Actions*. The included workflow `.github/workflows/deploy.yml` builds and publishes on every push to `main`.

No passwords, API keys or other secrets are used or needed.
