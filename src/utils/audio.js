// Audio Engine with pre-decoded sound effects and supermarket ambient sound

let audioCtx = null;
let turnAudioBuffer = null;
let slideAudioBuffer = null;
let isAudioInitialized = false;

// Preloaded HTML5 Audio fallbacks
let preloadedTurnAudio = null;
let preloadedSlideAudio = null;

try {
  preloadedTurnAudio = new Audio('./assets/turn.mp3');
  preloadedTurnAudio.preload = 'auto';
  preloadedSlideAudio = new Audio('./assets/1939.mp3');
  preloadedSlideAudio.preload = 'auto';
} catch (e) {
  console.warn('Audio element preload failed', e);
}

// Get or create Web Audio Context on user interaction
export function getAudioContext() {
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

// Pre-fetch and decode turn.mp3 and 1939.mp3 into memory for 0ms lag
export async function initAudio() {
  if (isAudioInitialized) return;
  isAudioInitialized = true;

  const ctx = getAudioContext();
  if (!ctx) return;

  // 1. Decode turn.mp3
  try {
    const res = await fetch('./assets/turn.mp3');
    const arrayBuffer = await res.arrayBuffer();
    ctx.decodeAudioData(arrayBuffer, (buffer) => {
      turnAudioBuffer = buffer;
    });
  } catch (err) {
    console.warn('Failed to pre-decode turn.mp3', err);
  }

  // 2. Decode 1939.mp3
  try {
    const res = await fetch('./assets/1939.mp3');
    const arrayBuffer = await res.arrayBuffer();
    ctx.decodeAudioData(arrayBuffer, (buffer) => {
      slideAudioBuffer = buffer;
    });
  } catch (err) {
    console.warn('Failed to pre-decode 1939.mp3', err);
  }
}

/**
 * Play page turn / card flip sound with zero perceptible lag
 */
export function playTurnSound() {
  const ctx = getAudioContext();
  if (ctx && turnAudioBuffer) {
    try {
      const source = ctx.createBufferSource();
      source.buffer = turnAudioBuffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.85, ctx.currentTime);
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
      return;
    } catch (e) {
      console.warn('WebAudio turn sound failed', e);
    }
  }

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
 * Play 1939.mp3 currency slide sound with zero lag
 */
export function playSlideSound() {
  const ctx = getAudioContext();
  if (ctx && slideAudioBuffer) {
    try {
      const source = ctx.createBufferSource();
      source.buffer = slideAudioBuffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.85, ctx.currentTime);
      source.connect(gain);
      gain.connect(ctx.destination);
      source.start(0);
      return;
    } catch (e) {
      console.warn('WebAudio slide sound failed', e);
    }
  }

  if (preloadedSlideAudio) {
    try {
      preloadedSlideAudio.currentTime = 0;
      preloadedSlideAudio.play().catch(() => {});
    } catch (e) {
      // ignore
    }
  }
}

/**
 * Synthesizes a supermarket bustling ambient murmur (pink noise crowd filter + scanner beeps)
 */
let ambientNode = null;
let ambientGain = null;
let beepInterval = null;

