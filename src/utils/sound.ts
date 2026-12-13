// Zero-latency Web Audio player for ./assets/turn.mp3 and crisp interaction sounds

let audioCtx: AudioContext | null = null;
let turnBuffer: AudioBuffer | null = null;
let loadingPromise: Promise<void> | null = null;
let fallbackAudio: HTMLAudioElement | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctor) {
      audioCtx = new Ctor();
    }
  }
  return audioCtx;
}

export function preloadTurnSound(): void {
  if (typeof window === 'undefined') return;

  if (!fallbackAudio) {
    fallbackAudio = new Audio('./assets/turn.mp3');
    fallbackAudio.preload = 'auto';
  }

  if (loadingPromise || turnBuffer) return;

  const ctx = getAudioContext();
  if (!ctx) return;

  loadingPromise = fetch('./assets/turn.mp3')
    .then((res) => {
      if (!res.ok) throw new Error('Failed to load turn.mp3');
      return res.arrayBuffer();
    })
    .then((buf) => ctx.decodeAudioData(buf))
    .then((decoded) => {
      turnBuffer = decoded;
    })
    .catch(() => {
      // Fallback HTMLAudioElement stays available
    });
}

export function unlockAudio(): void {
  const ctx = getAudioContext();
  if (ctx && ctx.state === 'suspended') {
    void ctx.resume();
  }
  preloadTurnSound();
}

export function playTurnSound(): void {
  const ctx = getAudioContext();
  if (ctx && turnBuffer) {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    const source = ctx.createBufferSource();
    source.buffer = turnBuffer;
    const gain = ctx.createGain();
    gain.gain.value = 0.85;
    source.connect(gain);
    gain.connect(ctx.destination);
    source.start(0);
    return;
  }

  if (fallbackAudio) {
    try {
      fallbackAudio.currentTime = 0;
      void fallbackAudio.play();
    } catch {
      // Ignore autoplay blocks
    }
  } else {
    const audio = new Audio('./assets/turn.mp3');
    void audio.play().catch(() => {});
  }
}

export function playSoftTone(freq = 540, duration = 0.08, type: OscillatorType = 'sine'): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export function playSuccessChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    void ctx.resume();
  }
  const notes = [523.25, 659.25, 783.99];
  notes.forEach((n, idx) => {
    const start = ctx.currentTime + idx * 0.07;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(n, start);
    gain.gain.setValueAtTime(0.09, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.18);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(start);
    osc.stop(start + 0.18);
  });
}
