import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { casino } from '../lib/api.js'
import { sfx } from '../lib/sound.js'
import { kellyFraction, usePersistent } from '../lib/store.js'
import { ORBIT_URL } from '../../shared/content.js'
import Chip, { ChipStack } from './Chip.jsx'

// V. Le Départ : Stéphane veut partir. Le joueur lit la situation et mise GO, ATTENDRE ou NO-GO.
// La main « en direct » est la vraie situation dans ORBIT ; on retourne ensuite ses 9 vérifications une à une.
const DENOMS = [1, 5, 25, 100]
const CHOICES = [
  { id: 'GO', label: 'GO', hint: 'Il peut partir' },
  { id: 'WAIT', label: 'Attendre', hint: 'Il peut partir, mais mieux vaut patienter' },
  { id: 'NO-GO', label: 'NO-GO', hint: 'Il ne part pas' },
]
const fr = (n) => (typeof n === 'number' ? n.toLocaleString('fr-FR') : n)
const PHASE = { day: 'jour', dawn: 'aube', dusk: 'crépuscule', night: 'nuit' }
const STORM = { sandstorm: 'Tempête de sable', thunderstorm: 'Orage', 'heavy rain': 'Pluie forte' }

function Situation({ s }) {
  const w = s.weather
  const tiles = [
    ['Mission', `Jour ${s.mission.day} / ${s.mission.of}`, `${s.mission.clock} · ${PHASE[s.mission.phase] || s.mission.phase}`],
    ['Sortie', s.trip.name, `${s.trip.days} jour${s.trip.days > 1 ? 's' : ''}${s.trip.withRobot ? ', avec QrX16' : ''}`],
    ['Météo', `${w.tempC} °C · ressenti ${w.feelsC} °C`, `pic ${w.peakC} °C · vent jusqu'à ${w.peakWindKmh} km/h${w.storm ? ` · ${STORM[w.storm.kind] || 'tempête'} dans ${w.storm.inMin} min` : ''}`],
    s.vigilance == null
      ? ['Corps', 'Santé privée', 'ORBIT ne publie pas la santé de Stéphane : le verdict porte sur le matériel, la météo et la logistique']
      : ['Corps', `Vigilance ${s.vigilance} / 100`, s.incidentOpen ? 'Incident encore ouvert au QG' : 'Aucun incident ouvert'],
    ['Sac', `${s.pack.packed} / ${s.pack.total} indispensables`, `batteries : il faut ${s.pack.minBattery} %`],
    ['Batteries', s.pack.devices.map((d) => `${d.name} ${d.level} %`).join(' · '), ''],
    ['Réserves', `Eau ${fr(s.stock.waterL)} L · vivres ${fr(s.stock.foodKcal)} kcal · sels ${s.stock.salts}`, `besoin : ${fr(s.stock.needWaterL)} L · ${fr(s.stock.needFoodKcal)} kcal · ${s.stock.needSalts} sels`],
    ...(s.trip.withRobot && s.rover ? [['QrX16', `Batterie ${s.rover.battery} %`, s.rover.status === 'en_route' ? 'en route' : 'au camp']] : []),
  ]
  return (
    <div className="dp-dossier">
      {tiles.map(([k, a, b], i) => (
        <motion.div key={k} className="dp-tile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 * i }}>
          <span className="eyebrow">{k}</span>
          <b>{a}</b>
          {b && <small>{b}</small>}
        </motion.div>
      ))}
    </div>
  )
}

