let audioCtx = null;

function getAudioContext() {
  if (typeof window === "undefined") return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(freq, duration, type = "sine", gainLevel = 0.08, delay = 0) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + duration + 0.02);
}

export function playSound(kind, enabled) {
  if (!enabled) return;

  try {
    switch (kind) {
      case "correct":
        playTone(523.25, 0.14, "triangle", 0.09, 0);
        playTone(659.25, 0.22, "triangle", 0.09, 0.08);
        break;
      case "incorrect":
        playTone(260, 0.16, "sawtooth", 0.055, 0);
        playTone(195, 0.24, "sawtooth", 0.055, 0.09);
        break;
      case "skip":
        playTone(320, 0.14, "sine", 0.05, 0);
        break;
      case "hint":
        playTone(587.33, 0.1, "sine", 0.06, 0);
        playTone(880, 0.16, "sine", 0.05, 0.06);
        break;
      case "tick":
        playTone(760, 0.05, "sine", 0.03, 0);
        break;
      case "finish":
        playTone(523.25, 0.16, "triangle", 0.08, 0);
        playTone(659.25, 0.16, "triangle", 0.08, 0.1);
        playTone(783.99, 0.16, "triangle", 0.08, 0.2);
        playTone(1046.5, 0.34, "triangle", 0.09, 0.3);
        break;
      default:
        break;
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}
