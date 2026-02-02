#!/usr/bin/env node
/**
 * SpokenCode - Speech to Code Translator
 * HTTPS enabled for microphone access
 */
const https = require('https')
const http = require('http')
const fs = require('fs')
const path = require('path')

const PORT = process.env.PORT || 8444
const HTTP_PORT = 8081
const LLM_URL = process.env.LLM_URL || 'http://192.168.245.155:1234/v1/chat/completions'

// SSL certs
let sslOptions = null
try {
  sslOptions = {
    key: fs.readFileSync(path.join(__dirname, 'key.pem')),
    cert: fs.readFileSync(path.join(__dirname, 'cert.pem'))
  }
} catch(e) {
  console.log('⚠️  No SSL certs found, HTTPS disabled. Run:')
  console.log('   openssl req -x509 -newkey rsa:2048 -keyout key.pem -out cert.pem -days 365 -nodes')
}

function handleRequest(req, res) {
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
    req.on('end', () => {
      const llmReq = http.request(LLM_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      }, llmRes => {
        res.writeHead(llmRes.statusCode, { 'Content-Type': 'application/json' })
        llmRes.pipe(res)
      })
      llmReq.on('error', e => {
        res.writeHead(500)
        res.end(JSON.stringify({ error: e.message }))
      })
      llmReq.write(body)
      llmReq.end()
    })
    return
  }

  // Serve static files
  const filePath = req.url === '/' ? '/index.html' : req.url
  const fullPath = path.join(__dirname, filePath)
  const contentTypes = {
    '.html': 'text/html', '.js': 'application/javascript',
    '.css': 'text/css', '.json': 'application/json',
    '.png': 'image/png', '.svg': 'image/svg+xml'
  }
  const contentType = contentTypes[path.extname(fullPath)] || 'text/plain'
  
  fs.readFile(fullPath, (err, content) => {
    if (err) {
      res.writeHead(err.code === 'ENOENT' ? 404 : 500)
      res.end(err.code === 'ENOENT' ? 'Not found' : 'Server error')
      return
    }
    res.writeHead(200, { 'Content-Type': contentType })
    res.end(content)
  })
}

// Start servers
if (sslOptions) {
  https.createServer(sslOptions, handleRequest).listen(PORT, '0.0.0.0', () => {
    console.log(`
╔════════════════════════════════════════════════════╗
║       🗣️  SpokenCode - Speech → Code              ║
╠════════════════════════════════════════════════════╣
║  🔒 HTTPS: https://192.168.245.212:${PORT}          ║
║  📝 HTTP:  http://192.168.245.212:${HTTP_PORT}           ║
║                                                    ║
║  ✅ Mic access enabled (HTTPS)                    ║
║  ✅ Typing enabled                                 ║
║  ✅ 10 programming languages                       ║
║                                                    ║
║  LLM: ${LLM_URL}    ║
╚════════════════════════════════════════════════════╝
`)
  })
}

// Also start HTTP for fallback
http.createServer(handleRequest).listen(HTTP_PORT, '0.0.0.0')
