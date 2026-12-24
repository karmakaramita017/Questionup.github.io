let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  frequency: number,
  duration: number,
  type: OscillatorType = 'sine',
  volume = 0.08,
  delay = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const start = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, start);

  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(volume, start + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playCorrectSound(): void {
  playTone(523.25, 0.14, 'triangle', 0.09, 0);
  playTone(659.25, 0.16, 'triangle', 0.09, 0.09);
  playTone(783.99, 0.22, 'triangle', 0.08, 0.18);
}

export function playWrongSound(): void {
  playTone(260, 0.18, 'sawtooth', 0.06, 0);
  playTone(205, 0.28, 'sawtooth', 0.06, 0.12);
}

export function playCompleteSound(highScore: boolean): void {
  if (highScore) {
    playTone(523.25, 0.14, 'triangle', 0.08, 0);
    playTone(659.25, 0.14, 'triangle', 0.08, 0.1);
    playTone(783.99, 0.16, 'triangle', 0.08, 0.2);
    playTone(1046.5, 0.35, 'triangle', 0.09, 0.32);
  } else {
    playTone(440, 0.15, 'triangle', 0.07, 0);
    playTone(523.25, 0.18, 'triangle', 0.07, 0.12);
    playTone(659.25, 0.28, 'triangle', 0.07, 0.26);
  }
}

export function playTickWarningSound(): void {
  playTone(880, 0.06, 'sine', 0.04, 0);
}
