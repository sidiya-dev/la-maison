export async function casino(action, params = {}) {
  const r = await fetch('/api/casino', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ action, ...params }),
  })
  const j = await r.json()
  if (!r.ok) throw new Error(j.error || 'La maison a eu un souci.')
  return j
}
