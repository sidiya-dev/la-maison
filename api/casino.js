import { handle } from '../server/casino.js'

export default async function casino(req, res) {
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {}
    res.status(200).json(await handle(body))
  } catch (e) {
    res.status(500).json({ error: e.message })
  }
}
