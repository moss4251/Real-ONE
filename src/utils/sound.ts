import turnAudioUrl from '../../assets/turn.mp3';

let audioCtx: AudioContext | null = null;
let decodedBuffer: AudioBuffer | null = null;
let fallbackAudio: HTMLAudioElement | null = null;
let preloadStarted = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioContextClass =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  return audioCtx;
}

export function preloadTurnSound(): void {
  if (preloadStarted || typeof window === 'undefined') return;
  preloadStarted = true;

  try {
    const audio = new Audio(turnAudioUrl);
    audio.preload = 'auto';
    audio.load();
    fallbackAudio = audio;
  } catch {
    // Ignore preload failure in restricted environments
  }

  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    fetch(turnAudioUrl)
      .then((res) => res.arrayBuffer())
      .then((buf) => ctx.decodeAudioData(buf))
      .then((decoded) => {
        if (decoded) decodedBuffer = decoded;
      })
      .catch(() => {
        // Fallback audio element handles playback
      });
  } catch {
    // Ignore
  }
}

export function playTurnSound(): void {
  if (typeof window === 'undefined') return;
  if (!preloadStarted) {
    preloadTurnSound();
  }

  const ctx = getAudioContext();
  if (ctx && decodedBuffer) {
    try {
      if (ctx.state === 'suspended') {
        void ctx.resume();
      }
      const source = ctx.createBufferSource();
      source.buffer = decodedBuffer;
      source.connect(ctx.destination);
      source.start(0);
      return;
    } catch {
      // Fall through
    }
  }

  try {
    if (fallbackAudio) {
      fallbackAudio.currentTime = 0;
      const playPromise = fallbackAudio.play();
      if (playPromise) {
        playPromise.catch(() => {});
      }
    } else {
      const audio = new Audio(turnAudioUrl);
      audio.play().catch(() => {});
    }
  } catch {
    // Ignore
  }
}

/**
 * Synthesizes a tactile paper slide-out whoosh synchronized with the
 * anticipation-and-sprint exit animation.
 */
export function playPaperOutSound(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const duration = 0.62;
    const sampleRate = ctx.sampleRate;
    const frameCount = Math.floor(sampleRate * duration);
    const noiseBuffer = ctx.createBuffer(1, frameCount, sampleRate);
    const data = noiseBuffer.getChannelData(0);

    // Smooth pink-like filtered noise for paper friction texture
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < frameCount; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.14;
    }

    const source = ctx.createBufferSource();
    source.buffer = noiseBuffer;

    // Bandpass filter sweeps up during the rapid left sprint
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 1.4;
    const now = ctx.currentTime;
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.linearRampToValueAtTime(520, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(1650, now + 0.36);
    filter.frequency.exponentialRampToValueAtTime(380, now + duration);

    // Gain envelope: gentle anticipation rustle -> crisp sprint peak -> fade out
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.1);
    gain.gain.linearRampToValueAtTime(0.38, now + 0.28);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    source.start(now);
    source.stop(now + duration);
  } catch {
    // Ignore audio errors
  }
}
