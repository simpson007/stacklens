/** 轻量音效 + 震动，无外部资源依赖 */

let ctx: AudioContext | null = null;
let muted = false;

const MUTE_KEY = "stacklens-sfx-muted";

export function loadMuted() {
  if (typeof window === "undefined") return false;
  return localStorage.getItem(MUTE_KEY) === "1";
}

export function setMuted(v: boolean) {
  muted = v;
  if (typeof window !== "undefined") {
    localStorage.setItem(MUTE_KEY, v ? "1" : "0");
  }
}

export function isMuted() {
  return muted;
}

export function initSfxFromStorage() {
  muted = loadMuted();
}

function getCtx() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const AC =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
  }
  return ctx;
}

function beep(opts: {
  freq: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  when?: number;
}) {
  if (muted) return;
  const c = getCtx();
  if (!c) return;
  if (c.state === "suspended") void c.resume();

  const t0 = c.currentTime + (opts.when ?? 0);
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.type = opts.type ?? "sine";
  osc.frequency.value = opts.freq;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(opts.gain ?? 0.08, t0 + 0.01);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.duration);
  osc.connect(g);
  g.connect(c.destination);
  osc.start(t0);
  osc.stop(t0 + opts.duration + 0.02);
}

export function haptic(ms: number | number[] = 12) {
  if (muted) return;
  if (typeof navigator !== "undefined" && navigator.vibrate) {
    try {
      navigator.vibrate(ms);
    } catch {
      /* ignore */
    }
  }
}

export const sfx = {
  correct() {
    beep({ freq: 660, duration: 0.08, type: "triangle", gain: 0.07 });
    beep({ freq: 880, duration: 0.1, type: "triangle", gain: 0.06, when: 0.07 });
    haptic(10);
  },
  combo(n: number) {
    const base = 700 + Math.min(n, 8) * 40;
    beep({ freq: base, duration: 0.06, type: "square", gain: 0.05 });
    beep({ freq: base * 1.25, duration: 0.1, type: "square", gain: 0.05, when: 0.05 });
    haptic([8, 30, 12]);
  },
  wrong() {
    beep({ freq: 220, duration: 0.12, type: "sawtooth", gain: 0.05 });
    beep({ freq: 160, duration: 0.15, type: "sawtooth", gain: 0.04, when: 0.08 });
    haptic(40);
  },
  tick() {
    beep({ freq: 900, duration: 0.03, type: "sine", gain: 0.03 });
  },
  clear() {
    [523, 659, 784, 1046].forEach((f, i) => {
      beep({ freq: f, duration: 0.12, type: "triangle", gain: 0.06, when: i * 0.09 });
    });
    haptic([15, 40, 15, 40, 30]);
  },
  chest() {
    beep({ freq: 400, duration: 0.08, gain: 0.06 });
    beep({ freq: 600, duration: 0.1, gain: 0.07, when: 0.08 });
    beep({ freq: 900, duration: 0.18, type: "triangle", gain: 0.08, when: 0.16 });
    haptic([10, 20, 10, 20, 40]);
  },
  click() {
    beep({ freq: 500, duration: 0.03, type: "sine", gain: 0.03 });
  },
};
