import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { casino } from '../lib/api.js'
import { sfx } from '../lib/sound.js'
import { kellyFraction } from '../lib/store.js'
import { TOPICS } from '../../shared/content.js'
import PlayingCard, { SUITS } from './PlayingCard.jsx'
import Chip, { ChipStack } from './Chip.jsx'
import Interrogation, { Nervousness } from './Interrogation.jsx'

const LOADING = ['Le croupier mélange', 'Coupez, je vous prie', 'Les jeux sont faits', 'Il prépare son bluff']
const DENOMS = [1, 5, 25, 100]

function levelFor(stats, topicId) {
  const s = stats[topicId]
  if (!s || s.seen < 2) return 1
  const acc = (s.seen - s.wrong) / s.seen
  return Math.min(5, 1 + Math.floor(acc * 4) + (s.seen > 8 ? 1 : 0))
}

function Shoe({ shuffling }) {
  return (
    <div className={`shoe ${shuffling ? 'is-shuffling' : ''}`} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <motion.span key={i} className="shoe-card" style={{ top: -i * 2, left: i * 1.5 }}
          animate={shuffling ? { x: [0, i % 2 ? 26 : -26, 0], rotate: [0, i % 2 ? 8 : -8, 0] } : { x: 0, rotate: 0 }}
          transition={shuffling ? { repeat: Infinity, duration: 0.7, delay: i * 0.08, ease: 'easeInOut' } : {}} />
      ))}
    </div>
  )
}

