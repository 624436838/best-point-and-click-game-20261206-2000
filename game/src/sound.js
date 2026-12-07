// Every sound is synthesised with WebAudio: no audio files, nothing to download.
// A tiny synth: short blips for clicks, a chime for pickups, filtered noise for the
// pour and the match strike, a swell for the lamp, an arpeggio for the win, and a soft
// rain bed that can be muted with M.
export function createSound() {
  let ctx = null;
  let master = null;
  let rainNodes = null;
  let muted = false;

  function ensure() {
    if (ctx) return true;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.5;
      master.connect(ctx.destination);
    } catch {
      return false;
    }
    return true;
  }

  function tone(freq, dur, type, vol, when = 0, slideTo = 0) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + when;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + dur + 0.05);
  }

  function noise(dur, vol, filterFreq, when = 0, slideTo = 0) {
    if (!ensure() || muted) return;
    const t0 = ctx.currentTime + when;
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(filterFreq, t0);
    if (slideTo) filter.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    filter.Q.value = 0.8;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, t0);
    gain.gain.linearRampToValueAtTime(vol, t0 + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
    src.stop(t0 + dur + 0.05);
  }

  function unlock() {
    if (ensure() && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }

  function startRain() {
    if (!ensure() || rainNodes || muted) return;
    const len = ctx.sampleRate * 2;
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1;
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;
    const gain = ctx.createGain();
    gain.gain.value = 0.045;
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start();
    rainNodes = { src, gain };
  }

  function stopRain() {
    if (!rainNodes) return;
    try { rainNodes.src.stop(); } catch { /* already stopped */ }
    rainNodes = null;
  }

  return {
    unlock,
    startRain,
    stopRain,
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      if (master) master.gain.value = muted ? 0 : 0.5;
      if (muted) stopRain();
      else startRain();
      return muted;
    },
    click() { tone(660, 0.07, 'sine', 0.12); },
    step() { noise(0.05, 0.05, 500); },
    pickup() { tone(523, 0.12, 'sine', 0.16); tone(784, 0.18, 'sine', 0.16, 0.09); },
    pour() { noise(0.7, 0.14, 300, 0, 900); tone(180, 0.5, 'sine', 0.06, 0.05, 90); },
    strike() { noise(0.25, 0.25, 2400, 0, 700); tone(1200, 0.1, 'square', 0.05); },
    ignite() {
      noise(0.9, 0.2, 500, 0, 3200);
      tone(220, 1.1, 'sine', 0.12, 0, 440);
      tone(330, 1.1, 'sine', 0.08, 0.15, 660);
    },
    meow() { tone(620, 0.22, 'sine', 0.1, 0, 880); tone(880, 0.16, 'sine', 0.08, 0.2, 700); },
    deny() { tone(196, 0.14, 'square', 0.07); tone(165, 0.2, 'square', 0.07, 0.12); },
    win() {
      const notes = [523, 659, 784, 1047, 784, 1047];
      notes.forEach((n, i) => tone(n, 0.35, 'triangle', 0.14, i * 0.14));
    },
  };
}
