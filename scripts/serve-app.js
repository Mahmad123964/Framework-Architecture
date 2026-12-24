#!/usr/bin/env node
/**
 * Minimal static file server for the demo "app under test" (./app). Swap this out for your
 * real app's own build/serve step — Playwright only needs something listening on PORT.
 */
import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '../app')
const PORT = process.env.PORT || 4173

const MIME = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
}

const server = http.createServer((req, res) => {
  const urlPath = req.url === '/' ? '/index.html' : req.url.split('?')[0]
  const filePath = path.join(ROOT, urlPath)

  fs.readFile(filePath, (err, data) => {
    if (err) {
      // SPA fallback: unknown paths serve index.html so client-side routes work.
      fs.readFile(path.join(ROOT, 'index.html'), (fallbackErr, fallbackData) => {
        if (fallbackErr) {
          res.writeHead(404)
          res.end('Not found')
          return
        }
        res.writeHead(200, { 'Content-Type': 'text/html' })
        res.end(fallbackData)
      })
      return
    }
    const ext = path.extname(filePath)
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' })
    res.end(data)
  })
})

server.listen(PORT, () => {
  console.log(`Demo app serving on http://localhost:${PORT}`)
})
