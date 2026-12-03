// Serveur de production sans dépendance : fichiers statiques de dist/ + POST /api/casino.
import http from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { handle } from './casino.js'

const ROOT = fileURLToPath(new URL('../dist/', import.meta.url))
const PORT = Number(process.env.PORT) || 8080
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.ico': 'image/x-icon', '.json': 'application/json', '.woff2': 'font/woff2' }

async function serveStatic(req, res) {
  let path
  try {
    path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '')
  } catch {
    path = '/'
  }
  let file = join(ROOT, path)
  if (!file.startsWith(ROOT) || !(await stat(file).then((s) => s.isFile()).catch(() => false))) file = join(ROOT, 'index.html')
  const body = await readFile(file)
  const immutable = file.includes('/assets/')
  res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream', 'cache-control': immutable ? 'public, max-age=31536000, immutable' : 'no-cache' })
  res.end(body)
}

// Limite par IP : protège la clé IA contre les abus (30 appels / minute).
const hits = new Map()
function limited(req) {
  const ip = (req.headers['x-real-ip'] || req.socket.remoteAddress || '?').toString()
  const now = Date.now()
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000)
  recent.push(now)
  hits.set(ip, recent)
  if (hits.size > 5000) hits.clear()
  return recent.length > 30
}

http.createServer(async (req, res) => {
  try {
    if (req.url.startsWith('/api/casino')) {
      if (req.method !== 'POST') { res.writeHead(405); return res.end() }
      if (limited(req)) {
        res.writeHead(429, { 'content-type': 'application/json' })
        return res.end(JSON.stringify({ error: 'Doucement ! Le croupier a besoin d’une minute de pause.' }))
      }
      let raw = ''
      for await (const c of req) { raw += c; if (raw.length > 100_000) { res.writeHead(413); return res.end() } }
      let body
      try { body = raw ? JSON.parse(raw) : {} } catch {
        res.writeHead(400, { 'content-type': 'application/json' })
        return res.end(JSON.stringify({ error: 'Requête illisible.' }))
      }
      const out = await handle(body)
      res.writeHead(200, { 'content-type': 'application/json' })
      return res.end(JSON.stringify(out))
    }
    await serveStatic(req, res)
  } catch (e) {
    res.writeHead(500, { 'content-type': 'application/json' })
    res.end(JSON.stringify({ error: e.message }))
  }
}).listen(PORT, () => console.log(`La Maison ouvre ses portes sur :${PORT}`))
