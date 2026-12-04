// Le cerveau de la maison : le Croupier IA et la Roulette Transparente.
// IA : Google Gemini (offre gratuite d'AI Studio).
// Sans GEMINI_API_KEY, tout fonctionne en mode hors-ligne (contenu de shared/content.js).
import { THEME, TOPICS, ORBIT_URL } from '../shared/content.js'

// Liste de modèles essayés dans l'ordre : si l'un est saturé (503), limité (429) ou retiré (404), on passe au suivant.
const MODELS = () =>
  (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite,gemini-flash-lite-latest,gemini-3.5-flash,gemini-flash-latest')
    .split(',').map((m) => m.trim()).filter(Boolean)

async function callGemini(model, key, system, user, maxTokens, fast = true) {
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`
  const r = await fetch(url, {
    method: 'POST',
    headers: { 'x-goog-api-key': key, 'content-type': 'application/json' },
    signal: AbortSignal.timeout(20_000),
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: 'user', parts: [{ text: user }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.9,
        // Marge large : certains modèles Gemini comptent leur réflexion dans ce budget.
        maxOutputTokens: Math.max(2048, maxTokens * 3),
        // Réflexion minimale : ~1 s au lieu de ~6 s par réponse.
        ...(fast ? { thinkingConfig: { thinkingLevel: 'minimal' } } : {}),
      },
    }),
  })
  // Certains modèles refusent ce réglage : on réessaie sans.
  if (r.status === 400 && fast) return callGemini(model, key, system, user, maxTokens, false)
  if (!r.ok) {
    const err = new Error(`Gemini ${model} ${r.status}: ${(await r.text()).slice(0, 200)}`)
    err.status = r.status
    throw err
  }
  const j = await r.json()
  const text = (j.candidates?.[0]?.content?.parts || []).map((p) => p.text || '').join('')
  return JSON.parse(text.slice(text.indexOf('{'), text.lastIndexOf('}') + 1))
}

async function askAI(system, user, maxTokens = 1200) {
  const key = process.env.GEMINI_API_KEY
  if (!key) return null
  let last
  for (const model of MODELS()) {
    try {
      return await callGemini(model, key, system, user, maxTokens)
    } catch (e) {
      last = e
      // Erreur de requête (400, 401, 403) : inutile d'essayer un autre modèle.
      if (e.status && ![404, 429, 500, 503].includes(e.status)) break
    }
  }
  throw last
}

const shuffle = (a) => {
  const b = [...a]
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[b[i], b[j]] = [b[j], b[i]]
  }
  return b
}
const pick = (a) => a[Math.floor(Math.random() * a.length)]

const TELLS = [
  'Le croupier ajuste sa cravate en posant une carte…',
  'Un léger sourire. Trop léger ?',
  'Il tapote deux fois la table. Habitude… ou signal ?',
  'Il évite votre regard un quart de seconde.',
  'Voix parfaitement calme. Trop calme.',
]

// ---------- Le Croupier : 3 cartes, 1 bluff ----------
async function deal({ topicId, level = 1, profile = '' }) {
  const topic = TOPICS.find((t) => t.id === topicId) || pick(TOPICS)
  const lvl = Math.max(1, Math.min(5, Number(level) || 1))

  const ai = await askAI(
    `Tu es "Le Croupier", un croupier de casino élégant et malicieux dans une application sur le thème « ${THEME.title} ».
Tu joues au jeu du bluff : tu poses 3 cartes face cachée contenant chacune une affirmation courte (max 30 mots) sur le sujet donné.
Exactement 2 sont VRAIES et vérifiables, 1 est un BLUFF : fausse mais plausible.
Difficulté ${lvl}/5 : à 1 le bluff est assez grossier, à 5 il ne diffère du vrai que par un détail subtil (chiffre, date, cause).
Pour chaque carte, donne une explication pédagogique (max 40 mots) qui apprend quelque chose au joueur.
Donne aussi un "tell" : une phrase de mise en scène du croupier (sa posture, son ton), en français, max 20 mots.
Réponds UNIQUEMENT en JSON : {"cards":[{"text":"","isBluff":false,"explanation":""}],"tell":"","dealerLine":""}
"dealerLine" est une réplique du croupier pour lancer la manche (max 20 mots, style casino).`,
    `Sujet : ${topic.label}. Contexte : ${topic.context}
Profil du joueur : ${profile || 'nouveau joueur'}`
  ).catch((e) => {
    console.error(e)
    return null
  })

  const cards = (ai?.cards || []).map((c) => ({
    text: String(c.text || c.statement || c.affirmation || '').trim(),
    isBluff: c.isBluff === true || c.isBluff === 'true',
    explanation: String(c.explanation || c.explication || c.reason || '').trim(),
  }))
  if (cards.length === 3 && cards.filter((c) => c.isBluff).length === 1 && cards.every((c) => c.text && c.explanation)) {
    return {
      topic: topic.id, source: 'ai', level: lvl, cards: shuffle(cards),
      tell: String(ai.tell || pick(TELLS)), dealerLine: String(ai.dealerLine || 'Faites vos jeux… une de ces cartes ment.'),
    }
  }

  // Mode hors-ligne
  const truths = shuffle(topic.facts).slice(0, 2).map((f) => ({ ...f, isBluff: false }))
  const bluff = { ...pick(topic.bluffs), isBluff: true }
  return {
    topic: topic.id,
    source: 'offline',
    level: lvl,
    cards: shuffle([...truths, bluff]),
    tell: pick(TELLS),
    dealerLine: 'Faites vos jeux… une de ces cartes ment.',
  }
}

// ---------- La Roulette Transparente : des cases à la taille de vos besoins ----------
function localWeights(stats) {
  return TOPICS.map((t) => {
    const s = stats[t.id] || { seen: 0, wrong: 0 }
    let w = 1
    const why = []
    if (s.seen === 0) { w += 1.5; why.push('jamais exploré : la maison vous pousse à découvrir') }
    if (s.wrong > 0) { w += s.wrong * 2; why.push(`${s.wrong} bluff(s) non détecté(s) ici`) }
    const acc = s.seen ? (s.seen - s.wrong) / s.seen : 0
    if (s.seen >= 3 && acc > 0.8) { w *= 0.5; why.push('vous maîtrisez : case réduite') }
    return { id: t.id, weight: w, reason: why.join(' · ') || 'poids de base' }
  })
}

async function roulette({ stats = {} }) {
  const base = localWeights(stats)
  const ai = await askAI(
    `Tu es l'IA de recommandation d'une application sur « ${THEME.title} », déguisée en roulette de casino honnête.
Tu reçois les sujets et les statistiques du joueur. Attribue à chaque sujet un poids (0.5 à 6) pour l'aider à progresser,
et une raison courte (max 18 mots), en français, à la 2e personne, transparente sur ton raisonnement.
Réponds UNIQUEMENT en JSON : {"slices":[{"id":"","weight":1,"reason":""}]}`,
    JSON.stringify(TOPICS.map((t) => ({ id: t.id, label: t.label, stats: stats[t.id] || { seen: 0, wrong: 0 } }))),
    600
  ).catch(() => null)

  const slices = TOPICS.map((t) => {
    const a = ai?.slices?.find((s) => s.id === t.id)
    const b = base.find((s) => s.id === t.id)
    const w = Number(a?.weight)
    return a && Number.isFinite(w) && w > 0 ? { id: t.id, weight: Math.min(w, 10), reason: String(a.reason || b.reason) } : b
  })
  const total = slices.reduce((s, x) => s + x.weight, 0)
  return { source: ai ? 'ai' : 'offline', slices: slices.map((s) => ({ ...s, p: s.weight / total })) }
}

// ---------- 1. L'interrogatoire du croupier ----------
const EVASIVE = [
  'Voyons… disons que c’est ce qu’on raconte dans le milieu.',
  'Je ne me souviens plus exactement de la source. Mais faites-moi confiance.',
  'Pourquoi cette question ? Vous doutez de moi ?',
  'C’est un chiffre… arrondi. Généreusement.',
]
const STRAIGHT = [
  'Vérifiable par n’importe qui. Je n’ai rien à cacher sur celle-là.',
  'C’est documenté, monsieur, madame. Cherchez, vous verrez.',
  'Celle-ci ? Je la signerais de mon nom.',
  'Une source officielle, je peux vous la citer.',
]

async function interrogate({ card, question, transcript = [] }) {
  const ai = await askAI(
    `Tu es "Le Croupier", personnage d'un jeu de bluff éducatif sur « ${THEME.title} ».
Le joueur t'interroge sur une carte. Tu sais si elle est VRAIE ou si c'est TON BLUFF.
- Carte vraie : réponds franchement, avec une précision vérifiable (source, ordre de grandeur, mécanisme).
- Carte bluff : défends-la avec aplomb, mais laisse fuiter un indice subtil et réaliste de mensonge :
  source vague, chiffre trop rond, généralisation absolue, changement de sujet, excès d'assurance.
  Ne dis JAMAIS que c'est un bluff.
Reste en personnage : élégant, malicieux, phrases courtes, vouvoiement. Max 45 mots.
Évalue aussi honnêtement ta propre réponse : "hedge" de 0 (réponse précise, vérifiable) à 1 (évasive, invérifiable).
Indique le signal concret que tu as laissé dans "signal" (max 10 mots), il sera montré au joueur APRÈS la révélation.
Réponds UNIQUEMENT en JSON : {"answer":"","hedge":0.0,"signal":""}`,
    `Carte : « ${card.text} » — statut secret : ${card.isBluff ? 'BLUFF' : 'VRAIE'}
Questions précédentes : ${transcript.map((t) => `Q: ${t.q} / R: ${t.a}`).join(' | ') || 'aucune'}
Question du joueur : ${question}`,
    400
  ).catch(() => null)
  if (ai?.answer) return { ...ai, hedge: Math.max(0, Math.min(1, Number(ai.hedge) || 0)), source: 'ai' }
  const noise = Math.random() * 0.25
  return card.isBluff
    ? { answer: pick(EVASIVE), hedge: 0.55 + noise, signal: 'Source vague, ton défensif', source: 'offline' }
    : { answer: pick(STRAIGHT), hedge: 0.1 + noise, signal: 'Réponse précise et vérifiable', source: 'offline' }
}

// ---------- 2. Le Miroir de la Maison ----------
function biasStats(history) {
  const n = history.length
  const pos = [0, 0, 0]
  history.forEach((h) => h.position != null && pos[h.position]++)
  const maxPos = pos.indexOf(Math.max(...pos))
  const acc = history.filter((h) => h.correct).length / n
  const conf = history.reduce((s, h) => s + h.confidence, 0) / n / 100
  // Poursuite des pertes : mise relative après une perte vs après un gain
  const after = { loss: [], win: [] }
  history.forEach((h, i) => {
    if (i === 0 || h.stakeRatio == null) return
    after[history[i - 1].correct ? 'win' : 'loss'].push(h.stakeRatio)
  })
  const avg = (a) => (a.length ? a.reduce((s, x) => s + x, 0) / a.length : null)
  const fast = history.filter((h) => h.decisionMs && h.decisionMs < 6000)
  const slow = history.filter((h) => h.decisionMs && h.decisionMs >= 6000)
  const rate = (a) => (a.length ? a.filter((h) => h.correct).length / a.length : null)
  const questioned = history.filter((h) => h.questions > 0)
  const byTopic = {}
  history.forEach((h) => {
    byTopic[h.topicId] ||= { n: 0, ok: 0 }
    byTopic[h.topicId].n++
    byTopic[h.topicId].ok += h.correct ? 1 : 0
  })
  return {
    hands: n,
    accuracy: acc,
    meanConfidence: conf,
    positionCounts: pos,
    favouritePosition: maxPos + 1,
    favouriteShare: pos[maxPos] / Math.max(1, pos[0] + pos[1] + pos[2]), // only hands with three cards (not Le Départ)
    stakeAfterLoss: avg(after.loss),
    stakeAfterWin: avg(after.win),
    fastAccuracy: rate(fast), fastCount: fast.length,
    slowAccuracy: rate(slow), slowCount: slow.length,
    questionedAccuracy: rate(questioned), questionedCount: questioned.length,
    silentAccuracy: rate(history.filter((h) => !h.questions)),
    byTopic: Object.fromEntries(Object.entries(byTopic).map(([k, v]) => [TOPICS.find((t) => t.id === k)?.label || (k === 'depart' ? 'Le Départ' : k), `${v.ok}/${v.n}`])),
    ...departStats(history),
  }
}

// Le Départ : laisse-t-il partir trop facilement, et quelle vérification oublie-t-il le plus ?
const CHECK_FR = { safety: 'l’incident ouvert', body: 'la vigilance', weather: 'la météo', daylight: 'l’heure', calendar: 'les jours de mission', pack: 'le sac', batteries: 'les batteries', stock: 'les réserves', rover: 'la batterie de QrX16' }
function departStats(history) {
  const d = history.filter((h) => h.game === 'depart')
  if (!d.length) return { departHands: 0 }
  const notGo = d.filter((h) => h.truth !== 'GO')
  const saidGo = notGo.filter((h) => h.said === 'GO').length
  const tooStrict = d.filter((h) => h.truth === 'GO' && h.said !== 'GO').length
  const miss = {}
  d.filter((h) => !h.correct).forEach((h) => (h.missed || []).forEach((k) => { miss[k] = (miss[k] || 0) + 1 }))
  const top = Object.entries(miss).sort((a, b) => b[1] - a[1])[0]
  return {
    departHands: d.length, departAccuracy: d.filter((h) => h.correct).length / d.length,
    departRecklessShare: notGo.length ? saidGo / notGo.length : null, departTooStrict: tooStrict,
    departForgotten: top ? CHECK_FR[top[0]] || top[0] : null, departForgottenCount: top ? top[1] : 0,
  }
}

const pct = (x) => `${Math.round(x * 100)} %`
function offlineMirror(st) {
  const p = []
  if (st.meanConfidence - st.accuracy > 0.1)
    p.push({ label: 'Excès de confiance', stat: `Confiance moyenne ${pct(st.meanConfidence)}, réussite ${pct(st.accuracy)}`, tip: 'Baissez votre certitude annoncée : la mise de Kelly suivra.' })
  else if (st.accuracy - st.meanConfidence > 0.1)
    p.push({ label: 'Modestie coûteuse', stat: `Réussite ${pct(st.accuracy)} pour une confiance de ${pct(st.meanConfidence)}`, tip: 'Vous sous-misez : faites davantage confiance à votre jugement.' })
  if (st.favouriteShare > 0.45)
    p.push({ label: `Carte fétiche : n°${st.favouritePosition}`, stat: `Choisie dans ${pct(st.favouriteShare)} des mains (hasard : 33 %)`, tip: 'Le bluff est placé au hasard : une préférence de position est un biais pur.' })
  if (st.stakeAfterLoss != null && st.stakeAfterWin != null && st.stakeAfterLoss > st.stakeAfterWin * 1.25)
    p.push({ label: 'Poursuite des pertes', stat: `Mise moyenne ${pct(st.stakeAfterLoss)} du capital après une perte, ${pct(st.stakeAfterWin)} après un gain`, tip: 'Après une perte, la main suivante n’est pas « due ». Gardez la même mise.' })
  if (st.fastAccuracy != null && st.slowAccuracy != null && st.fastCount > 1 && st.slowCount > 1)
    p.push(st.fastAccuracy < st.slowAccuracy
      ? { label: 'Précipitation', stat: `${pct(st.fastAccuracy)} de réussite en moins de 6 s, ${pct(st.slowAccuracy)} au-delà`, tip: 'Relisez les trois cartes avant de miser.' }
      : { label: 'Instinct fiable', stat: `${pct(st.fastAccuracy)} de réussite sur vos décisions rapides`, tip: 'Votre première intuition est bonne : ne la sur-analysez pas.' })
  if (st.questionedAccuracy != null && st.silentAccuracy != null && st.questionedCount > 1 && Math.abs(st.questionedAccuracy - st.silentAccuracy) >= 0.15)
    p.push({ label: 'L’interrogatoire paie ?', stat: `${pct(st.questionedAccuracy)} avec questions, ${pct(st.silentAccuracy)} sans`, tip: st.questionedAccuracy > st.silentAccuracy ? 'Questionner vous réussit : continuez.' : 'Le croupier vous embrouille : fiez-vous aux faits.' })
  if (st.departHands >= 2 && st.departRecklessShare != null && st.departRecklessShare >= 0.34)
    p.push({ label: 'Départ imprudent', stat: `Vous dites GO dans ${pct(st.departRecklessShare)} des cas où Stéphane ne devait pas partir`, tip: st.departForgotten ? `Ce que vous oubliez le plus : ${st.departForgotten}. Commencez votre lecture par là.` : 'Passez chaque ligne du dossier avant de miser.' })
  else if (st.departHands >= 2 && st.departForgotten)
    p.push({ label: 'Angle mort au départ', stat: `${st.departForgotten[0].toUpperCase() + st.departForgotten.slice(1)} vous a échappé ${st.departForgottenCount} fois`, tip: 'Commencez votre lecture du dossier par là.' })
  if (!p.length) p.push({ label: 'Joueur discipliné', stat: `Réussite ${pct(st.accuracy)} sur ${st.hands} mains`, tip: 'Aucun biais net. Montez la difficulté avec Double ou rien.' })
  return { title: st.accuracy > 0.6 ? 'Un adversaire sérieux' : 'Un client fidèle', summary: `Après ${st.hands} mains, voici ce que la maison a noté à votre sujet.`, patterns: p.slice(0, 4) }
}

// Les statistiques sont envoyées à l'IA sous forme de phrases déjà interprétées,
// pour qu'elle ne se trompe ni de chiffre ni de sens de comparaison.
function factsFor(st) {
  const f = [
    `Mains jouées : ${st.hands}.`,
    `Certitude moyenne annoncée : ${pct(st.meanConfidence)} ; réussite réelle : ${pct(st.accuracy)} (${st.meanConfidence > st.accuracy + 0.1 ? 'SURCONFIANCE' : st.accuracy > st.meanConfidence + 0.1 ? 'SOUS-CONFIANCE' : 'bien calibré'}).`,
    `Carte la plus choisie : n°${st.favouritePosition}, dans ${pct(st.favouriteShare)} des mains (le hasard donnerait 33 %).`,
  ]
  if (st.stakeAfterLoss != null && st.stakeAfterWin != null)
    f.push(`Mise moyenne après une perte : ${pct(st.stakeAfterLoss)} du capital ; après un gain : ${pct(st.stakeAfterWin)} (${st.stakeAfterLoss > st.stakeAfterWin * 1.25 ? 'mise PLUS après une perte' : 'pas de poursuite des pertes'}).`)
  if (st.fastAccuracy != null && st.slowAccuracy != null)
    f.push(`Réussite quand il décide en moins de 6 s : ${pct(st.fastAccuracy)} (${st.fastCount} mains) ; en prenant plus de temps : ${pct(st.slowAccuracy)} (${st.slowCount} mains) (${st.fastAccuracy > st.slowAccuracy ? 'il réussit MIEUX en allant vite' : st.fastAccuracy < st.slowAccuracy ? 'il réussit MOINS en allant vite' : 'aucune différence'}).`)
  if (st.questionedAccuracy != null && st.silentAccuracy != null)
    f.push(`Réussite en interrogeant le croupier : ${pct(st.questionedAccuracy)} ; sans question : ${pct(st.silentAccuracy)}.`)
  if (st.departHands)
    f.push(`Table du Départ (décider si l'explorateur peut partir) : ${st.departHands} dossiers, réussite ${pct(st.departAccuracy)}${st.departRecklessShare != null ? ` ; dit GO dans ${pct(st.departRecklessShare)} des cas où il ne fallait pas partir` : ''}${st.departForgotten ? ` ; vérification la plus oubliée : ${st.departForgotten} (${st.departForgottenCount} fois)` : ''}.`)
  f.push(`Réussite par sujet : ${Object.entries(st.byTopic).map(([k, v]) => `${k} ${v}`).join(', ')}.`)
  return f.join('\n')
}

async function mirror({ history = [], name = '' }) {
  if (history.length < 5) throw new Error('La maison doit vous observer au moins 5 mains.')
  const st = biasStats(history)
  const ai = await askAI(
    `Tu es "La Maison", l'observateur froid et bienveillant d'un casino éducatif sur « ${THEME.title} ».
Tu reçois les statistiques réelles d'un joueur. Rédige le dossier que la maison tient sur lui :
identifie 3 ou 4 comportements RÉELLEMENT présents dans les faits fournis (excès de confiance, biais de position, poursuite des pertes,
précipitation, illusion de contrôle…). Un point fort peut aussi être cité.
Chaque point reprend un chiffre en pourcentage tel qu'il est écrit dans les faits, et donne un conseil cohérent avec le SENS indiqué entre parenthèses.
N'invente aucun chiffre, n'écris jamais de décimales comme 0.85. Vouvoiement, ton de dossier confidentiel, une pointe d'humour.
- "label" : nom du comportement, cohérent avec son sens (un point fort s'appelle par exemple « Instinct fiable », pas « Précipitation »).
- "stat" : une courte phrase qui compare les chiffres, par exemple « Certitude annoncée 85 %, réussite réelle 38 % ».
Réponds UNIQUEMENT en JSON : {"title":"surnom du joueur, 2 à 4 mots","summary":"1 phrase","patterns":[{"label":"","stat":"","tip":""}]}`,
    `Joueur : ${name || 'Anonyme'}\nFaits observés :\n${factsFor(st)}`,
    900
  ).catch(() => null)
  const patterns = (Array.isArray(ai?.patterns) ? ai.patterns : [])
    .map((p) => ({ label: String(p?.label || '').trim(), stat: String(p?.stat || '').trim(), tip: String(p?.tip || '').trim() }))
    .filter((p) => p.label && p.stat)
    .slice(0, 4)
  const out = patterns.length
    ? { title: String(ai.title || 'Joueur sous observation'), summary: String(ai.summary || ''), patterns, source: 'ai' }
    : { ...offlineMirror(st), source: 'offline' }
  return { ...out, stats: st }
}

// ---------- 4. Le Duel : le joueur bluffe l'IA ----------
function heuristicGuess(a, b) {
  const score = (t) =>
    (/(toujours|jamais|tous|aucun|forcément|systématiquement|100 ?%)/i.test(t) ? 2 : 0) +
    (/\d/.test(t) ? 0.5 : 0) + (t.length > 140 ? 0.5 : 0) + Math.random()
  return score(a) >= score(b) ? 'A' : 'B'
}

async function duel({ statements = {}, topicId }) {
  if (!String(statements.A || '').trim() || !String(statements.B || '').trim()) throw new Error('Écrivez vos deux affirmations.')
  const topic = TOPICS.find((t) => t.id === topicId)
  const ai = await askAI(
    `Tu joues au bluff contre un humain dans un casino éducatif sur « ${THEME.title} ».
Il a écrit deux affirmations, A et B : une vraie, une fausse. Trouve le bluff.
Raisonne comme un joueur de poker ET comme un vérificateur de faits : plausibilité factuelle, généralisations, chiffres suspects, formulation.
Puis donne-lui un conseil de bluffeur pour te piéger la prochaine fois (sans révéler de faits nouveaux).
Si l'une des deux affirmations est en fait fausse ET l'autre aussi, ou les deux vraies, signale-le dans "warning".
Réponds UNIQUEMENT en JSON : {"guess":"A","confidence":0.0,"reasoning":"max 50 mots, tutoiement joueur","tip":"max 25 mots","warning":""}`,
    `Sujet : ${topic?.label || 'libre'}\nA : ${statements.A}\nB : ${statements.B}`,
    600
  ).catch(() => null)
  const guess = String(ai?.guess || '').trim().toUpperCase()
  if (guess === 'A' || guess === 'B') {
    const c = Number(ai.confidence)
    return {
      guess,
      confidence: Number.isFinite(c) ? Math.max(0, Math.min(1, c > 1 ? c / 100 : c)) : 0.7,
      reasoning: String(ai.reasoning || 'Mon instinct de croupier.'),
      tip: String(ai.tip || 'Un bon bluff ressemble à une vérité ennuyeuse.'),
      warning: String(ai.warning || ''),
      source: 'ai',
    }
  }
  const fallback = heuristicGuess(statements.A, statements.B)
  return {
    guess: fallback,
    confidence: 0.55 + Math.random() * 0.3,
    reasoning: `L’affirmation ${fallback} sonne trop catégorique, ou trop précise pour être honnête. Un bluffeur en fait souvent trop.`,
    tip: 'Un bon bluff ressemble à une vérité ennuyeuse : nuancé, sans chiffre rond.',
    warning: '',
    source: 'offline',
  }
}

// ---------- 5. Le Départ : la situation réelle de Stéphane, lue dans ORBIT ----------
// La main « en direct » vient de l'API publique d'ORBIT (son vrai verdict GO / NO-GO).
// Les mains d'entraînement tirent une situation au hasard et la jugent avec les mêmes règles qu'ORBIT.
const LEVEL = { ok: 0, wait: 1, nogo: 2 }
const VERDICT = ['GO', 'WAIT', 'NO-GO']

export function judge(x) {
  const c = []
  const add = (key, label, level, detail) => c.push({ key, label, level, detail })
  add('safety', 'Sécurité', x.incidentOpen ? 'nogo' : 'ok', x.incidentOpen ? 'un incident est encore ouvert au QG' : 'aucun incident ouvert')
  add('body', 'Corps', x.vigilance < 50 ? 'nogo' : x.vigilance < 70 ? 'wait' : 'ok', `score de vigilance ${x.vigilance}`)
  const w = x.weather, wx = []
  if (w.feelsC >= 54) wx.push(['nogo', `chaleur extrême (${w.feelsC} °C ressentis)`]); else if (w.feelsC >= 41) wx.push(['wait', `forte chaleur (${w.feelsC} °C ressentis)`])
  if (w.peakC >= 47) wx.push(['nogo', `pic prévu à ${w.peakC} °C`]); else if (w.peakC >= 43) wx.push(['wait', `pic prévu à ${w.peakC} °C`])
  if (w.peakWindKmh >= 60) wx.push(['nogo', `vent de tempête ${w.peakWindKmh} km/h`]); else if (w.peakWindKmh >= 40) wx.push(['wait', `vent fort ${w.peakWindKmh} km/h`])
  if (w.storm) wx.push(['nogo', `tempête prévue dans ${w.storm.inMin} min`])
  add('weather', 'Météo', wx.some(([l]) => l === 'nogo') ? 'nogo' : wx.length ? 'wait' : 'ok', wx.length ? wx.map(([, t]) => t).join(', ') : `pic ${w.peakC} °C, vent jusqu'à ${w.peakWindKmh} km/h`)
  const h = parseInt(x.mission.clock, 10)
  add('daylight', 'Heure', x.mission.phase === 'night' || x.mission.phase === 'dusk' ? 'wait' : h >= 11 && h < 16 ? 'wait' : 'ok',
    x.mission.phase === 'night' || x.mission.phase === 'dusk' ? `${x.mission.clock} : attendre le lever du soleil` : h >= 11 && h < 16 ? `${x.mission.clock} : heures les plus chaudes` : `${x.mission.clock}`)
  const left = x.mission.of - x.mission.day
  add('calendar', 'Jours de mission', left < x.trip.days ? 'nogo' : 'ok', left < x.trip.days ? `plus que ${left} jours, la sortie en dure ${x.trip.days}` : `jour ${x.mission.day} sur ${x.mission.of}`)
  add('pack', 'Sac', x.pack.packed < x.pack.total ? 'nogo' : 'ok', `${x.pack.packed}/${x.pack.total} objets indispensables dans le sac`)
  const low = x.pack.devices.filter((d) => d.level < x.pack.minBattery)
  add('batteries', 'Batteries', low.length ? 'nogo' : 'ok', low.length ? low.map((d) => `${d.name} ${d.level} %`).join(', ') + ` (il faut ${x.pack.minBattery} %)` : `toutes à ${x.pack.minBattery} % ou plus`)
  const st = x.stock, short = [st.waterL < st.needWaterL && `eau ${st.waterL}/${st.needWaterL} L`, st.foodKcal < st.needFoodKcal && `vivres ${st.foodKcal}/${st.needFoodKcal} kcal`, st.salts < st.needSalts && `sels ${st.salts}/${st.needSalts}`].filter(Boolean)
  add('stock', 'Réserves', short.length ? 'nogo' : 'ok', short.length ? `pas assez : ${short.join(', ')}` : 'eau, vivres et sels suffisants')
  if (x.trip.withRobot && x.rover) {
    const need = Math.min(95, 30 + x.trip.days * 15)
    const busy = x.rover.busy || (x.rover.status === 'en_route' ? 'driving' : null)
    const busyFr = { rescue: 'occupé par un sauvetage, attendre son retour', supply: 'en livraison de vivres, attendre son retour', driving: 'en route, attendre son retour' }
    add('rover', 'QrX16', busy ? 'wait' : x.rover.battery < need ? 'nogo' : 'ok',
      busy ? busyFr[busy] || busyFr.driving : x.rover.battery < need ? `batterie ${x.rover.battery} % (il faut ${need} %)` : `prêt, batterie ${x.rover.battery} %`)
  }
  const worst = Math.max(...c.map((k) => LEVEL[k.level]))
  return { checks: c, verdict: VERDICT[worst] }
}

const rnd = (a, b) => Math.round(a + Math.random() * (b - a))
const chance = (p) => Math.random() < p
function trainingSituation() {
  const days = pick([1, 2, 4])
  const minBattery = Math.round(Math.min(0.95, 0.5 + days * 0.1) * 100)
  // Le plus souvent un seul problème, parfois aucun, parfois deux : c'est là qu'on apprend à tout regarder.
  const x = {
    trip: { name: `Sortie de ${days} jour${days > 1 ? 's' : ''}${days > 1 ? ' avec QrX16' : ''}`, days, withRobot: days > 1 },
    mission: { day: rnd(1, 118), of: 121, clock: `${String(pick([6, 7, 8, 17])).padStart(2, '0')}:${String(rnd(0, 59)).padStart(2, '0')}`, phase: 'day' },
    weather: { tempC: rnd(24, 36), feelsC: rnd(26, 38), windKmh: rnd(5, 25), peakC: rnd(33, 41), peakWindKmh: rnd(15, 35), storm: null },
    vigilance: rnd(75, 98), incidentOpen: false,
    pack: { total: 12, packed: 12, minBattery, devices: ['Radio VHF', 'Téléphone satellite', 'Balise de détresse', 'Frontale'].map((name) => ({ name, level: rnd(minBattery, 100) })) },
    stock: { waterL: 0, foodKcal: 0, salts: 0, needWaterL: days * 8, needFoodKcal: days * 2800, needSalts: days * 2 },
    rover: { battery: rnd(80, 100), status: 'idle' },
  }
  x.stock.waterL = x.stock.needWaterL + rnd(2, 40); x.stock.foodKcal = x.stock.needFoodKcal + rnd(500, 9000); x.stock.salts = x.stock.needSalts + rnd(0, 10)
  const traps = [
    () => { x.weather.storm = { kind: 'sandstorm', inMin: rnd(30, 300), gustKmh: rnd(62, 85) } },
    () => { x.weather.peakC = rnd(43, 49) },
    () => { x.weather.feelsC = rnd(41, 50); x.mission.clock = `${rnd(11, 15)}:${String(rnd(0, 59)).padStart(2, '0')}` },
    () => { x.mission.clock = `${rnd(20, 23)}:${String(rnd(0, 59)).padStart(2, '0')}`; x.mission.phase = 'night' },
    () => { x.vigilance = rnd(38, 68) },
    () => { x.pack.packed = rnd(9, 11) },
    () => { pick(x.pack.devices).level = rnd(20, minBattery - 5) },
    () => { x.stock.waterL = rnd(5, x.stock.needWaterL - 2) },
    () => { x.stock.salts = rnd(0, x.stock.needSalts - 1) },
    () => { if (x.trip.withRobot) x.rover.battery = rnd(5, 60); else x.pack.packed = 11 },
    () => { x.mission.day = rnd(119, 121) - (days > 1 ? 0 : 1) },
    () => { x.incidentOpen = true },
  ]
  const n = chance(0.2) ? 0 : chance(0.75) ? 1 : 2
  for (let i = 0; i < n; i++) pick(traps)()
  return x
}

async function depart({ seen = [] }) {
  // 1) La situation réelle, si ORBIT répond et si le joueur ne l'a pas déjà jouée telle quelle.
  try {
    const r = await fetch(`${process.env.ORBIT_URL || ORBIT_URL}/api/public/briefing`, { signal: AbortSignal.timeout(5000) })
    if (r.ok) {
      const b = await r.json()
      const situation = { trip: b.trip, mission: b.mission, weather: b.weather, vigilance: b.vigilance, incidentOpen: b.incidentOpen, pack: b.pack, stock: b.stock, rover: b.rover }
      const sig = JSON.stringify([b.verdict, b.checks.map((c) => c.level), b.mission.day, b.pack.packed, b.vigilance])
      if (!seen.includes(sig)) {
        const fr = judge(situation) // libellés en français ; le verdict reste celui d'ORBIT
        // ORBIT keeps Stéphane's health private: its public checks have no body or safety line, so neither do ours.
        return { source: 'orbit', sig, situation, verdict: b.verdict, checks: fr.checks.filter((c) => b.checks.some((o) => o.key === c.key)).map((c) => {
          const lvl = b.checks.find((o) => o.key === c.key)?.level ?? c.level
          return lvl === c.level ? c : { ...c, level: lvl, detail: `${c.detail} (ORBIT en juge autrement)` }
        }) }
      }
    }
  } catch { /* ORBIT injoignable : on joue un entraînement */ }
  // 2) Entraînement : mêmes règles, situation tirée au hasard.
  const situation = trainingSituation()
  const { checks, verdict } = judge(situation)
  return { source: 'training', situation, verdict, checks }
}

const clip = (v, n) => String(v ?? '').slice(0, n)

export async function handle({ action, ...params }) {
  if (params.question) params.question = clip(params.question, 200)
  if (params.profile) params.profile = clip(params.profile, 300)
  if (params.name) params.name = clip(params.name, 40)
  if (params.card) params.card = { text: clip(params.card.text, 300), isBluff: !!params.card.isBluff }
  if (Array.isArray(params.transcript)) params.transcript = params.transcript.slice(-3).map((t) => ({ q: clip(t.q, 200), a: clip(t.a, 300) }))
  if (Array.isArray(params.history)) params.history = params.history.slice(-200)
  if (params.statements) params.statements = { A: clip(params.statements.A, 240), B: clip(params.statements.B, 240) }
  if (action === 'deal') return deal(params)
  if (action === 'roulette') return roulette(params)
  if (action === 'interrogate') return interrogate(params)
  if (action === 'mirror') return mirror(params)
  if (action === 'duel') return duel(params)
  if (action === 'depart') return depart({ seen: Array.isArray(params.seen) ? params.seen.slice(-50).map((x) => clip(x, 300)) : [] })
  throw new Error('Action inconnue : la maison ne joue pas à ce jeu.')
}
