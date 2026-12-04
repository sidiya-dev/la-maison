import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import confetti from 'canvas-confetti'
import { THEME } from '../shared/content.js'
import { usePersistent } from './lib/store.js'
import { sfx, isMuted, setMuted } from './lib/sound.js'
import { chipAvatar } from './lib/avatar.js'
import Dealer from './components/Dealer.jsx'
import Roulette from './components/Roulette.jsx'
import Profile from './components/Profile.jsx'
import Duel from './components/Duel.jsx'
import Depart from './components/Depart.jsx'
import NotFound from './components/NotFound.jsx'
import Counter from './components/Counter.jsx'
import { ChipStack } from './components/Chip.jsx'

const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a']
const TABS = [
  { id: 'table', label: 'Le Croupier' },
  { id: 'roulette', label: 'La Roulette' },
  { id: 'duel', label: 'Le Duel' },
  { id: 'profil', label: 'Le Miroir' },
  { id: 'depart', label: 'Le Départ' },
]

export default function App() {
  const [chips, setChips] = usePersistent('chips', 100)
  const [stats, setStats] = usePersistent('stats', {})
  const [history, setHistory] = usePersistent('history', [])
  const [name, setName] = usePersistent('name', '')
  const [contrast, setContrast] = usePersistent('contrast', false)
  const [tab, setTab] = useState(() => (TABS.some((t) => '#' + t.id === window.location.hash) ? window.location.hash.slice(1) : 'table'))
  const [topic, setTopic] = useState(null)
  const [muted, setM] = useState(isMuted())
  const [toast, setToast] = useState('')

  const known = ['/', '/index.html']
  const is404 = !known.includes(window.location.pathname)

  useEffect(() => {
    document.documentElement.dataset.contrast = contrast
  }, [contrast])

  // Easter egg : code Konami → jackpot
  useEffect(() => {
    let i = 0
    const onKey = (e) => {
      i = e.key === KONAMI[i] ? i + 1 : e.key === KONAMI[0] ? 1 : 0
      if (i === KONAMI.length) {
        i = 0
        const today = new Date().toDateString()
        if (localStorage.getItem('konami') === today) return flash('La maison vous a reconnu. Un seul jackpot secret par jour.')
        localStorage.setItem('konami', today)
        jackpot('Jackpot secret — +777 jetons')
        setChips((c) => c + 777)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  function jackpot(msg) {
    sfx.jackpot()
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      confetti({ particleCount: 180, spread: 100, colors: ['#c9a96e', '#7a1f1f', '#e9dcc0', '#21493c'], shapes: ['circle', 'square'], scalar: 0.9 })
    }
    flash(msg)
  }
  function flash(msg) {
    setToast(msg)
    setTimeout(() => setToast(''), 3500)
  }

  function recordBet({ delta, ...bet }) {
    const { topicId, correct } = bet
    setChips((c) => Math.max(0, c + delta))
    setStats((s) => {
      const t = s[topicId] || { seen: 0, wrong: 0 }
      return { ...s, [topicId]: { seen: t.seen + 1, wrong: t.wrong + (correct ? 0 : 1) } }
    })
    setHistory((h) => [...h.slice(-199), { ...bet, at: Date.now() }])
  }

  function broke() {
    setChips(50)
    flash('La banque vous fait crédit : +50 jetons, sans intérêts.')
  }

  const avatar = chipAvatar(name || 'joueur')

  if (is404) return <NotFound />

  return (
    <div className="app">
      <header className="top">
        <a className="wordmark" href="/" aria-label="La Maison, accueil">
          <span className="wm-main">La Maison</span>
          <span className="wm-sub">gagne toujours <em>— sauf contre toi</em></span>
        </a>
        <div className="player">
          <span className="avatar" style={{ '--c': avatar.color }} aria-hidden="true">{avatar.suit}</span>
          <label className="visually-hidden" htmlFor="pseudo">Pseudo</label>
          <input id="pseudo" placeholder="Votre nom" value={name} onChange={(e) => setName(e.target.value)} />
          <span className="bankroll" aria-live="polite" aria-label={`${chips} jetons`}>
            <ChipStack amount={Math.min(chips, 160)} max={4} size={26} />
            <span className="bankroll-num"><Counter value={chips} /></span>
          </span>
          <button className="icon-btn" onClick={() => { setMuted(!muted); setM(!muted) }} aria-pressed={!muted} aria-label={muted ? 'Activer le son' : 'Couper le son'}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M4 9v6h4l5 4V5L8 9z" />
              {muted ? <path d="M17 9l5 6M22 9l-5 6" /> : <><path d="M16.5 8.5a5 5 0 0 1 0 7" /><path d="M19 6a8.5 8.5 0 0 1 0 12" /></>}
            </svg>
          </button>
          <button className="icon-btn" onClick={() => setContrast(!contrast)} aria-pressed={contrast} aria-label="Contraste élevé">
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="12" cy="12" r="8" /><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor" /></svg>
          </button>
        </div>
      </header>

      <nav className="tabs" role="tablist" aria-label="Jeux">
        {TABS.map((t, i) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => { sfx.chip(); setTab(t.id) }}>
            <span className="tab-num">{['I', 'II', 'III', 'IV', 'V'][i]}</span>{t.label}
            {tab === t.id && <motion.span className="tab-line" layoutId="tab-line" transition={{ type: 'spring', stiffness: 400, damping: 34 }} />}
          </button>
        ))}
      </nav>

      <main>
        <AnimatePresence mode="wait">
          <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25 }}>
            {tab === 'table' && (
              <Dealer chips={chips} stats={stats} history={history} topic={topic} name={name}
                onBet={recordBet} onJackpot={jackpot} onBroke={broke} onClearTopic={() => setTopic(null)} />
            )}
            {tab === 'roulette' && (
              <Roulette stats={stats} onLand={(id) => { setTopic(id); setTab('table') }} />
            )}
            {tab === 'duel' && (
              <Duel chips={chips} topic={topic} onResult={(delta, msg) => { setChips((c) => Math.max(0, c + delta)); if (msg) jackpot(msg) }} />
            )}
            {tab === 'depart' && (
              <Depart chips={chips} onBet={recordBet} onJackpot={jackpot} onBroke={broke} />
            )}
            {tab === 'profil' && <Profile history={history} stats={stats} chips={chips} name={name}
              onReset={() => { setChips(100); setStats({}); setHistory([]) }} />}
          </motion.div>
        </AnimatePresence>
      </main>

      <AnimatePresence>
        {toast && (
          <motion.div className="toast" role="status" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
      <footer>
        <span>{THEME.title}</span>
        <span>Aucun argent réel — seulement du savoir.</span>
        <span className="mono">Rien ne va plus.</span>
      </footer>
    </div>
  )
}
