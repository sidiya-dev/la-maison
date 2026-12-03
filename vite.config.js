import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// En dev, on sert /api/casino depuis le même code que la fonction Vercel.
function devApi() {
  return {
    name: 'dev-api',
    configureServer(server) {
      server.middlewares.use('/api/casino', async (req, res) => {
        let raw = ''
        for await (const chunk of req) raw += chunk
        try {
          const { handle } = await server.ssrLoadModule('/server/casino.js')
          const out = await handle(raw ? JSON.parse(raw) : {})
          res.setHeader('content-type', 'application/json')
          res.end(JSON.stringify(out))
        } catch (e) {
          res.statusCode = 500
          res.end(JSON.stringify({ error: e.message }))
        }
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  Object.assign(process.env, loadEnv(mode, process.cwd(), ''))
  return { plugins: [react(), devApi()] }
})