export default function Dealer({ chips, stats, history, topic, name, onBet, onJackpot, onBroke, onClearTopic }) {
  const [round, setRound] = useState(null)
  const [phase, setPhase] = useState('idle') // idle | loading | betting | revealed
  const [choice, setChoice] = useState(null)
  const [confidence, setConfidence] = useState(50)
  const [stake, setStake] = useState(0)
  const [double, setDouble] = useState(false)
  const [lastWin, setLastWin] = useState(0)
  const [err, setErr] = useState('')
  const [msg, setMsg] = useState(LOADING[0])
  const [dealId, setDealId] = useState(0)
  const [log, setLog] = useState([])
  const [target, setTarget] = useState(0)
  const [startedAt, setStartedAt] = useState(0)

  const topicId = round?.topic || topic
  const topicLabel = TOPICS.find((t) => t.id === topicId)?.label
  const payout = double ? 4 : 2

  async function deal(isDouble = false) {
    setErr('')
    setPhase('loading')
    setChoice(null)
    setMsg(LOADING[Math.floor(Math.random() * LOADING.length)])
    const id = topic || TOPICS[Math.floor(Math.random() * TOPICS.length)].id
    const lvl = Math.min(5, levelFor(stats, id) + (isDouble ? 2 : 0))
    const recent = history.slice(-10)
    const profile = `${name || 'Anonyme'} ; ${recent.length} paris récents, ${recent.filter((h) => h.correct).length} réussis ; confiance moyenne ${
      recent.length ? Math.round(recent.reduce((s, h) => s + h.confidence, 0) / recent.length) : 50
    } %`
    try {
      const [r] = await Promise.all([casino('deal', { topicId: id, level: lvl, profile }), new Promise((ok) => setTimeout(ok, 900))])
      setRound(r)
      setDouble(isDouble)
      setStake(isDouble ? Math.min(lastWin, chips) : 0)
      setDealId((d) => d + 1)
      setLog([])
      setTarget(0)
      setStartedAt(Date.now())
      setPhase('betting')
      ;[0, 1, 2].forEach((i) => setTimeout(sfx.flip, i * 160))
      ;[0, 1, 2].forEach((i) => setTimeout(sfx.flip, 600 + i * 180))
    } catch (e) {
      setErr(e.message)
      setPhase('idle')
    }
  }

  function addChip(v) {
    if (double) return
    sfx.chip()
    setStake((s) => Math.min(chips, s + v))
  }

  function reveal() {
    const correct = round.cards[choice].isBluff
    const delta = correct ? stake * payout : -stake
    onBet({ topicId: round.topic, confidence, correct, stake, delta, position: choice, stakeRatio: stake / Math.max(1, chips), decisionMs: Date.now() - startedAt, questions: log.length })
    setLastWin(correct ? stake * payout : 0)
    setPhase('revealed')
    setTimeout(() => {
      if (correct && double) onJackpot(`Double ou rien réussi — +${delta} jetons`)
      else if (correct) sfx.win()
      else sfx.lose()
    }, 350)
  }

  const kelly = Math.round(kellyFraction(confidence / 100, payout) * chips)
  const revealed = phase === 'revealed'
  const won = revealed && round.cards[choice].isBluff

  return (
    <section className="felt table" aria-labelledby="dealer-title">
      <div className="table-top">
        <div className="dealer-id">
          <span className="eyebrow">
            Table {topicLabel ? `· ${topicLabel}` : 'du Croupier'}
            {topic && phase !== 'loading' && <button className="link table-reset" onClick={onClearTopic}>toutes les tables</button>}
          </span>
          <h2 id="dealer-title">Deux vérités. <em>Un bluff.</em></h2>
          {round && phase !== 'loading' ? (
            <p className="dealer-line" key={dealId}>« {round.dealerLine} »</p>
          ) : (
            <p className="dealer-line muted">Repérez la carte qui ment, misez dessus, la maison paie {payout} contre 1.</p>
          )}
        </div>
        <Shoe shuffling={phase === 'loading'} />
      </div>

      <div className="felt-print" aria-hidden="true">
        <span>La maison paie {payout} contre 1</span>
        {round && <span>Difficulté {'◆'.repeat(round.level)}<i>{'◇'.repeat(5 - round.level)}</i></span>}
      </div>

      {phase === 'idle' && (
        <div className="empty-table">
          <div className="ghost-slots" aria-hidden="true"><i /><i /><i /></div>
          {chips <= 0 ? (
            <button className="btn btn-primary" onClick={onBroke}>Demander un crédit à la banque</button>
          ) : (
            <button className="btn btn-primary btn-lg" onClick={() => deal(false)}>Distribuer</button>
          )}
          {err && <p className="error" role="alert">{err}</p>}
        </div>
      )}

      {phase === 'loading' && (
        <div className="empty-table" aria-live="polite">
          <div className="ghost-slots" aria-hidden="true"><i /><i /><i /></div>
          <p className="loading-msg">{msg}<span className="dots"><i>.</i><i>.</i><i>.</i></span></p>
        </div>
      )}

      {(phase === 'betting' || revealed) && round && (
        <>
          <p className="tell" key={`t${dealId}`}><span className="eyebrow">Observation</span>{round.tell}</p>

          <div className="cards" role="radiogroup" aria-label="Choisissez la carte bluff" key={dealId}>
            {round.cards.map((c, i) => (
              <PlayingCard key={i} index={i} suit={SUITS[i]} text={c.text} faceUp
                picked={choice === i}
                verdict={revealed ? (c.isBluff ? 'bluff' : 'dim') : null}
                disabled={revealed}
                onPick={() => { sfx.chip(); setChoice(i) }}
                note={
                  <>
                  <Nervousness entries={log.filter((l) => l.card === i)} revealed={revealed} isBluff={c.isBluff} />
                  <AnimatePresence>
                    {revealed && (
                      <motion.p className={`pc-note ${c.isBluff ? 'bluff' : ''}`}
                        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 + i * 0.1 }}>
                        <b>{c.isBluff ? 'Bluff' : 'Vrai'}</b> {c.explanation}
                      </motion.p>
                    )}
                  </AnimatePresence>
                  </>
                }>
                <AnimatePresence>
                  {choice === i && stake > 0 && (
                    <motion.span className="pc-bet" key="bet"
                      initial={{ y: 180, opacity: 0, scale: 0.8 }}
                      animate={revealed ? (won ? { y: 0, scale: 1.1 } : { y: -260, opacity: 0, scale: 0.7 }) : { y: 0, opacity: 1, scale: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ type: 'spring', stiffness: 160, damping: 18, delay: revealed && !won ? 0.5 : 0 }}>
                      <ChipStack amount={stake} size={38} />
                    </motion.span>
                  )}
                  {revealed && c.isBluff && (
                    <motion.span className="stamp" key="stamp"
                      initial={{ scale: 2.6, opacity: 0, rotate: -4 }} animate={{ scale: 1, opacity: 1, rotate: -14 }}
                      transition={{ type: 'spring', stiffness: 400, damping: 16, delay: 0.15 }}>
                      Bluff
                    </motion.span>
                  )}
                </AnimatePresence>
              </PlayingCard>
            ))}
          </div>

          {phase === 'betting' && (
            <Interrogation cards={round.cards} target={target} setTarget={setTarget} log={log}
              onAnswer={(e) => setLog((l) => [...l, e])} />
          )}

          {phase === 'betting' && (
            <motion.div className="rail" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 1.3 }}>
              <div className="rail-block">
                <span className="eyebrow">Votre certitude</span>
                <div className="confidence">
                  <input type="range" min="34" max="100" value={confidence} aria-label="Certitude"
                    style={{ '--p': `${((confidence - 34) / 66) * 100}%` }}
                    onChange={(e) => setConfidence(+e.target.value)} />
                  <output>{confidence}<small>%</small></output>
                </div>
                <p className="kelly">
                  Mise de Kelly&nbsp;: <button className="link" disabled={double || !kelly} onClick={() => { sfx.chip(); setStake(kelly) }}>{kelly} jetons</button>
                  <span className="muted"> — {kelly ? 'la mise qui fait croître votre capital au plus vite.' : chips <= 0 ? 'plus de jetons : demandez un crédit à la banque.' : 'à ce niveau de certitude, ne misez pas.'}</span>
                </p>
              </div>

              <div className="rail-block">
                <span className="eyebrow">Mise {double && '· double ou rien, payé 4 contre 1'}</span>
                <div className="denoms">
                  {DENOMS.map((v) => (
                    <motion.button key={v} className="denom" whileHover={{ y: -4 }} whileTap={{ y: 2, scale: 0.94 }}
                      disabled={double || stake + v > chips} onClick={() => addChip(v)} aria-label={`Ajouter ${v}`}>
                      <Chip value={v} size={46} />
                    </motion.button>
                  ))}
                  <button className="btn btn-ghost btn-sm" disabled={double || !stake} onClick={() => setStake(0)}>Effacer</button>
                </div>
              </div>

              {chips <= 0 && <button className="btn btn-ghost" onClick={onBroke}>Crédit de la banque (+50)</button>}
              <button className="btn btn-primary btn-lg place" disabled={choice === null || stake < 1} onClick={reveal}>
                {choice === null ? 'Choisissez une carte' : stake < 1 ? 'Posez vos jetons' : `Miser ${stake} sur la carte ${choice + 1}`}
              </button>
            </motion.div>
          )}

          <AnimatePresence>
            {revealed && (
              <motion.div className={`verdict ${won ? 'win' : 'lose'}`} role="status"
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
                <div>
                  <span className="eyebrow">{won ? 'Gagné' : 'Perdu'}</span>
                  <p className="verdict-title">{won ? 'Bluff démasqué.' : 'La maison gagne cette main.'}</p>
                </div>
                <p className={`verdict-amount ${won ? 'pos' : 'neg'}`}>{won ? `+${lastWin}` : `−${stake}`}</p>
                <div className="verdict-actions">
                  {won && <button className="btn btn-ghost" onClick={() => deal(true)}>Double ou rien</button>}
                  {chips > 0
                    ? <button className="btn btn-primary" onClick={() => deal(false)}>Main suivante</button>
                    : <button className="btn btn-primary" onClick={onBroke}>Crédit de la banque (+50)</button>}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </>
      )}
    </section>
  )
}
