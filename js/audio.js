/**
 * =====================================================================
 *  SOFT ATELIER AUDIO — Pure Web Audio API (Zero external audio files)
 *  Provides a gentle, optional felt-piano / music-box lullaby loop
 *  plus ultra-subtle tactile sound cues (paper rustle, stem tuck, chime).
 * =====================================================================
 */
window.ATELIER_AUDIO = (function () {
  let ctx = null;
  let isPlaying = false;
  let loopTimer = null;
  let stepIdx = 0;

  // Soft pentatonic/major-7th music-box melody (frequencies in Hz, F major / D minor warmth)
  const MELODY = [
    [349.23, 523.25], // F4 + C5
    [440.00],         // A4
    [523.25],         // C5
    [659.25],         // E5
    [587.33, 392.00], // D5 + G4
    [523.25],         // C5
    [440.00],         // A4
    [392.00],         // G4
    [329.63, 493.88], // E4 + B4
    [523.25],         // C5
    [587.33],         // D5
    [659.25],         // E5
    [523.25, 349.23], // C5 + F4
    [440.00],         // A4
    [392.00],         // G4
    [349.23]          // F4
  ];

  function ensureContext() {
    if (!ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function playFeltNote(freq, volume, duration) {
    const audio = ensureContext();
    if (!audio) return;
    const now = audio.currentTime;

    const osc = audio.createOscillator();
    const overtone = audio.createOscillator();
    const gain = audio.createGain();
    const filter = audio.createBiquadFilter();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1400, now);

    const overGain = audio.createGain();
    overGain.gain.setValueAtTime(0.12, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    overtone.connect(overGain);
    overGain.connect(filter);
    filter.connect(gain);
    gain.connect(audio.destination);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  function scheduleNextNote() {
    if (!isPlaying) return;
    const notes = MELODY[stepIdx % MELODY.length];
    notes.forEach((f, idx) => {
      playFeltNote(f, idx === 0 ? 0.045 : 0.025, 2.2);
    });
    stepIdx += 1;
    loopTimer = setTimeout(scheduleNextNote, 820);
  }

  function toggleMusic() {
    if (isPlaying) {
      isPlaying = false;
      clearTimeout(loopTimer);
      return false;
    } else {
      ensureContext();
      isPlaying = true;
      scheduleNextNote();
      return true;
    }
  }

  // Ultra-soft wooden/paper tap when adding a stem (only if user has interacted & music or sound enabled)
  function playStemTuck() {
    if (!ctx || ctx.state !== "running") return;
    playFeltNote(523.25 + Math.random() * 80, 0.022, 0.28);
  }

  // Warm dreamy arpeggio when Mika blows out her birthday candle
  function playWishChime() {
    const audio = ensureContext();
    if (!audio) return;
    const chord = [349.23, 440.0, 523.25, 659.25, 783.99];
    chord.forEach((f, i) => {
      setTimeout(() => playFeltNote(f, 0.05, 2.4), i * 115);
    });
  }

  return {
    toggleMusic,
    isPlaying: () => isPlaying,
    playStemTuck,
    playWishChime
  };
})();
