import { useEffect, useState } from 'react'

export function usePersistent(key, initial) {
  const [v, setV] = useState(() => {
    try {
      const s = localStorage.getItem(key)
      return s ? JSON.parse(s) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => localStorage.setItem(key, JSON.stringify(v)), [key, v])
  return [v, setV]
}

// Critère de Kelly pour un pari payé 2:1 (3 cartes) : f* = (3p - 1) / 2
export const kellyFraction = (p, payout = 2) => Math.max(0, (p * (payout + 1) - 1) / payout)