export default function Depart({ chips, onBet, onJackpot, onBroke }) {
  const [hand, setHand] = useState(null)
  const [phase, setPhase] = useState('idle') // idle | loading | betting | revealed
  const [choice, setChoice] = useState(null)
  const [confidence, setConfidence] = useState(50)
  const [stake, setStake] = useState(0)
  const [err, setErr] = useState('')
  const [startedAt, setStartedAt] = useState(0)
  const [seen, setSeen] = usePersistent('depart-seen', [])

  async function deal() {
    setPhase('loading'); setErr(''); setChoice(null); setStake(0); setConfidence(50)
    sfx.flip()
    try {
      const h = await casino('depart', { seen })
      if (h.sig) setSeen((s) => [...s.slice(-49), h.sig])
      setHand(h); setPhase('betting'); setStartedAt(Date.now())
    } catch (e) { setErr(e.message); setPhase('idle') }
  }

  const payout = 2
  const kelly = Math.round(kellyFraction(confidence / 100, payout) * chips)
  const revealed = phase === 'revealed'
  const won = revealed && choice === hand.verdict

  function reveal() {
    const correct = choice === hand.verdict
    const delta = correct ? stake * payout : -stake
    // Ce qu'il a raté : les vérifications en défaut quand il a dit GO, ou trop sévère quand il a dit NO-GO.
    const missed = correct ? [] : hand.checks.filter((c) => c.level !== 'ok').map((c) => c.key)
    onBet({ topicId: 'depart', game: 'depart', said: choice, truth: hand.verdict, missed, confidence, correct, stake, delta,
      position: null, stakeRatio: stake / Math.max(1, chips), decisionMs: Date.now() - startedAt, questions: 0 })
    setPhase('revealed')
    setTimeout(() => {
      if (correct && hand.source === 'orbit') onJackpot(`Lecture exacte de la situation réelle — +${delta} jetons`)
      else if (correct) sfx.win()
      else sfx.lose()
    }, 400 + hand.checks.length * 120)
  }

  return (
    <section className="felt table depart" aria-labelledby="depart-title">
      <div className="table-top">
        <div className="dealer-id">
          <span className="eyebrow">Table du Départ {hand && phase !== 'loading' && (hand.source === 'orbit'
            ? <span className="dp-live">· situation réelle, en direct d’ORBIT</span>
            : <span className="dp-train">· entraînement, mêmes règles qu’ORBIT</span>)}</span>
          <h2 id="depart-title">Stéphane veut partir. <em>Vous le laissez ?</em></h2>
          <p className="dealer-line muted">Lisez son dossier, puis misez : GO, ATTENDRE ou NO-GO. La maison paie {payout} contre 1. Le verdict est celui d’<a href={ORBIT_URL} target="_blank" rel="noreferrer">ORBIT</a>, son assistant de terrain.</p>
        </div>
      </div>

      {(phase === 'idle' || phase === 'loading') && (
        <div className="empty-table" aria-live="polite">
          {phase === 'loading'
            ? <p className="loading-msg">Le QG transmet le dossier<span className="dots"><i>.</i><i>.</i><i>.</i></span></p>
            : chips <= 0
              ? <button className="btn btn-primary" onClick={onBroke}>Demander un crédit à la banque</button>
              : <button className="btn btn-primary btn-lg" onClick={deal}>Ouvrir le dossier</button>}
          {err && <p className="error" role="alert">{err}</p>}
        </div>
      )}

      {(phase === 'betting' || revealed) && hand && (
        <>
          <Situation s={hand.situation} />

          <div className="dp-choices" role="radiogroup" aria-label="Votre verdict">
            {CHOICES.map((c) => (
              <button key={c.id} role="radio" aria-checked={choice === c.id} disabled={revealed}
                className={`dp-choice dp-${c.id} ${choice === c.id ? 'is-picked' : ''} ${revealed && hand.verdict === c.id ? 'is-truth' : ''}`}
                onClick={() => { sfx.chip(); setChoice(c.id) }}>
                <b>{c.label}</b><small>{c.hint}</small>
                <AnimatePresence>
                  {choice === c.id && stake > 0 && (
                    <motion.span className="dp-bet" initial={{ y: 60, opacity: 0 }} animate={revealed ? (won ? { y: 0, scale: 1.1 } : { y: -120, opacity: 0 }) : { y: 0, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 170, damping: 18 }}>
                      <ChipStack amount={stake} size={30} />
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            ))}
          </div>

          {phase === 'betting' && (
            <motion.div className="rail" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.5 }}>
              <div className="rail-block">
                <span className="eyebrow">Votre certitude</span>
                <div className="confidence">
                  <input type="range" min="34" max="100" value={confidence} aria-label="Certitude"
                    style={{ '--p': `${((confidence - 34) / 66) * 100}%` }} onChange={(e) => setConfidence(+e.target.value)} />
                  <output>{confidence}<small>%</small></output>
                </div>
                <p className="kelly">
                  Mise de Kelly&nbsp;: <button className="link" disabled={!kelly} onClick={() => { sfx.chip(); setStake(Math.min(kelly, chips)) }}>{kelly} jetons</button>
                  <span className="muted"> — {kelly ? 'la mise qui fait croître votre capital au plus vite.' : 'à ce niveau de certitude, ne misez pas.'}</span>
                </p>
              </div>
              <div className="rail-block">
                <span className="eyebrow">Mise</span>
                <div className="denoms">
                  {DENOMS.map((v) => (
                    <motion.button key={v} className="denom" whileHover={{ y: -4 }} whileTap={{ y: 2, scale: 0.94 }}
                      disabled={stake + v > chips} onClick={() => { sfx.chip(); setStake((s) => s + v) }} aria-label={`Ajouter ${v}`}>
                      <Chip value={v} size={46} />
                    </motion.button>
                  ))}
                  <button className="btn btn-ghost btn-sm" disabled={!stake} onClick={() => setStake(0)}>Effacer</button>
                </div>
              </div>
              <button className="btn btn-primary btn-lg place" disabled={!choice || stake < 1} onClick={reveal}>
                {!choice ? 'Choisissez un verdict' : stake < 1 ? 'Posez vos jetons' : `Miser ${stake} sur ${CHOICES.find((c) => c.id === choice).label}`}
              </button>
            </motion.div>
          )}

          {revealed && (
            <>
              <ol className="dp-checks" aria-label="Les vérifications d’ORBIT">
                {hand.checks.map((c, i) => (
                  <motion.li key={c.key} className={`dp-check lvl-${c.level}`} initial={{ rotateX: 90, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }}
                    transition={{ delay: 0.15 + i * 0.12, duration: 0.35 }}>
                    <span className="dp-lvl">{c.level === 'ok' ? 'OK' : c.level === 'wait' ? 'Attendre' : 'Bloque'}</span>
                    <b>{c.label}</b><span>{c.detail}</span>
                  </motion.li>
                ))}
              </ol>
              <motion.div className={`verdict ${won ? 'win' : 'lose'}`} role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + hand.checks.length * 0.12 }}>
                <div>
                  <span className="eyebrow">Verdict d’ORBIT : {hand.verdict === 'WAIT' ? 'ATTENDRE' : hand.verdict}</span>
                  <p className="verdict-title">{won ? 'Vous avez lu la situation comme ORBIT.'
                    : choice === 'GO' ? 'Vous l’auriez laissé partir. Regardez les lignes en rouge.'
                    : hand.verdict === 'GO' ? 'Trop prudent : tout était en ordre.' : 'Pas tout à fait : relisez les lignes marquées.'}</p>
                </div>
                <p className={`verdict-amount ${won ? 'pos' : 'neg'}`}>{won ? `+${stake * payout}` : `−${stake}`}</p>
                <div className="verdict-actions">
                  {chips > 0 ? <button className="btn btn-primary" onClick={deal}>Dossier suivant</button>
                    : <button className="btn btn-primary" onClick={onBroke}>Crédit de la banque (+50)</button>}
                </div>
              </motion.div>
            </>
          )}
        </>
      )}
    </section>
  )
}
