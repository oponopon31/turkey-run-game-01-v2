// Gobble Run v2 — all sound is WebAudio oscillators, no audio files.
// A small synth: gobbles, jumps, thuds, chimes, a fanfare, and a looping
// autumn tune (a bass line plus a wandering melody) that starts on first input.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let tuneTimer = null;
  let tuneStep = 0;

  // The tune: a simple A-minor walk, one note per beat, bass + melody.
  const MELODY = [440, 523, 659, 523, 587, 659, 784, 659, 587, 523, 440, 392, 440, 0, 523, 0];
  const BASS = [110, 110, 165, 110, 131, 165, 196, 165, 131, 110, 98, 110, 131, 0, 110, 0];

  function ensure() {
    if (!ctx) {
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        ctx = new AC();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const t0 = ac.currentTime + when;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo > 0) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function startTune() {
    if (tuneTimer !== null) return;
    ensure();
    tuneTimer = window.setInterval(() => {
      if (muted || !ctx) return;
      const m = MELODY[tuneStep % MELODY.length];
      const b = BASS[tuneStep % BASS.length];
      if (m > 0) tone(m, 0.22, 'triangle', 0.05);
      if (b > 0) tone(b, 0.3, 'sine', 0.07);
      tuneStep += 1;
    }, 240);
  }

  function stopTune() {
    if (tuneTimer !== null) {
      window.clearInterval(tuneTimer);
      tuneTimer = null;
    }
  }

  return {
    // Call from the first user gesture so the browser allows sound.
    unlock() { ensure(); startTune(); },
    setMuted(value) { muted = value; },
    isMuted() { return muted; },
    stopTune,

    // The turkey's gobble: three quick low square-wave blurts, falling in pitch.
    gobble() {
      tone(320, 0.09, 'square', 0.12, 0, 240);
      tone(280, 0.09, 'square', 0.12, 0.11, 200);
      tone(240, 0.14, 'square', 0.12, 0.22, 150);
    },
    jump() { tone(300, 0.16, 'sine', 0.14, 0, 620); },
    doubleJump() { tone(420, 0.14, 'sine', 0.12, 0, 840); },
    slide() { tone(220, 0.18, 'sawtooth', 0.05, 0, 120); },
    corn() { tone(880, 0.1, 'triangle', 0.12); tone(1320, 0.12, 'triangle', 0.1, 0.07); },
    feather() {
      [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.16, 'triangle', 0.12, i * 0.08));
    },
    nearMiss() { tone(1200, 0.08, 'sine', 0.1, 0, 1800); },
    decoy() { tone(500, 0.12, 'square', 0.1, 0, 900); tone(700, 0.1, 'square', 0.08, 0.12, 1100); },
    // A hit: a low thud plus a descending wail.
    hit() {
      tone(140, 0.25, 'sawtooth', 0.18, 0, 60);
      tone(400, 0.3, 'square', 0.08, 0.02, 120);
    },
    // Footsteps while running: a soft alternating tap, called by the world.
    step(high) { tone(high ? 190 : 150, 0.05, 'sine', 0.045); },
    // The escape fanfare: a rising major arpeggio, twice over.
    fanfare() {
      [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, i) => tone(f, 0.22, 'triangle', 0.14, i * 0.13));
    },
    // The caught sting: two low minor notes.
    caught() { tone(220, 0.5, 'sawtooth', 0.12, 0, 110); tone(174, 0.7, 'sawtooth', 0.12, 0.4, 87); },
  };
}
