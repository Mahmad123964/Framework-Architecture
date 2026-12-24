#!/usr/bin/env node
/** Serves the prerendered `pages/` output — run `npm run build` first. */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.join(__dirname, 'pages')
const PORT = process.env.PORT || 4321

const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' }

const server = http.createServer((req, res) => {
  const urlPath = req.url.split('?')[0]
  const filePath = path.join(ROOT, urlPath)
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404)
      res.end('Not found')
      return
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(filePath)] || 'application/octet-stream' })
    res.end(data)
  })
})

server.listen(PORT, () => console.log(`Website serving on http://localhost:${PORT}`))
