// Sons synthétisés (Web Audio) : aucun fichier à charger.
let ctx
const read = (k) => { try { return localStorage.getItem(k) } catch { return null } }
let muted = read('muted') === 'true'
export const isMuted = () => muted
export const setMuted = (m) => { muted = m; try { localStorage.setItem('muted', m) } catch { /* ignore */ } }

function tone(freq, dur = 0.1, type = 'sine', when = 0, vol = 0.15) {
  if (muted) return
  const AC = window.AudioContext || window.webkitAudioContext
  if (!AC) return
  try { ctx ||= new AC() } catch { return }
  if (ctx.state === 'suspended') ctx.resume().catch(() => {})
  const o = ctx.createOscillator()
  const g = ctx.createGain()
  o.type = type
  o.frequency.value = freq
  const t = ctx.currentTime + when
  g.gain.setValueAtTime(vol, t)
  g.gain.exponentialRampToValueAtTime(0.001, t + dur)
  o.connect(g).connect(ctx.destination)
  o.start(t)
  o.stop(t + dur)
}

export const sfx = {
  chip: () => { tone(1800, 0.05, 'square', 0, 0.05); tone(2400, 0.04, 'square', 0.03, 0.04) },
  flip: () => tone(500, 0.08, 'triangle'),
  tick: () => tone(900, 0.02, 'square', 0, 0.04),
  win: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.2, 'triangle', i * 0.1)),
  lose: () => [400, 300, 200].forEach((f, i) => tone(f, 0.25, 'sawtooth', i * 0.15, 0.08)),
  jackpot: () => [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => tone(f, 0.18, 'square', i * 0.09, 0.08)),
}
