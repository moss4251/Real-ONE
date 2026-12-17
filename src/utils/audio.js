// Audio and Speech Engine with zero-latency turn sound and Chinese formula speech

let audioCtx = null;
let turnAudioBuffer = null;
let preloadedTurnAudio = null;
let isAudioInitialized = false;

// Preload HTML5 Audio for immediate turn.mp3 fallback
try {
  preloadedTurnAudio = new Audio('./assets/turn.mp3');
  preloadedTurnAudio.preload = 'auto';
} catch (e) {
  console.warn('Audio element preload failed', e);
}

// Get or create Web Audio Context on user interaction
function getAudioContext() {
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

// Pre-fetch and decode turn.mp3 into memory for 0ms lag
export async function initAudio() {
  if (isAudioInitialized) return;
  isAudioInitialized = true;
  
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    const res = await fetch('./assets/turn.mp3');
    const arrayBuffer = await res.arrayBuffer();
    ctx.decodeAudioData(arrayBuffer, (buffer) => {
      turnAudioBuffer = buffer;
    }, (err) => {
      console.warn('decodeAudioData error', err);
    });
  } catch (err) {
    console.warn('Failed to pre-decode turn.mp3 buffer', err);
  }
}

/**
 * Play page turn sound with zero lag
 */
export function playTurnSound() {
  const ctx = getAudioContext();
  if (ctx && turnAudioBuffer) {
    try {
      const source = ctx.createBufferSource();
      source.buffer = turnAudioBuffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.8, ctx.currentTime);
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
      return;
    } catch (e) {
      console.warn('WebAudio turn sound failed, falling back to HTML5 audio', e);
    }
  }

  // Fallback to preloaded Audio element
  if (preloadedTurnAudio) {
    try {
      preloadedTurnAudio.currentTime = 0;
      preloadedTurnAudio.play().catch(() => {});
    } catch (e) {
      // ignore
    }
  }
}

/**
 * Synthesizes a cheerful bell chime for correct answers
 */
export function playCorrectSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
  
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.08);

    gain.gain.setValueAtTime(0.2, now + idx * 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.08 + 0.35);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + idx * 0.08);
    osc.stop(now + idx * 0.08 + 0.38);
  });
}

/**
 * Synthesizes an impactful yet child-friendly dual-tone error buzzer for wrong answers
 */
export function playWrongSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Primary buzzer tone: warm filtered sawtooth with downward pitch dive
  const osc1 = ctx.createOscillator();
  const filter1 = ctx.createBiquadFilter();
  const gain1 = ctx.createGain();

  osc1.type = 'sawtooth';
  filter1.type = 'lowpass';
  filter1.frequency.setValueAtTime(450, now);
  filter1.frequency.exponentialRampToValueAtTime(120, now + 0.35);

  osc1.frequency.setValueAtTime(220, now);
  osc1.frequency.exponentialRampToValueAtTime(130, now + 0.18);

  gain1.gain.setValueAtTime(0.32, now);
  gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

  osc1.connect(filter1);
  filter1.connect(gain1);
  gain1.connect(ctx.destination);

  osc1.start(now);
  osc1.stop(now + 0.22);

  // Secondary lower thud boop slightly delayed
  const osc2 = ctx.createOscillator();
  const filter2 = ctx.createBiquadFilter();
  const gain2 = ctx.createGain();

  osc2.type = 'triangle';
  filter2.type = 'lowpass';
  filter2.frequency.setValueAtTime(300, now + 0.12);

  osc2.frequency.setValueAtTime(146.83, now + 0.12); // D3
  osc2.frequency.exponentialRampToValueAtTime(82.41, now + 0.36); // E2

  gain2.gain.setValueAtTime(0.001, now);
  gain2.gain.setValueAtTime(0.35, now + 0.12);
  gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

  osc2.connect(filter2);
  filter2.connect(gain2);
  gain2.connect(ctx.destination);

  osc2.start(now + 0.12);
  osc2.stop(now + 0.4);
}

/**
 * Synthesizes a speed-up fanfare for streak milestones (10, 20, 30, 40, 50)
 */
export function playSpeedUpFanfare() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [440, 554.37, 659.25, 880]; // A4, C#5, E5, A5
  
  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + idx * 0.07);

    gain.gain.setValueAtTime(0.25, now + idx * 0.07);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + idx * 0.07);
    osc.stop(now + idx * 0.07 + 0.42);
  });
}

/**
 * Speaks the multiplication table formula with Chinese pronunciation
 * @param {string} text - e.g. "三七二十一" or "六七四十二"
 */
export function speakFormula(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  try {
    // Cancel any ongoing speech to avoid lag
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.92; // Slightly measured for young learners
    utterance.pitch = 1.05; // Bright friendly tone

    // Try to pick a Chinese voice if available
    const voices = window.speechSynthesis.getVoices();
    if (voices && voices.length > 0) {
      const zhVoice = voices.find(
        (v) => v.lang.includes('zh') || v.lang.includes('cmn') || v.name.includes('Chinese')
      );
      if (zhVoice) {
        utterance.voice = zhVoice;
      }
    }

    window.speechSynthesis.speak(utterance);
  } catch (err) {
    console.warn('Speech synthesis error', err);
  }
}
