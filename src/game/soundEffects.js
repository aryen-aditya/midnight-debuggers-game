// Lightweight Web Audio API sound cues (no external audio files required).

const MUTE_STORAGE_KEY = 'mdg_muted';
let audioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function getInitialMuted() {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveMuted(muted) {
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, String(Boolean(muted)));
  } catch {
    // Ignore storage errors
  }
}

function playTone(freq, startOffset, duration, type = 'sine', peakGain = 0.08) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + startOffset;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playJoinRoom(muted = false) {
  if (muted) return;
  playTone(523.25, 0, 0.14, 'triangle', 0.08); // C5
  playTone(659.25, 0.09, 0.18, 'triangle', 0.08); // E5
}

export function playLandmarkSpark(muted = false) {
  if (muted) return;
  playTone(587.33, 0, 0.12, 'sine', 0.08); // D5
  playTone(739.99, 0.07, 0.12, 'sine', 0.08); // F#5
  playTone(880.0, 0.14, 0.22, 'sine', 0.09); // A5
}

export function playSparkUnlock(muted = false) {
  if (muted) return;
  playTone(523.25, 0, 0.14, 'triangle', 0.09); // C5
  playTone(659.25, 0.08, 0.14, 'triangle', 0.09); // E5
  playTone(783.99, 0.16, 0.16, 'triangle', 0.09); // G5
  playTone(1046.5, 0.24, 0.36, 'triangle', 0.11); // C6
}
