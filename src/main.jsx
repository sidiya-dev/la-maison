import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

console.log('%c🎰 La maison vous observe 👀', 'font-size:20px;color:gold;background:#0b3d2e;padding:6px 12px')
console.log('%cIndice : ↑ ↑ ↓ ↓ ← → ← → B A', 'color:#aaa')

// Si un composant plante, on affiche un message au lieu d'une page blanche.
class Safety extends React.Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(e) { console.error(e) }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <main className="notfound">
        <span className="eyebrow">Incident à la table</span>
        <h1>La maison a renversé ses jetons.</h1>
        <p className="lede">Une erreur inattendue s’est produite. Vos jetons sont conservés.</p>
        <div className="wheel-actions">
          <button className="btn btn-primary" onClick={() => location.reload()}>Recharger</button>
          <button className="btn btn-ghost" onClick={() => { localStorage.clear(); location.reload() }}>Repartir de zéro</button>
        </div>
      </main>
    )
  }
}

createRoot(document.getElementById('root')).render(<Safety><App /></Safety>)
