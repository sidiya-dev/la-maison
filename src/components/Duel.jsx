import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { casino } from '../lib/api.js'
import { sfx } from '../lib/sound.js'
import { TOPICS } from '../../shared/content.js'
import Chip, { ChipStack } from './Chip.jsx'

const PAYOUT = 3
const THINK = ['Le croupier relit les deux cartes', 'Il compare vos formulations', 'Il cherche la faille', 'Il vous observe par-dessus ses lunettes']

/** Le Duel : les rôles s'inversent, c'est au joueur de bluffer l'IA. */
export default function Duel({ chips, topic, onResult }) {
  const [topicId, setTopicId] = useState(topic || TOPICS[0].id)
  const [truth, setTruth] = useState('')
  const [bluff, setBluff] = useState('')
  const [stake, setStake] = useState(0)
  const [phase, setPhase] = useState('write') // write | thinking | verdict
  const [order, setOrder] = useState(null) // { A: 'truth'|'bluff', B: ... }
  const [res, setRes] = useState(null)
  const [think, setThink] = useState(THINK[0])
  const [err, setErr] = useState('')

  const ready = truth.trim().length > 12 && bluff.trim().length > 12 && stake > 0

  async function play() {
    const o = Math.random() < 0.5 ? { A: 'truth', B: 'bluff' } : { A: 'bluff', B: 'truth' }
    const text = { truth: truth.trim(), bluff: bluff.trim() }
    setOrder(o)
    setPhase('thinking')
    setErr('')
    sfx.flip()
    let k = 0
    const id = setInterval(() => setThink(THINK[++k % THINK.length]), 1100)
    try {
      const [r] = await Promise.all([
        casino('duel', { topicId, statements: { A: text[o.A], B: text[o.B] } }),
        new Promise((ok) => setTimeout(ok, 2600)),
      ])
      const fooled = o[r.guess] !== 'bluff'
      setRes({ ...r, fooled })
      setPhase('verdict')
      if (fooled) onResult(stake * PAYOUT, stake * PAYOUT >= 50 ? `Vous avez bluffé la machine — +${stake * PAYOUT}` : null)
      else onResult(-stake)
      setTimeout(fooled ? sfx.win : sfx.lose, 300)
    } catch (e) {
      setErr(e.message)
      setPhase('write')
    } finally {
      clearInterval(id)
    }
  }

  function again() {
    setPhase('write')
    setRes(null)
    setBluff('')
    setTruth('')
    setStake(0)
  }

  const cards = order ? ['A', 'B'].map((k) => ({ k, kind: order[k], text: order[k] === 'truth' ? truth : bluff })) : []

  return (
    <section className="felt table duel" aria-labelledby="duel-title">
      <span className="eyebrow">Le Duel · les rôles s’inversent</span>
      <h2 id="duel-title">À vous de bluffer. <em>L’IA doit vous démasquer.</em></h2>
      <p className="lede">
        Écrivez une vérité et un mensonge sur le sujet. La machine les reçoit mélangés et doit trouver le faux.
        Pour la tromper, il faut maîtriser le sujet : un bon bluff ressemble à une vérité. Elle paie {PAYOUT} contre 1.
      </p>

      <AnimatePresence mode="wait">
        {phase === 'write' && (
          <motion.div key="write" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, y: -10 }}>
            <div className="duel-topics" role="radiogroup" aria-label="Sujet du duel">
              {TOPICS.map((t) => (
                <button key={t.id} role="radio" aria-checked={topicId === t.id} className={`preset ${topicId === t.id ? 'on' : ''}`} onClick={() => setTopicId(t.id)}>
                  <i className="swatch" style={{ background: t.color }} />{t.label}
                </button>
              ))}
            </div>
            <div className="duel-cards">
              <label className="write-card">
                <span className="write-tag">Votre vérité</span>
                <textarea value={truth} maxLength={220} rows={5} placeholder="Une affirmation exacte et vérifiable…" onChange={(e) => setTruth(e.target.value)} />
                <span className="count">{truth.length}/220</span>
              </label>
              <label className="write-card bluff">
                <span className="write-tag">Votre bluff</span>
                <textarea value={bluff} maxLength={220} rows={5} placeholder="Une affirmation fausse mais crédible…" onChange={(e) => setBluff(e.target.value)} />
                <span className="count">{bluff.length}/220</span>
              </label>
            </div>
            <div className="rail duel-rail">
              <div className="rail-block">
                <span className="eyebrow">Mise</span>
                <div className="denoms">
                  {[1, 5, 25, 100].map((v) => (
                    <motion.button key={v} className="denom" whileHover={{ y: -4 }} whileTap={{ y: 2, scale: 0.94 }}
                      disabled={stake + v > chips} onClick={() => { sfx.chip(); setStake(stake + v) }} aria-label={`Ajouter ${v}`}>
                      <Chip value={v} size={46} />
                    </motion.button>
                  ))}
                  <button className="btn btn-ghost btn-sm" disabled={!stake} onClick={() => setStake(0)}>Effacer</button>
                </div>
              </div>
              <div className="rail-block duel-pot">{stake > 0 && <ChipStack amount={stake} size={36} />}<span className="mono">{stake} → {stake * PAYOUT}</span></div>
              <button className="btn btn-primary btn-lg place" disabled={!ready} onClick={play}>
                {chips <= 0 ? 'Plus de jetons : passez à la table du croupier' : !truth.trim() || !bluff.trim() ? 'Écrivez vos deux cartes' : !stake ? 'Posez vos jetons' : 'Défier le croupier'}
              </button>
            </div>
            {err && <p className="error" role="alert">{err}</p>}
          </motion.div>
        )}

        {phase !== 'write' && (
          <motion.div key="play" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="duel-cards played">
              {cards.map((c, i) => {
                const accused = res?.guess === c.k
                return (
                  <motion.div key={c.k} className={`duel-card ${phase === 'verdict' ? (accused ? 'accused' : 'spared') : ''}`}
                    initial={{ x: i ? 200 : -200, rotate: i ? 8 : -8, opacity: 0 }}
                    animate={phase === 'thinking'
                      ? { x: 0, opacity: 1, rotate: [i ? 2 : -2, i ? -1 : 1, i ? 2 : -2], y: [0, -6, 0] }
                      : { x: 0, opacity: 1, rotate: i ? 2 : -2, y: accused ? -10 : 0 }}
                    transition={phase === 'thinking' ? { repeat: Infinity, duration: 2.2, delay: i * 0.3 } : { type: 'spring', stiffness: 120, damping: 14 }}>
                    <span className="pc-index tl"><b>{c.k}</b></span>
                    <p className="pc-text">{c.text}</p>
                    {phase === 'verdict' && (
                      <>
                        {accused && (
                          <motion.span className="accuse" initial={{ scale: 2.4, opacity: 0 }} animate={{ scale: 1, opacity: 1, rotate: -10 }} transition={{ type: 'spring', stiffness: 380, damping: 15 }}>
                            Accusée
                          </motion.span>
                        )}
                        <span className={`truth-tag ${c.kind}`}>{c.kind === 'bluff' ? 'Votre bluff' : 'Votre vérité'}</span>
                      </>
                    )}
                  </motion.div>
                )
              })}
            </div>

            {phase === 'thinking' && (
              <p className="loading-msg center-text" aria-live="polite">{think}<span className="dots"><i>.</i><i>.</i><i>.</i></span></p>
            )}

            {phase === 'verdict' && res && (
              <motion.div className={`verdict duel-verdict ${res.fooled ? 'win' : 'lose'}`} role="status" initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
                <div>
                  <span className="eyebrow">{res.fooled ? 'La machine s’est trompée' : 'Bluff démasqué'} · certitude {Math.round(res.confidence * 100)} %</span>
                  <p className="verdict-title">{res.fooled ? 'Vous avez bluffé l’IA.' : 'L’IA vous a lu.'}</p>
                  <p className="duel-reason">« {res.reasoning} »</p>
                  <p className="fine">Conseil du croupier : {res.tip}</p>
                  {res.warning && <p className="warning">⚠ {res.warning}</p>}
                </div>
                <p className={`verdict-amount ${res.fooled ? 'pos' : 'neg'}`}>{res.fooled ? `+${stake * PAYOUT}` : `−${stake}`}</p>
                <button className="btn btn-primary" onClick={again}>Nouveau duel</button>
              </motion.div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  )
}
