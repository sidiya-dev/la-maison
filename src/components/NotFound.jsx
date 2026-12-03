import { useState } from 'react'
import { motion } from 'framer-motion'
import { sfx } from '../lib/sound.js'

const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] }

function Die({ v, roll, i }) {
  return (
    <motion.div className="die" key={roll} initial={{ rotate: -180 - i * 90, y: -60, opacity: 0 }}
      animate={{ rotate: (i ? 8 : -6), y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 180, damping: 12, delay: i * 0.08 }}>
      {[...Array(9)].map((_, k) => <i key={k} className={PIPS[v].includes(k) ? 'on' : ''} />)}
    </motion.div>
  )
}

export default function NotFound() {
  const [d, setD] = useState([4, 4])
  const [n, setN] = useState(0)
  const roll = () => { sfx.chip(); setD([1 + Math.floor(Math.random() * 6), 1 + Math.floor(Math.random() * 6)]); setN(n + 1) }
  const sum = d[0] + d[1]
  return (
    <main className="notfound">
      <div className="dice" aria-hidden="true"><Die v={d[0]} roll={n} i={0} /><Die v={d[1]} roll={n} i={1} /></div>
      <span className="eyebrow">Erreur 404</span>
      <h1>Rien ne va plus.</h1>
      <p className="lede">Cette page a été misée — et perdue. La maison la garde.</p>
      <div className="wheel-actions">
        <button className="btn btn-primary" onClick={roll}>Relancer les dés</button>
        <a className="btn btn-ghost" href="/">Retour à la table</a>
      </div>
      <p className="fine" aria-live="polite">
        {n === 0 ? 'Faites 4 pour amadouer le croupier.' : sum === 4 ? 'Quatre. Le croupier vous salue.' : `Total ${sum}. Probabilité de faire 4 : 3/36, soit 8,3 %.`}
      </p>
    </main>
  )
}
