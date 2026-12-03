// Avatar jeton de poker unique, généré depuis le pseudo.
export function chipAvatar(name = 'joueur') {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0
  const hue = h % 360
  const suits = ['♠', '♥', '♦', '♣']
  return { color: `hsl(${hue} 65% 42%)`, edge: `hsl(${(hue + 180) % 360} 70% 85%)`, suit: suits[h % 4] }
}
