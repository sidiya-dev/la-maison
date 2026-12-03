import { useEffect } from 'react'
import { motion, useSpring, useTransform } from 'framer-motion'

// Compteur qui roule comme un afficheur de machine.
export default function Counter({ value }) {
  const s = useSpring(value, { stiffness: 90, damping: 18 })
  const txt = useTransform(s, (v) => Math.round(v).toLocaleString('fr-FR'))
  useEffect(() => s.set(value), [value])
  return <motion.span>{txt}</motion.span>
}
