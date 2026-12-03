import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import './styles.css'

console.log('%c🎰 La maison vous observe 👀', 'font-size:20px;color:gold;background:#0b3d2e;padding:6px 12px')
console.log('%cIndice : ↑ ↑ ↓ ↓ ← → ← → B A', 'color:#aaa')

createRoot(document.getElementById('root')).render(<App />)
