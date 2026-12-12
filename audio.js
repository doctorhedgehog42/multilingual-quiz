window.QuizAudio = (() => {
  let ctx = null;
  let enabled = true;

  function ensureCtx() {
    if (!enabled) return null;
    if (!ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      ctx = new Ctx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  function tone(freq, duration, type = 'triangle', delay = 0, vol = 0.12) {
    const ac = ensureCtx();
    if (!ac) return;
    const t = ac.currentTime + delay;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.001, t);
    gain.gain.linearRampToValueAtTime(vol, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(t);
    osc.stop(t + duration + 0.02);
  }

  return {
    isEnabled: () => enabled,
    toggle() {
      enabled = !enabled;
      if (enabled) tone(587, 0.09, 'sine', 0, 0.1);
      return enabled;
    },
    correct() {
      tone(523.25, 0.1, 'triangle', 0, 0.13);
      tone(659.25, 0.1, 'triangle', 0.09, 0.13);
      tone(783.99, 0.18, 'triangle', 0.18, 0.14);
    },
    wrong() {
      tone(220, 0.16, 'sawtooth', 0, 0.06);
      tone(175, 0.22, 'sawtooth', 0.14, 0.06);
    },
    tick() {
      tone(880, 0.045, 'sine', 0, 0.05);
    },
    fanfare() {
      [523.25, 659.25, 783.99, 1046.5].forEach((n, i) => {
        tone(n, 0.16, 'triangle', i * 0.11, 0.13);
      });
    }
  };
})();