export function startMarketAmbience(volume = 0.22) {
  stopMarketAmbience();
  const ctx = getAudioContext();
  if (!ctx) return;

  try {
    // Generate 3 seconds of pink/brown crowd murmur noise loop
    const bufferSize = ctx.sampleRate * 3;
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;

    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      output[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.07;
      b6 = white * 0.115926;
    }

    const whiteNoise = ctx.createBufferSource();
    whiteNoise.buffer = noiseBuffer;
    whiteNoise.loop = true;

    // Filter to sound like distant muffled voices and movement
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(450, ctx.currentTime);
    filter.Q.setValueAtTime(1.2, ctx.currentTime);

    ambientGain = ctx.createGain();
    ambientGain.gain.setValueAtTime(0.001, ctx.currentTime);
    ambientGain.gain.exponentialRampToValueAtTime(volume, ctx.currentTime + 1.2);

    whiteNoise.connect(filter);
    filter.connect(ambientGain);
    ambientGain.connect(ctx.destination);
    whiteNoise.start(0);
    ambientNode = whiteNoise;

    // Random soft supermarket scanner "beep" every 4-8 seconds
    beepInterval = setInterval(() => {
      if (!ctx || ctx.state !== 'running' || !ambientGain) return;
      try {
        const beepOsc = ctx.createOscillator();
        const beepGain = ctx.createGain();
        beepOsc.type = 'sine';
        beepOsc.frequency.setValueAtTime(1864.66, ctx.currentTime); // Bb6
        beepGain.gain.setValueAtTime(0.04, ctx.currentTime);
        beepGain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.09);
        beepOsc.connect(beepGain);
        beepGain.connect(ctx.destination);
        beepOsc.start();
        beepOsc.stop(ctx.currentTime + 0.1);
      } catch (e) {
        // ignore
      }
    }, 4500);
  } catch (err) {
    console.warn('Supermarket ambience synthesis error', err);
  }
}

export function stopMarketAmbience() {
  if (beepInterval) {
    clearInterval(beepInterval);
    beepInterval = null;
  }
  if (ambientGain && audioCtx) {
    try {
      ambientGain.gain.setValueAtTime(ambientGain.gain.value, audioCtx.currentTime);
      ambientGain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.5);
    } catch (e) {
      // ignore
    }
  }
  if (ambientNode) {
    try {
      setTimeout(() => {
        try {
          ambientNode.stop();
          ambientNode.disconnect();
          ambientNode = null;
        } catch (e) {}
      }, 550);
    } catch (e) {
      ambientNode = null;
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
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + idx * 0.07);

    gain.gain.setValueAtTime(0.22, now + idx * 0.07);
    gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.4);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + idx * 0.07);
    osc.stop(now + idx * 0.07 + 0.42);
  });
}

/**
 * Synthesizes a joyful celebration fanfare
 */
export function playFanfare() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const melody = [
    { freq: 523.25, time: 0.0, dur: 0.15 },
    { freq: 659.25, time: 0.15, dur: 0.15 },
    { freq: 783.99, time: 0.3, dur: 0.2 },
    { freq: 1046.5, time: 0.5, dur: 0.45 },
  ];

  melody.forEach((note) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(note.freq, now + note.time);

    gain.gain.setValueAtTime(0.3, now + note.time);
    gain.gain.exponentialRampToValueAtTime(0.001, now + note.time + note.dur);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + note.time);
    osc.stop(now + note.time + note.dur + 0.05);
  });
}

/**
 * Synthesizes a friendly gentle boop for incorrect trials
 */
export function playWrongSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(260, now);
  osc.frequency.exponentialRampToValueAtTime(140, now + 0.28);

  gain.gain.setValueAtTime(0.25, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.32);
}

/**
 * Speaks Chinese text with warm child-friendly tone
 */
export function speakChinese(text) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return;
  }

  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'zh-CN';
    utterance.rate = 0.92;
    utterance.pitch = 1.08;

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

/**
 * Crisp soft tap sound for picking/deselecting bills, coins, or products
 */
export function playTapSound(pitch = 620) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'sine';
  osc.frequency.setValueAtTime(pitch, now);
  osc.frequency.exponentialRampToValueAtTime(pitch * 1.28, now + 0.06);

  gain.gain.setValueAtTime(0.14, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.1);
}

/**
 * Classic metallic cash register drawer open "cha-ching" chime
 */
export function playCashDrawerSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Drawer slide noise burst
  const bufferSize = Math.floor(ctx.sampleRate * 0.14);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize) * 0.18;
  }
  const noise = ctx.createBufferSource();
  noise.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(1600, now);
  noise.connect(filter);
  filter.connect(ctx.destination);
  noise.start(now);

  // Bell ding (E6 + B6 overtone)
  [1318.5, 2637].forEach((freq, i) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + 0.06);
    gain.gain.setValueAtTime(i === 0 ? 0.18 : 0.08, now + 0.06);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + 0.06);
    osc.stop(now + 0.68);
  });
}

