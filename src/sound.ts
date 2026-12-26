// Shared game sounds — synthesized locally so gameplay audio also works offline.
// Audio starts/resumes on user interaction; sound failures never interrupt play.
let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextCtor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return null;
  if (!audioContext) audioContext = new AudioContextCtor();
  if (audioContext.state === 'suspended') void audioContext.resume();
  return audioContext;
}

type Tone = { frequency: number; start: number; duration: number; wave?: OscillatorType; gain?: number };

function playTones(tones: Tone[]): void {
  const audio = getAudioContext();
  if (!audio) return;
  const master = audio.createGain();
  master.gain.value = 0.35;
  master.connect(audio.destination);
  for (const { frequency, start, duration, wave = 'sine', gain = 1 } of tones) {
    const oscillator = audio.createOscillator();
    const envelope = audio.createGain();
    oscillator.type = wave;
    oscillator.frequency.value = frequency;
    const startAt = audio.currentTime + start;
    const endAt = startAt + duration;
    envelope.gain.setValueAtTime(0, startAt);
    envelope.gain.linearRampToValueAtTime(gain, startAt + Math.min(0.012, duration * 0.25));
    envelope.gain.exponentialRampToValueAtTime(0.0001, endAt);
    oscillator.connect(envelope);
    envelope.connect(master);
    oscillator.start(startAt);
    oscillator.stop(endAt + 0.02);
  }
}

export type SoundName = 'click' | 'walk' | 'success' | 'complete' | 'think' | 'error';

const RECIPES: Record<SoundName, () => Tone[]> = {
  click: () => [{ frequency: 740, start: 0, duration: 0.06, wave: 'triangle', gain: 0.5 }],
  walk: () => [{ frequency: 220, start: 0, duration: 0.045, wave: 'square', gain: 0.22 }],
  success: () => [
    { frequency: 523.25, start: 0, duration: 0.1, wave: 'triangle', gain: 0.55 },
    { frequency: 783.99, start: 0.08, duration: 0.16, wave: 'triangle', gain: 0.6 },
  ],
  complete: () => [
    { frequency: 523.25, start: 0, duration: 0.09, wave: 'triangle', gain: 0.5 },
    { frequency: 659.25, start: 0.09, duration: 0.09, wave: 'triangle', gain: 0.55 },
    { frequency: 987.77, start: 0.18, duration: 0.22, wave: 'triangle', gain: 0.6 },
  ],
  think: () => [{ frequency: 330, start: 0, duration: 0.08, wave: 'sine', gain: 0.3 }],
  error: () => [
    { frequency: 220, start: 0, duration: 0.14, wave: 'sawtooth', gain: 0.45 },
    { frequency: 140, start: 0.1, duration: 0.22, wave: 'sawtooth', gain: 0.4 },
  ],
};

export const playSound = (soundName: SoundName, enabled: boolean): void => {
  if (!enabled) return;
  try { playTones(RECIPES[soundName]()); } catch { /* Audio is best-effort. */ }
};
