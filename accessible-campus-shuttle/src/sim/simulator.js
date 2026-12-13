// Simulated "backend". Every response here is produced locally with timers.
// No network requests, database or live service are used.
import {
  PICKUP_WINDOWS,
  NO_SERVICE_ALTERNATIVES,
  LATER_TIMES,
} from '../data/mockData.js';

let speed = 1; // 1 = realistic demo pace, 0.25 = fast mode for reviewers
export const setSpeed = (s) => { speed = s; };
export const wait = (ms) => new Promise((r) => setTimeout(r, ms * speed));

// Simulated trip search (UC-1 steps c and d).
export async function searchPickupTimes({ when, needs }) {
  await wait(1200);
  const list = PICKUP_WINDOWS[when] || [];
  const later = LATER_TIMES.find((t) => t.id === when);
  if (later && later.noService) {
    return { windows: [], hidden: [], noService: NO_SERVICE_ALTERNATIVES };
  }
  // FR-6: never offer a shuttle that cannot board the rider.
  const boardable = (w) => !(needs.space && !w.hasSpace);
  return {
    windows: list.filter(boardable),
    hidden: list.filter((w) => !boardable(w)),
    noService: null,
  };
}

// Simulated booking + payment confirmation (UC-1 step f).
export async function confirmBooking(window) {
  await wait(1000);
  return { ok: true, bookingId: 'CS-' + window.shuttle.replace('S-', '') + '-4417' };
}

// Simulated problem report (FR-5): returns a ticket with status steps.
export async function submitReport() {
  await wait(1000);
  return { ticket: 'BR-20931' };
}

// Runs a timed sequence of steps; returns a cancel function.
export function runSequence(steps, onStep) {
  const timers = [];
  let t = 0;
  steps.forEach((s, i) => {
    t += s.after;
    timers.push(setTimeout(() => onStep(s, i), t * speed));
  });
  return () => timers.forEach(clearTimeout);
}

// ---------- Multi-channel cues (FR-4) ----------
// Vibration uses the real Vibration API where the browser supports it
// (most Android browsers); speech uses the browser's speech synthesis.
export const PATTERNS = {
  confirm: [120, 80, 120],
  alert: [600, 200, 600, 200, 600],
  trip: [500, 150, 150, 150, 500],
  info: [150],
};

export function vibrate(pattern) {
  try { if (navigator.vibrate) navigator.vibrate(pattern); } catch { /* not supported */ }
}

export function speak(text) {
  try {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  } catch { /* not supported */ }
}

let audioCtx;
export function chime() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    [660, 880].forEach((f, i) => {
      const o = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      o.frequency.value = f;
      o.connect(g); g.connect(audioCtx.destination);
      const t0 = audioCtx.currentTime + i * 0.35;
      g.gain.setValueAtTime(0.0001, t0);
      g.gain.exponentialRampToValueAtTime(0.25, t0 + 0.03);
      g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.3);
      o.start(t0); o.stop(t0 + 0.32);
    });
  } catch { /* audio not available */ }
}
