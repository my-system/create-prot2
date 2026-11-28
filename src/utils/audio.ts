/**
 * Lightweight procedural Web Audio API synthesizer for micro-UI cinema SFX.
 * Zero external MP3 dependencies.
 * Native audio for intro-enter.mp4 is handled directly by the <video> element.
 */

let sharedCtx: AudioContext | null = null;
let shutterAudio: HTMLAudioElement | null = null;

/** Preload mechanical 35mm shutter release SFX for zero-latency playback on CLICK TO FOCUS */
export function preloadFocusShutter(): void {
  if (typeof window === 'undefined' || shutterAudio) return;
  const audio = new Audio('/audio/shutter-focus.mp3');
  audio.preload = 'auto';
  audio.volume = 0.72;
  shutterAudio = audio;
}

/** Plays the real 35mm camera shutter click when entering the second intro video */
export function playFocusShutter(enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;
  if (!shutterAudio) {
    preloadFocusShutter();
  }
  if (!shutterAudio) return;
  try {
    shutterAudio.currentTime = 0;
    shutterAudio.volume = 0.72;
    void shutterAudio.play().catch(() => {
      // Ignore autoplay restriction if blocked
    });
  } catch {
    // Ignore playback error
  }
}

function getAudioContext(requireGesture = false): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (
    requireGesture &&
    'userActivation' in navigator &&
    !(navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation
      ?.hasBeenActive
  ) {
    return null;
  }
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {
      // Ignore autoplay restriction until next user gesture
    });
  }
  return sharedCtx;
}

/** Crisp mechanical aperture tick on subtle hover / frame focus */
export function playHoverTick(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext(true);
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(2150, now);
  osc.frequency.exponentialRampToValueAtTime(780, now + 0.018);

  filter.type = 'highpass';
  filter.frequency.setValueAtTime(900, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.032, now + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.022);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.026);
}

/** Tactile mechanical toggle click for Director's Cut / Audio / Language switch */
export function playSwitchClick(enabled: boolean, isActivating = true): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // Metallic transient body
  const osc1 = ctx.createOscillator();
  const gain1 = ctx.createGain();
  osc1.type = 'sine';
  osc1.frequency.setValueAtTime(isActivating ? 920 : 640, now);
  osc1.frequency.exponentialRampToValueAtTime(isActivating ? 1480 : 410, now + 0.024);

  gain1.gain.setValueAtTime(0.0001, now);
  gain1.gain.linearRampToValueAtTime(0.055, now + 0.003);
  gain1.gain.exponentialRampToValueAtTime(0.0001, now + 0.042);

  osc1.connect(gain1);
  gain1.connect(ctx.destination);
  osc1.start(now);
  osc1.stop(now + 0.048);

  // Subtle mechanical detent snap 14ms later
  const osc2 = ctx.createOscillator();
  const gain2 = ctx.createGain();
  osc2.type = 'square';
  osc2.frequency.setValueAtTime(isActivating ? 2800 : 1900, now + 0.012);
  osc2.frequency.exponentialRampToValueAtTime(520, now + 0.03);

  const lpf = ctx.createBiquadFilter();
  lpf.type = 'bandpass';
  lpf.frequency.setValueAtTime(1800, now + 0.012);
  lpf.Q.setValueAtTime(2.5, now + 0.012);

  gain2.gain.setValueAtTime(0.0001, now + 0.012);
  gain2.gain.linearRampToValueAtTime(0.028, now + 0.014);
  gain2.gain.exponentialRampToValueAtTime(0.0001, now + 0.036);

  osc2.connect(lpf);
  lpf.connect(gain2);
  gain2.connect(ctx.destination);
  osc2.start(now + 0.012);
  osc2.stop(now + 0.04);
}

/** Mechanical cinema iris focus lock + soft warm chord (used when procedural fallback plays) */
export function playFallbackIrisChord(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [146.83, 220.0, 293.66, 369.99]; // Warm Dmaj7 cinema pad

  notes.forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter();

    osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(320, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 1.4);
    filter.frequency.exponentialRampToValueAtTime(420, now + 4.2);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.028, now + 0.65);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 4.4);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + 4.5);
  });
}

/** Authentic wooden cinema clapperboard "CLAP!" */
export function playClapperClap(enabled: boolean): void {
  if (!enabled) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;

  // 1. Sharp wood-on-wood impact noise burst
  const bufferSize = Math.floor(ctx.sampleRate * 0.14);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const output = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const decay = Math.exp(-i / (ctx.sampleRate * 0.018));
    output[i] = (Math.random() * 2 - 1) * decay;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = noiseBuffer;

  const bandpass = ctx.createBiquadFilter();
  bandpass.type = 'bandpass';
  bandpass.frequency.setValueAtTime(1450, now);
  bandpass.Q.setValueAtTime(1.1, now);

  const highShelf = ctx.createBiquadFilter();
  highShelf.type = 'highshelf';
  highShelf.frequency.setValueAtTime(2400, now);
  highShelf.gain.setValueAtTime(4, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.52, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  noise.connect(bandpass);
  bandpass.connect(highShelf);
  highShelf.connect(noiseGain);
  noiseGain.connect(ctx.destination);
  noise.start(now);

  // 2. Hollow wooden slate knock resonance
  const woodOsc = ctx.createOscillator();
  const woodGain = ctx.createGain();
  woodOsc.type = 'triangle';
  woodOsc.frequency.setValueAtTime(430, now);
  woodOsc.frequency.exponentialRampToValueAtTime(195, now + 0.048);

  woodGain.gain.setValueAtTime(0.24, now);
  woodGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

  woodOsc.connect(woodGain);
  woodGain.connect(ctx.destination);
  woodOsc.start(now);
  woodOsc.stop(now + 0.07);

  // 3. Subtle soundstage slapback reflection (38ms)
  const echoNoise = ctx.createBufferSource();
  echoNoise.buffer = noiseBuffer;
  const echoFilter = ctx.createBiquadFilter();
  echoFilter.type = 'lowpass';
  echoFilter.frequency.setValueAtTime(1100, now + 0.038);
  const echoGain = ctx.createGain();
  echoGain.gain.setValueAtTime(0.09, now + 0.038);
  echoGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

  echoNoise.connect(echoFilter);
  echoFilter.connect(echoGain);
  echoGain.connect(ctx.destination);
  echoNoise.start(now + 0.038);
}
