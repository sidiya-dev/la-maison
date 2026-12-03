// Jeton de casino en SVG : bords striés, anneau intérieur, valeur gravée.
const TONES = {
  red: ['#7a1f1f', '#e9dcc0'],
  ink: ['#1c2321', '#c9a96e'],
  ivory: ['#e9dcc0', '#7a1f1f'],
  green: ['#21493c', '#e9dcc0'],
}
export function toneFor(v) {
  return v >= 100 ? 'ink' : v >= 25 ? 'green' : v >= 5 ? 'red' : 'ivory'
}
export default function Chip({ value, tone, size = 44, label = true }) {
  const [base, edge] = TONES[tone || toneFor(value)]
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" className="chip-svg">
      <circle cx="24" cy="24" r="23" fill={base} />
      {[...Array(8)].map((_, i) => (
        <rect key={i} x="21" y="1" width="6" height="8" rx="1" fill={edge} transform={`rotate(${i * 45} 24 24)`} />
      ))}
      <circle cx="24" cy="24" r="15.5" fill="none" stroke={edge} strokeWidth="1" strokeDasharray="2 2.2" opacity=".8" />
      <circle cx="24" cy="24" r="13" fill={base} />
      {label && (
        <text x="24" y="28.2" textAnchor="middle" fontFamily="Fraunces, serif" fontWeight="700" fontSize={String(value).length > 2 ? 10 : 12.5} fill={edge}>
          {value}
        </text>
      )}
      <circle cx="24" cy="24" r="23" fill="url(#chipShine)" />
      <defs>
        <radialGradient id="chipShine" cx=".35" cy=".3" r=".8">
          <stop offset="0" stopColor="#fff" stopOpacity=".18" />
          <stop offset=".6" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".25" />
        </radialGradient>
      </defs>
    </svg>
  )
}

// Pile de jetons : décompose une somme en jetons empilés.
export function ChipStack({ amount, max = 8, size = 40 }) {
  const chips = []
  let rest = amount
  for (const v of [100, 25, 5, 1]) {
    while (rest >= v && chips.length < max) { chips.push(v); rest -= v }
  }
  return (
    <span className="chip-stack" style={{ height: size + (chips.length - 1) * 5, width: size }}>
      {chips.map((v, i) => (
        <span key={i} style={{ bottom: i * 5 }}><Chip value={v} size={size} label={i === chips.length - 1} /></span>
      ))}
    </span>
  )
}
