import { motion } from 'framer-motion'
import { TOPICS } from '../../shared/content.js'
import Mirror from './Mirror.jsx'

const BUCKETS = [[34, 50], [51, 65], [66, 80], [81, 95], [96, 100]]
const S = 260, P = 34

export default function Profile({ history, stats, chips, name, onReset }) {
  const rows = BUCKETS.map(([lo, hi]) => {
    const h = history.filter((x) => x.confidence >= lo && x.confidence <= hi)
    return { lo, hi, n: h.length, acc: h.length ? h.filter((x) => x.correct).length / h.length : null, mid: (lo + hi) / 200 }
  })
  const scored = rows.filter((r) => r.n)
  // Même mesure que le Miroir : confiance moyenne déclarée − réussite réelle.
  const gap = history.length
    ? history.reduce((s, h) => s + h.confidence / 100, 0) / history.length - history.filter((h) => h.correct).length / history.length
    : 0
  const [title, body] = !history.length
    ? ['Profil inconnu', 'Jouez quelques mains : la maison apprend à vous lire.']
    : gap > 0.1 ? ['Le Flambeur', 'Vous êtes plus sûr de vous que vos résultats ne le justifient. C’est le joueur préféré des casinos.']
    : gap < -0.1 ? ['Le Prudent', 'Vous en savez plus que vous ne le croyez. Osez miser davantage.']
    : ['Le Joueur calibré', 'Votre confiance reflète votre savoir. La maison vous craint.']

  const x = (v) => P + v * (S - 2 * P)
  const y = (v) => S - P - v * (S - 2 * P)
  const pts = scored.map((r) => [x(r.mid), y(r.acc), r])

  return (
    <>
    <section className="felt table mirror-wrap" aria-label="Le Miroir de la Maison">
      <div className="mirror-intro">
        <span className="eyebrow">Le Miroir de la Maison</span>
        <h2>Le casino vous étudie. <em>Lisez son dossier.</em></h2>
        <p className="lede">Les casinos analysent chaque joueur pour exploiter ses biais. Ici, l’IA retourne l’analyse vers vous : position de carte fétiche, poursuite des pertes, excès de confiance, précipitation.</p>
      </div>
      <Mirror history={history} name={name} />
    </section>
    <section className="felt table profile" aria-labelledby="prof-title">
      <div>
        <span className="eyebrow">{history.length} mains jouées · {chips} jetons</span>
        <h2 id="prof-title">{title}</h2>
        <p className="lede">{body}</p>

        <ul className="topic-list">
          {TOPICS.map((t) => {
            const s = stats[t.id] || { seen: 0, wrong: 0 }
            return (
              <li key={t.id}>
                <span><i className="swatch" style={{ background: t.color }} />{t.label}</span>
                <span className="mono">{s.seen - s.wrong}<span className="muted">/{s.seen}</span></span>
              </li>
            )
          })}
        </ul>
        <button className="btn btn-ghost btn-sm" onClick={() => confirm('Remettre vos jetons et statistiques à zéro ?') && onReset()}>Nouvelle partie</button>
      </div>

      <figure className="calib">
        <svg viewBox={`0 0 ${S} ${S}`} role="img" aria-label={`Calibrage : ${scored.map((r) => `confiance ${r.lo}–${r.hi} %, réussite ${Math.round(r.acc * 100)} %`).join(' ; ') || 'pas encore de données'}`}>
          {[0, 0.25, 0.5, 0.75, 1].map((v) => (
            <g key={v} className="grid">
              <line x1={x(0)} x2={x(1)} y1={y(v)} y2={y(v)} />
              <text x={P - 8} y={y(v) + 3} textAnchor="end">{v * 100}</text>
              <text x={x(v)} y={S - P + 16} textAnchor="middle">{v * 100}</text>
            </g>
          ))}
          <line className="ideal" x1={x(0)} y1={y(0)} x2={x(1)} y2={y(1)} />
          {pts.length > 1 && (
            <motion.polyline className="curve" points={pts.map((p) => p.slice(0, 2).join(',')).join(' ')}
              initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1 }} />
          )}
          {pts.map(([px, py, r], i) => (
            <motion.circle key={r.lo} cx={px} cy={py} r={4 + Math.min(6, r.n)} className="pt"
              initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.3 + i * 0.1, type: 'spring' }} />
          ))}
        </svg>
        <figcaption>
          <span>Certitude annoncée →</span>
          <span>Pointillé&nbsp;: un joueur parfaitement calibré. Au-dessous&nbsp;: excès de confiance.</span>
        </figcaption>
      </figure>
    </section>
    </>
  )
}
