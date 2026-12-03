import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { casino } from '../lib/api.js'
import { sfx } from '../lib/sound.js'
import { SUITS } from './PlayingCard.jsx'
import Typewriter from './Typewriter.jsx'

export const MAX_QUESTIONS = 3
const PRESETS = ['Quelle est votre source ?', 'Vous en êtes certain ?', 'Donnez-moi un chiffre précis.', 'Pourquoi devrais-je vous croire ?']

/** Le joueur dispose de 3 questions par main pour faire craquer le croupier. */
export default function Interrogation({ cards, target, setTarget, log, onAnswer, disabled }) {
  const [q, setQ] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const left = MAX_QUESTIONS - log.length

  async function ask(question) {
    if (!question.trim() || busy || left <= 0) return
    setBusy(true)
    setErr('')
    sfx.chip()
    try {
      const transcript = log.filter((l) => l.card === target).map((l) => ({ q: l.q, a: l.a }))
      const r = await casino('interrogate', { card: cards[target], question, transcript })
      onAnswer({ card: target, q: question, a: r.answer, hedge: r.hedge, signal: r.signal })
      setQ('')
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="interro">
      <div className="interro-head">
        <div>
          <span className="eyebrow">Interrogatoire</span>
          <p className="interro-title">Faites craquer le croupier.</p>
        </div>
        <div className="q-tokens" aria-label={`${left} questions restantes`}>
          {[...Array(MAX_QUESTIONS)].map((_, i) => <i key={i} className={i < left ? 'on' : ''} />)}
        </div>
      </div>

      <div className="interro-log" aria-live="polite">
        {!log.length && <p className="fine">Trois questions par main. Un menteur se trahit par ses réponses : sources vagues, chiffres trop ronds, esquives.</p>}
        <AnimatePresence initial={false}>
          {log.map((l, i) => (
            <motion.div key={i} className="exchange" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
              <p className="ex-q"><span className={`suit ${SUITS[l.card].red ? 'red' : ''}`}>{SUITS[l.card].s}</span>{l.q}</p>
              <p className="ex-a">« <Typewriter text={l.a} /> »</p>
            </motion.div>
          ))}
          {busy && <motion.p className="ex-a thinking" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>Le croupier réfléchit<span className="dots"><i>.</i><i>.</i><i>.</i></span></motion.p>}
        </AnimatePresence>
      </div>

      {left > 0 && !disabled && (
        <>
          <div className="interro-target" role="radiogroup" aria-label="Carte interrogée">
            <span className="fine">Sur la carte</span>
            {cards.map((_, i) => (
              <button key={i} role="radio" aria-checked={target === i} className={`suit-btn ${target === i ? 'on' : ''} ${SUITS[i].red ? 'red' : ''}`} onClick={() => setTarget(i)}>
                {SUITS[i].s} {i + 1}
              </button>
            ))}
          </div>
          <div className="presets">
            {PRESETS.map((p) => <button key={p} className="preset" disabled={busy} onClick={() => ask(p)}>{p}</button>)}
          </div>
          <form className="ask" onSubmit={(e) => { e.preventDefault(); ask(q) }}>
            <label className="visually-hidden" htmlFor="ask">Votre question</label>
            <input id="ask" value={q} maxLength={160} placeholder="Ou posez votre propre question…" onChange={(e) => setQ(e.target.value)} disabled={busy} />
            <button className="btn btn-ghost btn-sm" disabled={busy || !q.trim()}>Demander</button>
          </form>
        </>
      )}
      {err && <p className="error" role="alert">{err}</p>}
    </div>
  )
}

/** Jauge de nervosité affichée sous une carte : moyenne des esquives mesurées. */
export function Nervousness({ entries, revealed, isBluff }) {
  if (!entries.length) return null
  const h = entries.reduce((s, e) => s + e.hedge, 0) / entries.length
  const word = h > 0.6 ? 'très nerveux' : h > 0.4 ? 'hésitant' : 'serein'
  return (
    <div className="nerv" aria-label={`Croupier ${word} sur cette carte`}>
      <span className="fine">Croupier {word}</span>
      <div className="nerv-bar"><motion.div initial={{ width: 0 }} animate={{ width: `${h * 100}%` }} transition={{ type: 'spring', stiffness: 80 }} /></div>
      {revealed && entries.filter((e) => e.signal).map((e, i) => <span key={i} className="fine signal">{isBluff ? 'Indice laissé' : 'Réponse honnête'} : {e.signal}</span>)}
    </div>
  )
}
