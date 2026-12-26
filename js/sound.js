/* Every sound is made in code, there are no audio files. */
let ac,
  loud = true;
const snd = (f) => {
  if (!loud) return;
  try {
    ac ??= new AudioContext();
    ac.resume();
    f(ac, ac.currentTime);
  } catch {}
};
export const beep = (hz, len = 0.12, type = "triangle", v = 0.08, at = 0) =>
  snd((a, t) => {
    const o = a.createOscillator(),
      g = a.createGain();
    o.type = type;
    o.frequency.value = hz;
    g.gain.setValueAtTime(v, t + at);
    g.gain.exponentialRampToValueAtTime(0.0001, t + at + len);
    o.connect(g).connect(a.destination);
    o.start(t + at);
    o.stop(t + at + len);
  });
export const rattle = (up) =>
  snd((a, t) => {
    const n = a.sampleRate * 0.75,
      b = a.createBuffer(1, n, a.sampleRate),
      d = b.getChannelData(0);
    for (let i = 0; i < n; i++) {
      const u = i / n,
        k = (u * (up ? 15 + u * 9 : 24 - u * 9)) % 1;
      d[i] = (Math.random() * 2 - 1) * Math.exp(-k * 9) * (1 - u * 0.5);
    }
    const s = a.createBufferSource(),
      f = a.createBiquadFilter(),
      g = a.createGain();
    s.buffer = b;
    f.type = "bandpass";
    f.frequency.value = 1500;
    f.Q.value = 0.8;
    g.gain.value = 0.22;
    s.connect(f).connect(g).connect(a.destination);
    s.start(t);
  });
export const win = () => [523, 659, 784, 1047].forEach((h, i) => beep(h, 0.3, "triangle", 0.08, i * 0.09));
export const toggleSound = () => (loud = !loud);
