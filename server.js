#!/usr/bin/env node
/**
 * Simple static server for Speech → Code
 */
const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = process.env.PORT || 8080

const LLM_URL = process.env.LLM_URL || 'http://192.168.245.155:1234/v1/chat/completions'

const server = http.createServer((req, res) => {
  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  
  if (req.method === 'OPTIONS') {
    res.writeHead(204)
    res.end()
    return
  }

  // Proxy LLM requests
  if (req.url === '/api/translate' && req.method === 'POST') {
    let body = ''
    req.on('data', chunk => body += chunk)
    req.on('end', async () => {
      try {
        const llmReq = http.request(LLM_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' }
        }, llmRes => {
          res.writeHead(llmRes.statusCode, { 'Content-Type': 'application/json' })
          llmRes.pipe(res)
        })
        
        llmReq.on('error', (e) => {
          res.writeHead(500)
          res.end(JSON.stringify({ error: e.message }))
        })
        
        llmReq.write(body)
        llmReq.end()
      } catch (e) {
        res.writeHead(500)
        res.end(JSON.stringify({ error: e.message }))
      }
    })
    return
  }

  // Serve index.html
  const filePath = req.url === '/' ? '/index.html' : req.url
  const fullPath = path.join(__dirname, filePath)
  
  const extname = path.extname(fullPath)
  const contentTypes = {
    '.html': 'text/html',
    '.js': 'application/javascript',
    '.css': 'text/css',
    '.json': 'application/json',
    '.png': 'image/png',
    '.svg': 'image/svg+xml'
  }
  
  const contentType = contentTypes[extname] || 'text/plain'
  
  fs.readFile(fullPath, (err, content) => {
    if (err) {
      if (err.code === 'ENOENT') {
        res.writeHead(404)
        res.end('Not found')
      } else {
        res.writeHead(500)
        res.end('Server error')
      }
      return
    }
    
    res.writeHead(200, { 'Content-Type': contentType })
    res.end(content)
  })
})

server.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════╗
║         🗣️  Speech → Code Translator          ║
╠════════════════════════════════════════════════╣
║  Server running: http://localhost:${PORT}          ║
║                                                ║
║  Requirements:                                 ║
║  • Chrome/Edge (for Web Speech API)           ║
║  • Local LLM at 192.168.245.155:1234          ║
║                                                ║
║  Click the mic and speak naturally!           ║
╚════════════════════════════════════════════════╝
  `)
})
