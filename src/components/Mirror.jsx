import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { casino } from '../lib/api.js'
import { sfx } from '../lib/sound.js'

const MIN_HANDS = 5

/** Le Miroir de la Maison : l'IA lit vos statistiques et nomme vos biais. */
export default function Mirror({ history, name }) {
  const [report, setReport] = useState(null)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const missing = MIN_HANDS - history.length

  async function open() {
    setBusy(true)
    setErr('')
    sfx.flip()
    try {
      const [r] = await Promise.all([casino('mirror', { history, name }), new Promise((ok) => setTimeout(ok, 1200))])
      setReport(r)
      sfx.chip()
    } catch (e) {
      setErr(e.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mirror">
      <AnimatePresence mode="wait">
        {!report ? (
          <motion.div key="sealed" className="dossier sealed" exit={{ rotateX: -80, opacity: 0, transition: { duration: 0.45 } }}>
            <span className="eyebrow">Dossier confidentiel</span>
            <p className="dossier-name">{name || 'Joueur anonyme'}</p>
            <div className={`seal ${busy ? 'breaking' : ''}`} aria-hidden="true">M</div>
            <p className="fine">
              {missing > 0
                ? `La maison vous observe. Encore ${missing} main${missing > 1 ? 's' : ''} avant qu’elle ne puisse vous lire.`
                : 'Chaque mise, chaque hésitation, chaque carte choisie a été notée.'}
            </p>
            <button className="btn btn-primary" disabled={missing > 0 || busy} onClick={open}>
              {busy ? 'Ouverture du dossier…' : 'Briser le sceau'}
            </button>
            {err && <p className="error" role="alert">{err}</p>}
          </motion.div>
        ) : (
          <motion.article key="open" className="dossier" initial={{ rotateX: 70, opacity: 0 }} animate={{ rotateX: 0, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 90, damping: 16 }} aria-labelledby="dossier-title">
            <div className="dossier-top">
              <span className="eyebrow">Dossier n° {String(history.length).padStart(4, '0')} · {report.source === 'ai' ? 'rédigé par la maison' : 'calcul local'}</span>
              <span className="classified">Confidentiel</span>
            </div>
            <h3 id="dossier-title">« {report.title} »</h3>
            <p className="dossier-sum">{report.summary}</p>
            <ol className="biases">
              {report.patterns.map((p, i) => (
                <motion.li key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.25 }}>
                  <span className="bias-num">{String(i + 1).padStart(2, '0')}</span>
                  <div>
                    <p className="bias-label">{p.label}</p>
                    <p className="bias-stat">{p.stat}</p>
                    <p className="bias-tip">→ {p.tip}</p>
                  </div>
                </motion.li>
              ))}
            </ol>
            <div className="dossier-foot">
              <span className="fine">Les casinos connaissent ces biais. Maintenant, vous aussi.</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setReport(null)}>Refermer</button>
            </div>
          </motion.article>
        )}
      </AnimatePresence>
    </div>
  )
}
