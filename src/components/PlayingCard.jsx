import { motion } from 'framer-motion'
import { useRef } from 'react'

export const SUITS = [
  { s: '♠', red: false, name: 'pique' },
  { s: '♥', red: true, name: 'cœur' },
  { s: '♦', red: true, name: 'carreau' },
]

function Back() {
  return (
    <div className="pc-face pc-back" aria-hidden="true">
      <svg viewBox="0 0 100 140" preserveAspectRatio="none">
        <defs>
          <pattern id="lattice" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
            <path d="M0 4h8M4 0v8" stroke="#e9dcc0" strokeWidth=".6" opacity=".55" />
          </pattern>
        </defs>
        <rect x="6" y="6" width="88" height="128" rx="4" fill="#7a1f1f" />
        <rect x="6" y="6" width="88" height="128" rx="4" fill="url(#lattice)" />
        <rect x="9.5" y="9.5" width="81" height="121" rx="3" fill="none" stroke="#e9dcc0" strokeWidth=".8" />
        <circle cx="50" cy="70" r="15" fill="#7a1f1f" stroke="#e9dcc0" strokeWidth=".8" />
        <text x="50" y="76" textAnchor="middle" fontFamily="Fraunces, serif" fontStyle="italic" fontSize="17" fill="#e9dcc0">M</text>
      </svg>
    </div>
  )
}

/**
 * Carte à jouer 3D : distribuée depuis le sabot, retournée, inclinable au survol.
 * state : 'dealt' | 'open' | 'revealed'
 */
export default function PlayingCard({ index, suit, text, faceUp, picked, verdict, onPick, disabled, children, note }) {
  const ref = useRef(null)
  const tilt = (e) => {
    const el = ref.current
    if (!el || disabled) return
    const r = el.getBoundingClientRect()
    el.style.setProperty('--rx', `${((e.clientY - r.top) / r.height - 0.5) * -10}deg`)
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 12}deg`)
  }
  const reset = () => {
    ref.current?.style.setProperty('--rx', '0deg')
    ref.current?.style.setProperty('--ry', '0deg')
  }

  return (
    <motion.div
      className="pc-slot"
      initial={{ x: 420, y: -260, rotate: -28, opacity: 0 }}
      animate={{ x: 0, y: picked ? -14 : 0, rotate: (index - 1) * 2.5, opacity: verdict === 'dim' ? 0.55 : 1 }}
      transition={{ type: 'spring', stiffness: 120, damping: 17, delay: index * 0.16 }}
    >
      <button
        ref={ref}
        type="button"
        role="radio"
        aria-checked={picked}
        aria-label={faceUp ? `Carte ${index + 1} : ${text}` : `Carte ${index + 1}, face cachée`}
        className={`pc ${picked ? 'is-picked' : ''} ${verdict ? `is-${verdict}` : ''}`}
        disabled={disabled}
        onClick={onPick}
        onMouseMove={tilt}
        onMouseLeave={reset}
      >
        <motion.div
          className="pc-inner"
          initial={{ rotateY: 180 }}
          animate={{ rotateY: faceUp ? 0 : 180 }}
          transition={{ duration: 0.7, ease: [0.3, 0.9, 0.3, 1], delay: 0.55 + index * 0.18 }}
        >
          <div className={`pc-face pc-front ${suit.red ? 'red' : ''}`}>
            <span className="pc-index tl"><b>{index + 1}</b>{suit.s}</span>
            <span className="pc-index br"><b>{index + 1}</b>{suit.s}</span>
            <span className="pc-pip" aria-hidden="true">{suit.s}</span>
            <p className="pc-text">{text}</p>
          </div>
          <Back />
        </motion.div>
        {children}
      </button>
      {note}
    </motion.div>
  )
}
