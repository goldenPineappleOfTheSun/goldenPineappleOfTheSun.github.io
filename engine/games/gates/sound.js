// Звуки синтезируются WebAudio — файлов нет.
(function (G) {
  'use strict';
  let ac = null, out = null, noiseBuf = null;
  const last = {};
  const S = (G.sound = { muted: false });

  S.unlock = () => {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      ac = new AC();
      out = ac.createGain();
      out.gain.value = S.muted ? 0 : 0.35;
      out.connect(ac.destination);
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    if (ac.state === 'suspended') ac.resume();
  };
  S.toggle = () => { S.muted = !S.muted; if (out) out.gain.value = S.muted ? 0 : 0.35; };

  function env(vol, len) {
    const g = ac.createGain(), t = ac.currentTime;
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    g.connect(out);
    return g;
  }
  function noise(vol, len, freq, type) {
    const s = ac.createBufferSource(), f = ac.createBiquadFilter(), t = ac.currentTime;
    s.buffer = noiseBuf;
    f.type = type || 'lowpass';
    f.frequency.setValueAtTime(freq, t);
    f.frequency.exponentialRampToValueAtTime(Math.max(60, freq * 0.25), t + len);
    s.connect(f); f.connect(env(vol, len));
    s.start(t, Math.random() * 0.5, len);
  }
  function tone(vol, len, f0, f1, type) {
    const o = ac.createOscillator(), t = ac.currentTime;
    o.type = type || 'square';
    o.frequency.setValueAtTime(f0, t);
    o.frequency.exponentialRampToValueAtTime(f1, t + len);
    o.connect(env(vol, len));
    o.start(t); o.stop(t + len);
  }

  const bank = {
    pistol: () => { noise(0.8, 0.12, 3500); tone(0.3, 0.07, 320, 90); },
    smg: () => { noise(0.55, 0.08, 4200); tone(0.2, 0.05, 380, 120); },
    rifle: () => { noise(0.9, 0.16, 2800); tone(0.4, 0.09, 240, 60); },
    shotgun: () => { noise(1.3, 0.35, 2200); tone(0.6, 0.18, 150, 40); },
    empty: () => tone(0.2, 0.04, 900, 600),
    boom: () => { noise(1.8, 0.8, 1200); tone(1, 0.5, 110, 28, 'sine'); },
    hit: () => noise(0.4, 0.07, 1400),
    armor: () => { tone(0.25, 0.09, 1500, 900, 'triangle'); noise(0.2, 0.05, 5000, 'highpass'); },
    clang: () => { tone(0.4, 0.22, 1900, 1300, 'triangle'); tone(0.2, 0.18, 2700, 2300, 'sine'); },
    break: () => { noise(0.7, 0.25, 2600); tone(0.3, 0.2, 700, 200, 'triangle'); },
    hurt: () => { tone(0.5, 0.18, 260, 110, 'sawtooth'); noise(0.4, 0.1, 900); },
    swing: () => noise(0.35, 0.12, 2500, 'bandpass'),
    bow: () => { tone(0.3, 0.12, 420, 160, 'triangle'); noise(0.2, 0.1, 3000, 'bandpass'); },
    jump: () => tone(0.12, 0.1, 260, 420, 'sine'),
    pickup: () => { tone(0.2, 0.08, 620, 880, 'triangle'); },
    heal: () => { tone(0.3, 0.3, 440, 880, 'sine'); },
    freeze: () => { tone(0.3, 0.35, 2400, 900, 'sine'); },
    die: () => { tone(0.35, 0.25, 220, 60, 'sawtooth'); },
    gate: () => { noise(0.7, 0.8, 500); tone(0.3, 0.7, 70, 120, 'sawtooth'); },
    warn: () => { tone(0.3, 0.16, 520, 520); },
    coin: () => { tone(0.18, 0.07, 1050, 1050, 'triangle'); setTimeout(() => tone(0.18, 0.16, 1570, 1570, 'triangle'), 60); },
    fire: () => noise(0.8, 0.9, 900),
    magic: () => { tone(0.2, 0.25, 700, 240, 'sine'); tone(0.12, 0.2, 1100, 500, 'triangle'); },
    plate: () => { noise(0.4, 0.08, 700); tone(0.25, 0.1, 180, 120); },
    win: () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(0.3, 0.3, f, f, 'triangle'), i * 130)); },
  };

  S.play = (name) => {
    if (!ac || S.muted) return;
    if (ac.currentTime - (last[name] || -1) < 0.035) return; // не накладывать одинаковые
    last[name] = ac.currentTime;
    bank[name]();
  };
})(window.G);
