import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { casino } from '../lib/api.js'
import { sfx } from '../lib/sound.js'
import { TOPICS } from '../../shared/content.js'

const C = 200
const polar = (deg, r) => {
  const a = ((deg - 90) * Math.PI) / 180
  return [C + r * Math.cos(a), C + r * Math.sin(a)]
}
function slicePath(a0, a1, r0, r1) {
  const [x0, y0] = polar(a0, r1), [x1, y1] = polar(a1, r1)
  const [x2, y2] = polar(a1, r0), [x3, y3] = polar(a0, r0)
  const big = a1 - a0 > 180 ? 1 : 0
  return `M${x0},${y0} A${r1},${r1} 0 ${big} 1 ${x1},${y1} L${x2},${y2} A${r0},${r0} 0 ${big} 0 ${x3},${y3} Z`
}
function arcPath(a0, a1, r) {
  const [x0, y0] = polar(a0, r), [x1, y1] = polar(a1, r)
  return `M${x0},${y0} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}`
}

const SPIN_MS = 5200
const TRACK = 168, POCKET = 140

export default function Roulette({ stats, onLand }) {
  const [data, setData] = useState(null)
  const [loadErr, setLoadErr] = useState('')
  const [rot, setRot] = useState(0)
  const [ballRot, setBallRot] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [landed, setLanded] = useState(null)
  const [reveal, setReveal] = useState(false)

  const load = () => {
    setLoadErr('')
    casino('roulette', { stats }).then(setData).catch((e) => setLoadErr(e.message))
  }
  useEffect(load, [])

  if (!data) {
    return (
      <section className="felt table center-block">
        {loadErr ? (
          <div className="center-text">
            <p className="error" role="alert">{loadErr}</p>
            <button className="btn btn-primary" onClick={load}>Réessayer</button>
          </div>
        ) : (
          <p className="loading-msg">La roulette se calibre sur votre profil<span className="dots"><i>.</i><i>.</i><i>.</i></span></p>
        )}
      </section>
    )
  }

  let acc = 0
  const slices = data.slices.map((s) => {
    const a0 = acc
    acc += s.p * 360
    const t = TOPICS.find((x) => x.id === s.id)
    return { ...s, a0, a1: acc, label: t.label, color: t.color }
  })

  function spin() {
    if (spinning) return
    sfx.chip()
    let r = Math.random()
    const target = slices.find((s) => (r -= s.p) <= 0) || slices[slices.length - 1]
    // On vise un point aléatoire à l'intérieur de la case, pas son centre : plus crédible.
    const span = target.a1 - target.a0
    const aim = target.a0 + span * (0.2 + Math.random() * 0.6)
    const current = ((rot % 360) + 360) % 360
    setRot(rot + 360 * 4 + ((360 - aim - current + 720) % 360))
    setBallRot(ballRot - 360 * 7)
    setSpinning(true)
    setLanded(null)
    let t = 0
    const tick = () => {
      t += 1
      sfx.tick()
      if (t < 34) setTimeout(tick, 40 + t * t * 0.18)
    }
    tick()
    setTimeout(() => { setSpinning(false); setLanded(target); sfx.win() }, SPIN_MS)
  }

  return (
    <section className="felt table roulette" aria-labelledby="roul-title">
      <div className="roulette-main">
        <span className="eyebrow">Roulette transparente</span>
        <h2 id="roul-title">Une roulette <em>qui montre ses cotes.</em></h2>
        <p className="lede">
          Les cases n’ont pas la même taille : l’IA les dimensionne selon vos lacunes.
          Une vraie roulette cache ses probabilités — celle-ci les assume.
        </p>

        <div className="wheel-wrap">
          <span className="marker" aria-hidden="true" />
          <svg viewBox="0 0 400 400" className="wheel" role="img"
            aria-label={`Roulette : ${slices.map((s) => `${s.label} ${Math.round(s.p * 100)} %`).join(', ')}`}>
            <defs>
              <radialGradient id="wood" cx=".5" cy=".5" r=".5">
                <stop offset=".86" stopColor="#2a160b" /><stop offset=".93" stopColor="#5b3519" /><stop offset="1" stopColor="#1d0f07" />
              </radialGradient>
              <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stopColor="#f1dfae" /><stop offset=".45" stopColor="#b48a45" /><stop offset="1" stopColor="#5e4421" />
              </linearGradient>
              <radialGradient id="track" cx=".5" cy=".5" r=".5">
                <stop offset=".8" stopColor="#16110d" /><stop offset="1" stopColor="#3a2a1d" />
              </radialGradient>
              <radialGradient id="ball" cx=".35" cy=".3" r=".7">
                <stop offset="0" stopColor="#fff" /><stop offset=".6" stopColor="#ddd6c8" /><stop offset="1" stopColor="#8d867a" />
              </radialGradient>
              <radialGradient id="vignette" cx=".5" cy=".5" r=".5">
                <stop offset=".55" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#000" stopOpacity=".45" />
              </radialGradient>
            </defs>

            <circle cx={C} cy={C} r="198" fill="url(#wood)" />
            <circle cx={C} cy={C} r="180" fill="url(#track)" />
            <circle cx={C} cy={C} r="180" fill="none" stroke="url(#brass)" strokeWidth="1.5" />

            <motion.g style={{ originX: '200px', originY: '200px' }} animate={{ rotate: rot }}
              transition={{ duration: SPIN_MS / 1000, ease: [0.12, 0.7, 0.18, 1] }}>
              {slices.map((s) => (
                <g key={s.id}>
                  <path d={slicePath(s.a0, s.a1, 62, 156)} fill={s.color} />
                  <path d={slicePath(s.a0, s.a1, 140, 156)} fill="#000" opacity=".28" />
                  <path id={`lbl-${s.id}`} d={arcPath(s.a0, s.a1, 108)} fill="none" />
                  <text className="wheel-label"><textPath href={`#lbl-${s.id}`} startOffset="50%" textAnchor="middle">{s.label}</textPath></text>
                  <text className="wheel-pct"><textPath href={`#lbl-${s.id}`} startOffset="50%" textAnchor="middle">
                    <tspan dy="17">{Math.round(s.p * 100)} %</tspan></textPath></text>
                  {[s.a0].map((a) => {
                    const [x0, y0] = polar(a, 62), [x1, y1] = polar(a, 158)
                    return <line key={a} x1={x0} y1={y0} x2={x1} y2={y1} stroke="url(#brass)" strokeWidth="2" />
                  })}
                </g>
              ))}
              <circle cx={C} cy={C} r="156" fill="url(#vignette)" />
              <circle cx={C} cy={C} r="156" fill="none" stroke="url(#brass)" strokeWidth="2" />
              <circle cx={C} cy={C} r="62" fill="#1d0f07" stroke="url(#brass)" strokeWidth="2" />
              {[0, 90, 180, 270].map((a) => (
                <rect key={a} x="196" y="150" width="8" height="40" rx="4" fill="url(#brass)" transform={`rotate(${a} 200 200)`} />
              ))}
              <circle cx={C} cy={C} r="16" fill="url(#brass)" />
              <circle cx={C} cy={C} r="6" fill="#f1dfae" />
            </motion.g>

            <motion.g style={{ originX: '200px', originY: '200px' }} animate={{ rotate: ballRot }}
              transition={{ duration: (SPIN_MS - 300) / 1000, ease: [0.2, 0.6, 0.25, 1] }}>
              <motion.circle cx={C} r="7" fill="url(#ball)"
                initial={{ cy: C - TRACK }}
                animate={spinning
                  ? { cy: [C - TRACK, C - TRACK, C - POCKET + 8, C - POCKET - 4, C - POCKET + 2, C - POCKET] }
                  : { cy: landed ? C - POCKET : C - TRACK }}
                transition={spinning ? { duration: SPIN_MS / 1000, times: [0, 0.62, 0.78, 0.86, 0.93, 1] } : { duration: 0 }} />
            </motion.g>
          </svg>
        </div>

        <div className="wheel-actions">
          <button className="btn btn-primary btn-lg" onClick={spin} disabled={spinning}>
            {spinning ? 'Rien ne va plus' : 'Lancer la bille'}
          </button>
          <button className="btn btn-ghost" onClick={() => setReveal(!reveal)} aria-expanded={reveal}>
            {reveal ? 'Remettre le voile' : 'Lever le voile'}
          </button>
        </div>

        <AnimatePresence>
          {landed && (
            <motion.div className="verdict win" role="status" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div>
                <span className="eyebrow">La bille s’arrête sur</span>
                <p className="verdict-title">{landed.label}</p>
              </div>
              <p className="verdict-amount">{Math.round(landed.p * 100)}<small>%</small></p>
              <button className="btn btn-primary" onClick={() => onLand(landed.id)}>Jouer cette table</button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence>
        {reveal && (
          <motion.aside className="ledger" aria-label="Les vraies cotes"
            initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 24 }}>
            <span className="eyebrow">Registre de la maison</span>
            <h3>Ce qu’un algorithme ne vous dit jamais</h3>
            <ol>
              {slices.map((s, i) => (
                <motion.li key={s.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.07 }}>
                  <div className="ledger-row">
                    <span><i className="swatch" style={{ background: s.color }} />{s.label}</span>
                    <b>{Math.round(s.p * 100)} %</b>
                  </div>
                  <div className="meter"><motion.div style={{ background: s.color }} initial={{ width: 0 }} animate={{ width: `${s.p * 100}%` }} transition={{ delay: 0.2 + i * 0.07, duration: 0.7 }} /></div>
                  <small>{s.reason}</small>
                </motion.li>
              ))}
            </ol>
            <p className="fine">Source : {data.source === 'ai' ? 'IA, calculée sur vos dernières mains' : 'calcul local (mode hors-ligne)'}.</p>
          </motion.aside>
        )}
      </AnimatePresence>
    </section>
  )
}
