const express = require('express')
const cors = require('cors')
const http = require('http')
const { WebSocketServer } = require('ws')
const { initDB } = require('./db')
require('dotenv').config()

const app = express()
const server = http.createServer(app)

app.use(cors())
app.use(express.json())

// Routes
app.use('/api/auth', require('./routes/auth'))
app.use('/api/projects', require('./routes/projects'))
app.use('/api/upload', require('./routes/upload'))
app.use('/api/notifications', require('./routes/notifications'))
app.use('/api/appointments', require('./routes/appointments'))
app.use('/api/chat', require('./routes/chat'))

// Health check
app.get('/api/health', (_, res) => res.json({ status: 'ok' }))

// WebSocket for real-time notifications
const wss = new WebSocketServer({ server })
wss.on('connection', (ws, req) => {
  ws.on('message', (msg) => { /* handle client messages */ })
  ws.send(JSON.stringify({ type: 'connected', message: 'WebSocket connected' }))
})

// Make wss accessible to routes
app.set('wss', wss)

// Init database then start server
const PORT = process.env.PORT || 3000
initDB().then(() => {
  server.listen(PORT, () => console.log(`小投虾后端运行在 http://localhost:${PORT}`))
}).catch(err => {
  console.error('数据库初始化失败:', err)
  process.exit(1)
})
