import { useEffect, useState } from 'react'

export default function Typewriter({ text, speed = 18 }) {
  const [n, setN] = useState(0)
  useEffect(() => {
    setN(0)
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return setN(text.length)
    const id = setInterval(() => setN((x) => (x >= text.length ? (clearInterval(id), x) : x + 1)), speed)
    return () => clearInterval(id)
  }, [text])
  return (
    <>
      <span aria-hidden="true">{text.slice(0, n)}</span>
      <span className="visually-hidden">{text}</span>
    </>
  )
}
