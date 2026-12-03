// Appel unique au serveur du casino. Toute erreur devient un message lisible pour le joueur.
export async function casino(action, params = {}) {
  let r
  try {
    r = await fetch('/api/casino', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action, ...params }),
      signal: AbortSignal.timeout(45_000),
    })
  } catch (e) {
    throw new Error(e.name === 'TimeoutError' ? 'Le croupier met trop de temps à répondre. Réessayez.' : 'Connexion perdue avec la maison. Vérifiez votre réseau.')
  }
  let j = null
  try { j = await r.json() } catch { /* réponse non JSON (proxy, panne) */ }
  if (!r.ok || !j) throw new Error(j?.error || 'La maison a eu un souci. Réessayez dans un instant.')
  return j
}
