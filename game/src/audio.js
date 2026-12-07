// Sound: small WebAudio synth effects, no audio files.
// A fire crackle, a key chime, a drawer creak — all oscillators and noise.

export function createAudio() {
  let ctx = null;
  let muted = false;
  let crackleTimer = null;

  function ensure() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type, gain, when = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type || 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain || 0.08, ac.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + dur);
    osc.connect(g);
    g.connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur + 0.02);
  }

  function noise(dur, gain, filterFreq) {
    const ac = ensure();
    if (!ac || muted) return;
    const len = Math.floor(ac.sampleRate * dur);
    const buf = ac.createBuffer(1, len, ac.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = ac.createBufferSource();
    src.buffer = buf;
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = filterFreq || 800;
    const g = ac.createGain();
    g.gain.value = gain || 0.06;
    src.connect(filter);
    filter.connect(g);
    g.connect(ac.destination);
    src.start();
  }

  const api = {
    unlock() {
      ensure();
      tone(520, 0.12, 'triangle', 0.07);
      tone(780, 0.18, 'triangle', 0.07, 0.09);
      noise(0.25, 0.05, 500);
    },
    blip() {
      tone(660, 0.07, 'sine', 0.05);
    },
    pickup() {
      ensure();
      tone(880, 0.1, 'sine', 0.07);
      tone(1318, 0.16, 'sine', 0.06, 0.08);
    },
    locked() {
      ensure();
      tone(180, 0.09, 'square', 0.04);
      tone(140, 0.12, 'square', 0.04, 0.08);
    },
    paper() {
      noise(0.18, 0.05, 2400);
    },
    chime() {
      ensure();
      [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.5, 'sine', 0.06, i * 0.12));
    },
    click() {
      tone(440, 0.05, 'sine', 0.04);
    },
    // A soft fire crackle every couple of seconds while playing.
    startAmbience() {
      if (crackleTimer) return;
      crackleTimer = setInterval(() => {
        if (!muted && Math.random() < 0.6) noise(0.08, 0.02, 1200);
      }, 2200);
    },
    stopAmbience() {
      if (crackleTimer) { clearInterval(crackleTimer); crackleTimer = null; }
    },
    toggleMute() {
      muted = !muted;
      return muted;
    },
    get muted() { return muted; },
  };

  // One entry point: play the named effect from a world action result.
  api.play = (name) => {
    if (name && typeof api[name] === 'function') api[name]();
  };
  return api;
}
