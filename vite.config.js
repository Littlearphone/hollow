import { fileURLToPath, URL } from 'node:url'
import fs from 'node:fs'
import path from 'node:path'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

const routeFile = fileURLToPath(new URL('./src/data/speedrunEditorData.json', import.meta.url))
const routeBackupDir = fileURLToPath(new URL('./src/data/speedrun-backups', import.meta.url))

function speedrunRouteApi() {
  return {
    name: 'speedrun-route-api',
    handleHotUpdate({ file }) {
      if (path.resolve(file) === path.resolve(routeFile)) return []
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = (req.url || '').split('?')[0]
        if (!url.endsWith('/api/speedrun-route')) return next()
        if (req.method === 'GET') {
          res.setHeader('Content-Type', 'application/json; charset=utf-8')
          res.end(fs.readFileSync(routeFile, 'utf8'))
          return
        }
        if (req.method === 'POST') {
          req.setEncoding('utf8')
          let body = ''
          req.on('data', (chunk) => { body += chunk })
          req.on('end', () => {
            try {
              const data = JSON.parse(body)
              if (!data || typeof data !== 'object' || !data.routes) throw new Error('invalid route data')
              fs.mkdirSync(routeBackupDir, { recursive: true })
              const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19)
              if (fs.existsSync(routeFile)) fs.copyFileSync(routeFile, path.join(routeBackupDir, `speedrunEditorData-${stamp}.json`))
              const temp = routeFile + '.tmp'
              fs.writeFileSync(temp, JSON.stringify(data, null, 2), 'utf8')
              fs.renameSync(temp, routeFile)
              res.setHeader('Content-Type', 'application/json; charset=utf-8')
              res.end(JSON.stringify({ ok: true }))
            } catch (error) {
              res.statusCode = 400
              res.setHeader('Content-Type', 'application/json; charset=utf-8')
              res.end(JSON.stringify({ ok: false, error: error.message }))
            }
          })
          return
        }
        next()
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig({
  base: '/hollow/',
  build: {
    outDir: './docs',
  },
  plugins: [
    vue(),
    vueDevTools(),
    speedrunRouteApi(),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    },
  },
})
